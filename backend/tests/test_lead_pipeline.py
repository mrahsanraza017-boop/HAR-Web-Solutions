import asyncio
import time
import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select, delete

from app.main import app
from app.database import AsyncSessionLocal, init_db
from app.models import Business, VerificationEvidence, ResearchJob
from app.services.discovery import _iso_region_code, _normalize_google_maps_url
from app.services.research_agent import AutonomousResearchAgent


def test_region_and_maps_url_helpers():
    assert _iso_region_code("UK") == "GB"
    assert _iso_region_code("UAE") == "AE"
    assert _iso_region_code("US") == "US"
    assert _normalize_google_maps_url("https://maps.google.com/?cid=123456789") == "https://maps.google.com/?cid=123456789"
    assert _normalize_google_maps_url(None, "ChIJN1t_tDeuEmsRUsoyG83frY4") == "https://www.google.com/maps/place/?q=place_id:ChIJN1t_tDeuEmsRUsoyG83frY4"


def test_lead_pipeline_excludes_websites_and_flags_uncertain(monkeypatch):
    """
    Verifies the 6-step lead pipeline:
    1. Search by country/city/niche via discovery engine
    2. Retrieve Place ID, address, phone, website URI, Maps URI
    3. Verify Google Maps website field
    4. Exclude listed websites; separately flag uncertain records
    5. Save qualified website-less leads & uncertain flags with exact Maps URL + Place ID
    6. /api/prospects default qualified_only=true returns only qualified website-less leads,
       while website_status=UNCERTAIN&qualified_only=false returns separately flagged uncertain records.
    """
    async def _run():
        await init_db()
        suffix = int(time.time() * 1000) % 1000000
        pid_with_web = f"ChIJ_test_web_{suffix}"
        pid_no_web = f"ChIJ_test_noweb_{suffix}"
        pid_uncertain = f"osm_test_uncert_{suffix}"

        fake_discovered = [
            {
                "place_id": pid_with_web,
                "name": f"Website Roofing Co {suffix}",
                "category_id": "roofing",
                "category_name": "Roofing Companies",
                "address": "100 Main St, Houston, TX",
                "city": "Houston",
                "country_code": "US",
                "country_name": "United States",
                "phone": "+1 713-555-0101",
                "phone_source_url": "https://maps.google.com/?cid=111111",
                "email": None,
                "google_maps_url": "https://maps.google.com/?cid=111111",
                "website_url": "https://weblistedroofing.example.com",
                "screen_confirmed_no_web": False,
                "discovery_source": "google_places",
                "rating": 4.8,
                "review_count": 30,
                "operating_status": "OPERATIONAL",
            },
            {
                "place_id": pid_no_web,
                "name": f"NoWebsite Plumbing {suffix}",
                "category_id": "plumbing",
                "category_name": "Plumbing Companies",
                "address": "200 Elm St, Houston, TX",
                "city": "Houston",
                "country_code": "US",
                "country_name": "United States",
                "phone": "+1 713-555-0202",
                "phone_source_url": "https://maps.google.com/?cid=222222",
                "email": None,
                "google_maps_url": "https://maps.google.com/?cid=222222",
                "website_url": None,
                "screen_confirmed_no_web": False,
                "discovery_source": "google_places",
                "rating": 4.9,
                "review_count": 45,
                "operating_status": "OPERATIONAL",
            },
            {
                "place_id": pid_uncertain,
                "name": f"Uncertain HVAC {suffix}",
                "category_id": "hvac",
                "category_name": "HVAC Companies",
                "address": "300 Oak St, Houston, TX",
                "city": "Houston",
                "country_code": "US",
                "country_name": "United States",
                "phone": "+1 713-555-0303",
                "phone_source_url": "https://maps.google.com/?cid=333333",
                "email": None,
                "google_maps_url": "https://maps.google.com/?cid=333333",
                "website_url": None,
                "screen_confirmed_no_web": False,
                "discovery_source": "osm",
                "rating": 4.5,
                "review_count": 12,
                "operating_status": "OPERATIONAL",
            },
        ]

        agent = AutonomousResearchAgent()
        agent._is_running = True

        async def mock_discover(**kwargs):
            return fake_discovered

        async def mock_verify(**kwargs):
            web = kwargs.get("maps_website_field")
            src = kwargs.get("discovery_source")
            if web:
                return "WEBSITE_FOUND", web, {"facebook_url": None, "instagram_url": None, "linkedin_url": None}, None, [
                    {"evidence_type": "GOOGLE_MAPS_DOMAIN_VALIDATION", "finding": "Official website listed", "verification_result": "CONFIRMED_ACTIVE_WEBSITE"}
                ]
            if src == "osm":
                return "UNCERTAIN", None, {"facebook_url": None, "instagram_url": None, "linkedin_url": None}, None, [
                    {"evidence_type": "VERIFICATION_VERDICT", "finding": "Google Maps not directly confirmed", "verification_result": "UNCERTAIN"}
                ]
            return "NO_WEBSITE", None, {"facebook_url": None, "instagram_url": None, "linkedin_url": None}, None, [
                {"evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS", "finding": "No website on Google Maps", "verification_result": "CONFIRMED_ABSENT"}
            ]

        async def mock_dossier(**kwargs):
            return {"why_needs_website": "Missing website", "problems_faced_without_website": [], "recommended_features": [], "suggested_pitch_angle": "Build fast site"}

        monkeypatch.setattr(agent.discovery_engine, "discover_businesses", mock_discover)
        monkeypatch.setattr(agent.verification_engine, "verify_business_website", mock_verify)
        monkeypatch.setattr("app.services.research_agent.generate_opportunity_dossier", mock_dossier)
        monkeypatch.setattr("app.services.research_agent.settings.DEFAULT_DELAY_SECONDS", 0)
        monkeypatch.setattr("app.services.research_agent.settings.WHATSAPP_AUTO_OUTREACH", False)

        async with AsyncSessionLocal() as s:
            job = ResearchJob(status="RUNNING", mode="TARGETED", target_countries='["US"]', target_categories='["plumbing"]')
            s.add(job)
            await s.commit()
            await s.refresh(job)
            agent.current_job_id = job.id

        try:
            await agent._process_area_niche("US", "United States", "Houston", "plumbing", 40, True)

            async with AsyncSessionLocal() as s:
                b_web = (await s.execute(select(Business).where(Business.place_id == pid_with_web))).scalar_one_or_none()
                b_noweb = (await s.execute(select(Business).where(Business.place_id == pid_no_web))).scalar_one_or_none()
                b_uncert = (await s.execute(select(Business).where(Business.place_id == pid_uncertain))).scalar_one_or_none()

                assert b_web is None  # Excluded listed website
                assert b_noweb is not None
                assert b_noweb.is_qualified is True
                assert b_noweb.google_maps_url == "https://maps.google.com/?cid=222222"
                assert b_noweb.place_id == pid_no_web

                assert b_uncert is not None  # Separately flagged uncertain
                assert b_uncert.website_status == "UNCERTAIN"
                assert b_uncert.is_qualified is False
                assert b_uncert.is_verified is False

            transport = ASGITransport(app=app)
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                q_res = await client.get(f"/api/prospects?search={suffix}&qualified_only=true")
                assert q_res.status_code == 200
                q_ids = {item["place_id"] for item in q_res.json()["items"]}
                assert pid_no_web in q_ids
                assert pid_uncertain not in q_ids

                u_res = await client.get(f"/api/prospects?search={suffix}&qualified_only=false&website_status=UNCERTAIN")
                assert u_res.status_code == 200
                u_ids = {item["place_id"] for item in u_res.json()["items"]}
                assert pid_uncertain in u_ids
                assert pid_no_web not in u_ids
        finally:
            async with AsyncSessionLocal() as s:
                for pid in (pid_with_web, pid_no_web, pid_uncertain):
                    row = (await s.execute(select(Business).where(Business.place_id == pid))).scalar_one_or_none()
                    if row:
                        await s.execute(delete(VerificationEvidence).where(VerificationEvidence.business_id == row.id))
                        await s.execute(delete(Business).where(Business.id == row.id))
                if agent.current_job_id:
                    await s.execute(delete(ResearchJob).where(ResearchJob.id == agent.current_job_id))
                await s.commit()

    asyncio.run(_run())
