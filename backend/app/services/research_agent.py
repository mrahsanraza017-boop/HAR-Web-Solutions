import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any, Callable
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_

from app.models import Business, VerificationEvidence, ResearchJob, ResearchArea, ResearchLog
from app.database import AsyncSessionLocal
from app.config import settings
from app.core.constants import COUNTRIES, NICHES, get_niche_by_id, get_country_by_code
from app.core.scoring import calculate_lead_score
from app.core.opportunity import generate_opportunity_dossier
from app.services.discovery import GoogleMapsDiscoveryEngine
from app.services.verification import WebsiteVerificationEngine
from app.services.deduplication import find_existing_business, normalize_name
from app.services.whatsapp_service import (
    validate_and_format_phone,
    verify_whatsapp_eligibility,
    generate_personalized_pitch,
    send_whatsapp_message
)

logger = logging.getLogger("research_agent")

def utcnow():
    return datetime.now(timezone.utc)

class AutonomousResearchAgent:
    """
    Continuous, Unlimited Multi-Country AI Business Lead Research Agent.
    Orchestrates discovery, website verification, opportunity synthesis, scoring, and persistence.
    """

    def __init__(self):
        self.current_job_id: Optional[int] = None
        self._is_running: bool = False
        self._is_paused: bool = False
        self._task: Optional[asyncio.Task] = None
        self._subscribers: List[asyncio.Queue] = []
        self.discovery_engine = GoogleMapsDiscoveryEngine(api_key=settings.GOOGLE_MAPS_API_KEY)
        self.verification_engine = WebsiteVerificationEngine(serpapi_key=settings.SERPAPI_API_KEY)

    @property
    def is_running(self) -> bool:
        return self._is_running

    @property
    def is_paused(self) -> bool:
        return self._is_paused

    def get_status(self) -> str:
        if self._is_running:
            return "PAUSED" if self._is_paused else "RUNNING"
        return "IDLE"

    def subscribe_events(self) -> asyncio.Queue:
        q = asyncio.Queue(maxsize=100)
        self._subscribers.append(q)
        return q

    def unsubscribe_events(self, q: asyncio.Queue):
        if q in self._subscribers:
            self._subscribers.remove(q)

    async def broadcast_event(self, event_type: str, data: Dict[str, Any]):
        payload = {"event": event_type, "data": data, "timestamp": utcnow().isoformat()}
        dead = []
        for q in self._subscribers:
            try:
                q.put_nowait(payload)
            except asyncio.QueueFull:
                pass
            except Exception:
                dead.append(q)
        for d in dead:
            if d in self._subscribers:
                self._subscribers.remove(d)

    async def log(self, message: str, level: str = "INFO", job_id: Optional[int] = None):
        """Append log to database and broadcast to SSE stream"""
        logger.info(f"[{level}] {message}")
        try:
            async with AsyncSessionLocal() as session:
                log_entry = ResearchLog(
                    job_id=job_id or self.current_job_id,
                    level=level,
                    message=message,
                    timestamp=utcnow()
                )
                session.add(log_entry)
                await session.commit()
        except Exception:
            pass

        await self.broadcast_event("log", {
            "level": level,
            "message": message,
            "job_id": job_id or self.current_job_id
        })

    async def start_research(self, config_dict: Dict[str, Any]) -> int:
        """Start or restart a research run"""
        if self._is_running and not self._is_paused:
            return self.current_job_id or 0

        async with AsyncSessionLocal() as session:
            job = ResearchJob(
                status="RUNNING",
                mode=config_dict.get("mode", "UNLIMITED"),
                target_countries=json.dumps(config_dict.get("target_countries", ["US", "UK", "AU", "DE", "UAE"])),
                target_categories=json.dumps(config_dict.get("target_categories", [n["id"] for n in NICHES])),
                target_cities=json.dumps(config_dict.get("target_cities", {})),
                min_score=config_dict.get("min_score", 40),
                min_rating=config_dict.get("min_rating", 0.0),
                min_reviews=config_dict.get("min_reviews", 0),
                strictness=config_dict.get("strictness", "strict"),
                include_social_only=config_dict.get("include_social_only", True),
                start_time=utcnow()
            )
            session.add(job)
            await session.commit()
            await session.refresh(job)
            self.current_job_id = job.id

        self._is_running = True
        self._is_paused = False
        self._task = asyncio.create_task(self._research_loop(config_dict))
        
        await self.log(f"Started research session #{self.current_job_id} in {config_dict.get('mode', 'UNLIMITED')} mode", level="SUCCESS")
        await self.broadcast_event("status_change", {"status": "RUNNING", "job_id": self.current_job_id})
        return self.current_job_id

    async def pause_research(self):
        if self._is_running and not self._is_paused:
            self._is_paused = True
            await self._update_job_status("PAUSED")
            await self.log("Research paused by user.", level="WARNING")
            await self.broadcast_event("status_change", {"status": "PAUSED", "job_id": self.current_job_id})

    async def resume_research(self):
        if self._is_running and self._is_paused:
            self._is_paused = False
            await self._update_job_status("RUNNING")
            await self.log("Research resumed.", level="INFO")
            await self.broadcast_event("status_change", {"status": "RUNNING", "job_id": self.current_job_id})

    async def stop_research(self):
        if self._is_running:
            self._is_running = False
            self._is_paused = False
            if self._task and not self._task.done():
                self._task.cancel()
            await self._update_job_status("STOPPED", end_time=utcnow())
            await self.log("Research stopped by user.", level="WARNING")
            await self.broadcast_event("status_change", {"status": "STOPPED", "job_id": self.current_job_id})

    async def _update_job_status(self, status: str, end_time: Optional[datetime] = None, error: Optional[str] = None):
        if not self.current_job_id:
            return
        try:
            async with AsyncSessionLocal() as session:
                job = await session.get(ResearchJob, self.current_job_id)
                if job:
                    job.status = status
                    if end_time:
                        job.end_time = end_time
                    if error:
                        job.error_message = error
                    await session.commit()
        except Exception:
            pass

    async def _research_loop(self, config: Dict[str, Any]):
        """
        Main autonomous research engine loop. Iterates continuously across target regions and niches.
        """
        countries = config.get("target_countries", ["US", "UK", "AU", "DE", "UAE"])
        categories = config.get("target_categories", [n["id"] for n in NICHES])
        custom_cities = config.get("target_cities") or {}
        min_score = config.get("min_score", 40)
        include_social = config.get("include_social_only", True)

        try:
            # Continuous outer loop (Unlimited Business Discovery)
            round_number = 1
            while self._is_running:
                for c_code in countries:
                    if not self._is_running:
                        break
                    c_data = get_country_by_code(c_code)
                    if not c_data:
                        continue

                    # Determine cities for this country
                    cities = custom_cities.get(c_code) or c_data.get("cities", ["New York"])
                    for city in cities:
                        if not self._is_running:
                            break

                        for cat_id in categories:
                            if not self._is_running:
                                break

                            # Handle Pause state
                            while self._is_paused and self._is_running:
                                await asyncio.sleep(1.0)

                            if not self._is_running:
                                break

                            await self._process_area_niche(c_code, c_data["name"], city, cat_id, min_score, include_social)
                            # Delay between requests to respect endpoints
                            await asyncio.sleep(settings.DEFAULT_DELAY_SECONDS)

                round_number += 1
                await self.log(f"Completed unlimited discovery cycle #{round_number-1}. Advancing to next cycle.", level="INFO")
                await asyncio.sleep(5.0)

        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.exception("Error in research loop")
            await self.log(f"Research loop encountered error: {str(e)}", level="ERROR")
            await self._update_job_status("FAILED", end_time=utcnow(), error=str(e))
        finally:
            self._is_running = False
            self._is_paused = False

    async def _process_area_niche(
        self,
        country_code: str,
        country_name: str,
        city: str,
        category_id: str,
        min_score: int,
        include_social: bool
    ):
        """Process a specific (Country, City, Niche) discovery and verification step"""
        niche_info = get_niche_by_id(category_id)
        niche_name = niche_info["name"] if niche_info else category_id

        # Keep engine API keys synchronized with live DB/UI settings
        self.discovery_engine.api_key = settings.GOOGLE_MAPS_API_KEY
        self.verification_engine.serpapi_key = settings.SERPAPI_API_KEY

        # Update Job Current Location
        await self._update_job_progress(country=country_name, city=city, category=niche_name, activity=f"Discovering {niche_name} in {city}...")
        await self.log(f"Searching for {niche_name} in {city}, {country_name}...", level="INFO")

        # 1. DISCOVER BUSINESSES
        try:
            raw_businesses = await asyncio.wait_for(
                self.discovery_engine.discover_businesses(
                    country_code=country_code,
                    city=city,
                    category_id=category_id,
                    limit=15
                ),
                timeout=120.0
            )
        except asyncio.TimeoutError:
            await self.log(f"Discovery timed out after 120s for {niche_name} in {city}. Advancing to next target.", level="WARNING")
            raw_businesses = []
        except Exception as e:
            await self.log(f"Discovery error for {niche_name} in {city}: {str(e)}. Advancing.", level="WARNING")
            raw_businesses = []

        if not raw_businesses:
            await self.log(f"No additional businesses found for {niche_name} in {city}.", level="INFO")
            return

        async with AsyncSessionLocal() as session:
            job = await session.get(ResearchJob, self.current_job_id)

            for raw in raw_businesses:
                if not self._is_running:
                    break
                while self._is_paused and self._is_running:
                    await asyncio.sleep(1.0)

                biz_name = raw["name"]
                
                # Increment Discovered count
                if job:
                    job.discovered_count += 1
                    await session.commit()

                # 2. CHECK DUPLICATES
                existing = await find_existing_business(
                    session=session,
                    place_id=raw.get("place_id"),
                    name=biz_name,
                    city=city,
                    country_code=country_code,
                    phone=raw.get("phone"),
                    address=raw.get("address")
                )

                if existing:
                    if job:
                        job.duplicates_skipped_count += 1
                        await session.commit()
                    await self.log(f"Skipped duplicate: '{biz_name}' already exists in database.", level="INFO")
                    continue

                # 3. VERIFY WEBSITE STATUS (Multi-signal autonomous verification)
                await self._update_job_progress(activity=f"Verifying website status for {biz_name}...")
                v_status, v_website, social_links, discovered_email, evidence_list = await self.verification_engine.verify_business_website(
                    business_name=biz_name,
                    city=city,
                    country_name=country_name,
                    maps_website_field=raw.get("website_url"),
                    maps_url=raw.get("google_maps_url"),
                    known_phone=raw.get("phone"),
                    screen_confirmed_no_web=bool(raw.get("screen_confirmed_no_web")),
                    discovery_source=raw.get("discovery_source", "unknown"),
                    category_name=niche_name
                )

                # Merge discovered public email & social links
                final_email = discovered_email or raw.get("email")
                has_social = bool(social_links.get("facebook_url") or social_links.get("instagram_url") or social_links.get("linkedin_url"))

                # 4. CALCULATE AI LEAD QUALIFICATION SCORE (0-100)
                score, tier, is_qual, breakdown = calculate_lead_score(
                    website_status=v_status,
                    operating_status=raw.get("operating_status", "OPERATIONAL"),
                    phone=raw.get("phone"),
                    email=final_email,
                    has_social=has_social,
                    rating=raw.get("rating", 0.0),
                    review_count=raw.get("review_count", 0),
                    category_id=category_id,
                    has_opportunity=True
                )

                # Skip businesses that ALREADY have an official website so prospects only contain website-less or flagged uncertain records
                if v_status == "WEBSITE_FOUND":
                    if job:
                        job.website_found_count += 1
                        await session.commit()
                    await self.log(f"Excluded '{biz_name}' (listed official website: {v_website or raw.get('website_url')}).", level="INFO")
                    continue

                # Separately flag uncertain records (or social-only when excluded) so they never mix into qualified prospects
                if v_status == "UNCERTAIN" or (v_status == "SOCIAL_MEDIA_ONLY" and not include_social):
                    is_qual = False
                else:
                    is_qual = is_qual and (score >= min_score)

                is_verified_flag = v_status in ("NO_WEBSITE", "SOCIAL_MEDIA_ONLY")

                # 5. AI WEBSITE OPPORTUNITY ANALYSIS (for prospects without websites)
                opp_dossier = None
                opp_summary = None
                if v_status in ["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]:
                    opp_dossier = await generate_opportunity_dossier(
                        business_name=biz_name,
                        category_id=category_id,
                        category_name=niche_name,
                        city=city,
                        country_name=country_name,
                        rating=raw.get("rating", 0.0),
                        review_count=raw.get("review_count", 0),
                        website_status=v_status,
                        facebook_url=social_links.get("facebook_url"),
                        instagram_url=social_links.get("instagram_url"),
                        gemini_api_key=settings.GEMINI_API_KEY
                    )
                    opp_summary = opp_dossier.get("why_needs_website", "")

                # 6. PERSIST BUSINESS TO DATABASE
                new_biz = Business(
                    place_id=raw.get("place_id"),
                    name=biz_name,
                    normalized_name=normalize_name(biz_name),
                    category_id=category_id,
                    category_name=niche_name,
                    address=raw.get("address"),
                    city=city,
                    country_code=country_code.upper(),
                    country_name=country_name,
                    latitude=raw.get("latitude"),
                    longitude=raw.get("longitude"),
                    phone=raw.get("phone"),
                    phone_source_url=raw.get("phone_source_url"),
                    email=final_email,
                    email_source_url=raw.get("email_source_url"),
                    google_maps_url=raw.get("google_maps_url"),
                    website_url=v_website or raw.get("website_url"),
                    facebook_url=social_links.get("facebook_url"),
                    instagram_url=social_links.get("instagram_url"),
                    linkedin_url=social_links.get("linkedin_url"),
                    rating=raw.get("rating", 0.0),
                    review_count=raw.get("review_count", 0),
                    operating_status=raw.get("operating_status", "OPERATIONAL"),
                    business_hours=raw.get("business_hours"),
                    website_status=v_status,
                    verification_strictness="strict",
                    is_verified=is_verified_flag,
                    verification_timestamp=utcnow(),
                    lead_score=score,
                    qualification_tier=tier,
                    is_qualified=is_qual,
                    score_breakdown=json.dumps(breakdown),
                    opportunity_summary=opp_summary,
                    opportunity_dossier=json.dumps(opp_dossier) if opp_dossier else None
                )
                session.add(new_biz)
                await session.flush()

                # Add verification evidence items
                for ev in evidence_list:
                    evidence_row = VerificationEvidence(
                        business_id=new_biz.id,
                        evidence_type=ev.get("evidence_type", "MULTI_SIGNAL_ABSENCE_CONFIRMATION"),
                        query_used=ev.get("query_used"),
                        source_url=ev.get("source_url"),
                        finding=ev.get("finding", ""),
                        verification_result=ev.get("verification_result", "CONFIRMED_ABSENT"),
                        created_at=utcnow()
                    )
                    session.add(evidence_row)

                # Update job counters
                if job:
                    if v_status == "NO_WEBSITE":
                        job.verified_no_website_count += 1
                    elif v_status == "SOCIAL_MEDIA_ONLY":
                        job.social_only_count += 1
                    elif v_status == "WEBSITE_FOUND":
                        job.website_found_count += 1
                    else:
                        job.uncertain_count += 1

                await session.commit()

                # Log & Broadcast new discovery
                if is_qual:
                    await self.log(
                        f"🎯 QUALIFIED PROSPECT: '{biz_name}' ({city}, {country_name}) | Status: {v_status} | Score: {score}/100 ({tier})",
                        level="SUCCESS"
                    )

                    # Automated WhatsApp Contact Verification & Outreach
                    if new_biz.phone:
                        val_res = validate_and_format_phone(new_biz.phone, new_biz.country_code)
                        new_biz.phone_valid = val_res["valid"]
                        new_biz.phone_e164 = val_res.get("e164")
                        new_biz.phone_line_type = val_res.get("line_type") or "UNKNOWN"
                        new_biz.phone_carrier = val_res.get("carrier")

                        if val_res["valid"]:
                            wa_status, wa_msg = await verify_whatsapp_eligibility(
                                e164_phone=val_res["e164"],
                                country_code=new_biz.country_code,
                                line_type=new_biz.phone_line_type
                            )
                            new_biz.whatsapp_status = wa_status
                            new_biz.whatsapp_error = None if wa_status == "WHATSAPP_VERIFIED" else wa_msg
                            new_biz.whatsapp_verified_at = utcnow()
                            await self.log(f"📱 Phone verified for '{biz_name}': {val_res['e164']} ({wa_status})", level="INFO")

                            # Automated contact if enabled
                            if settings.WHATSAPP_AUTO_OUTREACH and wa_status == "WHATSAPP_VERIFIED":
                                pitch = generate_personalized_pitch({
                                    "name": new_biz.name,
                                    "city": new_biz.city,
                                    "country_name": new_biz.country_name,
                                    "category_name": new_biz.category_name,
                                    "phone_e164": new_biz.phone_e164,
                                    "opportunity_summary": new_biz.opportunity_summary,
                                    "opportunity_dossier": new_biz.opportunity_dossier
                                })
                                send_res = await send_whatsapp_message(new_biz.phone_e164, pitch["text"])
                                new_biz.whatsapp_last_contacted_at = utcnow()
                                if send_res["success"]:
                                    new_biz.whatsapp_status = "MESSAGE_SENT"
                                    new_biz.whatsapp_error = None
                                    await self.log(f"💬 WhatsApp outreach sent to '{biz_name}' at {new_biz.phone_e164}", level="SUCCESS")
                                else:
                                    new_biz.whatsapp_status = "MESSAGE_FAILED"
                                    new_biz.whatsapp_error = send_res.get("error")
                                    await self.log(f"⚠️ WhatsApp outreach failed for '{biz_name}': {send_res.get('error')}", level="WARNING")
                        else:
                            new_biz.whatsapp_status = "INVALID_PHONE"
                            new_biz.whatsapp_error = val_res.get("error")

                        await session.commit()
                elif v_status == "UNCERTAIN":
                    await self.log(
                        f"⚠️ FLAGGED UNCERTAIN: '{biz_name}' ({city}, {country_name}) saved separately for manual review | Maps URL: {raw.get('google_maps_url') or 'N/A'}",
                        level="WARNING"
                    )
                else:
                    await self.log(
                        f"Processed '{biz_name}' | Status: {v_status} | Score: {score}/100",
                        level="INFO"
                    )

                await self.broadcast_event("prospect_discovered", {
                    "id": new_biz.id,
                    "name": biz_name,
                    "city": city,
                    "country": country_name,
                    "category": niche_name,
                    "website_status": v_status,
                    "lead_score": score,
                    "qualification_tier": tier,
                    "is_qualified": is_qual
                })

                # Respectful delay between prospective business checks
                await asyncio.sleep(settings.DEFAULT_DELAY_SECONDS)

    async def _update_job_progress(
        self,
        country: Optional[str] = None,
        city: Optional[str] = None,
        category: Optional[str] = None,
        activity: Optional[str] = None
    ):
        if not self.current_job_id:
            return
        try:
            async with AsyncSessionLocal() as session:
                job = await session.get(ResearchJob, self.current_job_id)
                if job:
                    if country:
                        job.current_country = country
                    if city:
                        job.current_city = city
                    if category:
                        job.current_category = category
                    if activity:
                        job.current_activity = activity
                    await session.commit()
        except Exception:
            pass

# Global Singleton Agent Instance
research_agent = AutonomousResearchAgent()

