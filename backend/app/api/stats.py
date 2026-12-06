from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from typing import Dict, Any

from app.database import get_db
from app.models import Business, ResearchJob
from app.schemas import DashboardStats
from app.services.research_agent import research_agent
from app.core.constants import COUNTRIES, NICHES

router = APIRouter(prefix="/stats", tags=["Statistics & Analytics"])

@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    no_site_url = or_(Business.website_url.is_(None), func.trim(Business.website_url) == "")

    # Status counts aligned 1-to-1 with All Prospects (qualified_only=True)
    no_web_res = await db.execute(select(func.count(Business.id)).where(Business.website_status == "NO_WEBSITE", Business.is_qualified == True, no_site_url))
    verified_no_website = no_web_res.scalar_one()

    soc_res = await db.execute(select(func.count(Business.id)).where(Business.website_status == "SOCIAL_MEDIA_ONLY", Business.is_qualified == True, no_site_url))
    social_only = soc_res.scalar_one()

    web_found_res = await db.execute(select(func.count(Business.id)).where(Business.website_status == "WEBSITE_FOUND"))
    biz_with_website = web_found_res.scalar_one()
    jobs_web_res = await db.execute(select(func.sum(ResearchJob.website_found_count)))
    jobs_with_website = jobs_web_res.scalar_one() or 0
    with_website = max(biz_with_website, jobs_with_website)

    uncert_res = await db.execute(select(func.count(Business.id)).where(Business.website_status == "UNCERTAIN"))
    biz_uncertain = uncert_res.scalar_one()
    jobs_uncert_res = await db.execute(select(func.sum(ResearchJob.uncertain_count)))
    jobs_uncertain = jobs_uncert_res.scalar_one() or 0
    uncertain = max(biz_uncertain, jobs_uncertain)
    total_discovered = verified_no_website + social_only + with_website + uncertain

    # Priority counts
    high_res = await db.execute(select(func.count(Business.id)).where(Business.qualification_tier == "HIGH_PRIORITY", Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
    high_priority = high_res.scalar_one()

    good_res = await db.execute(select(func.count(Business.id)).where(Business.qualification_tier == "GOOD_PROSPECT", Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
    good_prospect = good_res.scalar_one()

    mod_res = await db.execute(select(func.count(Business.id)).where(Business.qualification_tier == "MODERATE_PROSPECT", Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
    moderate = mod_res.scalar_one()

    low_res = await db.execute(select(func.count(Business.id)).where(Business.qualification_tier == "LOW_PRIORITY"))
    low_priority = low_res.scalar_one()

    # Duplicate count aggregated from jobs
    dup_res = await db.execute(select(func.sum(ResearchJob.duplicates_skipped_count)))
    duplicates_skipped = dup_res.scalar_one() or 0

    # Countries Breakdown
    countries_data = {}
    for code, c_meta in COUNTRIES.items():
        c_tot = await db.execute(select(func.count(Business.id)).where(Business.country_code == code, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
        c_qual = await db.execute(select(func.count(Business.id)).where(Business.country_code == code, Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
        c_high = await db.execute(select(func.count(Business.id)).where(Business.country_code == code, Business.qualification_tier == "HIGH_PRIORITY", Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
        countries_data[code] = {
            "name": c_meta["name"],
            "flag": c_meta["flag"],
            "currency": c_meta["currency"],
            "total_discovered": c_tot.scalar_one(),
            "qualified_leads": c_qual.scalar_one(),
            "high_priority": c_high.scalar_one()
        }

    # Niches Breakdown
    niches_data = {}
    for n in NICHES:
        n_id = n["id"]
        n_tot = await db.execute(select(func.count(Business.id)).where(Business.category_id == n_id, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
        n_qual = await db.execute(select(func.count(Business.id)).where(Business.category_id == n_id, Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
        n_high = await db.execute(select(func.count(Business.id)).where(Business.category_id == n_id, Business.qualification_tier == "HIGH_PRIORITY", Business.is_qualified == True, Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]), no_site_url))
        niches_data[n_id] = {
            "name": n["name"],
            "website_archetype": n["website_archetype"],
            "total_discovered": n_tot.scalar_one(),
            "qualified_leads": n_qual.scalar_one(),
            "high_priority": n_high.scalar_one()
        }

    qualified_total = verified_no_website + social_only
    qualification_rate = round((qualified_total / total_discovered * 100), 1) if total_discovered > 0 else 0.0

    return DashboardStats(
        total_discovered=total_discovered,
        verified_no_website=verified_no_website,
        social_only=social_only,
        with_website=with_website,
        uncertain=uncertain,
        high_priority_count=high_priority,
        good_prospect_count=good_prospect,
        moderate_count=moderate,
        low_priority_count=low_priority,
        duplicates_skipped=duplicates_skipped,
        countries_breakdown=countries_data,
        niches_breakdown=niches_data,
        qualification_rate=qualification_rate,
        is_agent_running=research_agent.is_running,
        current_agent_status=research_agent.get_status()
    )

