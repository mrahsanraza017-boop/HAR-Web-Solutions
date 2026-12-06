from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, desc, func, delete, update
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.database import get_db
from app.models import Business, VerificationEvidence, ResearchJob
from app.schemas import BusinessResponse

router = APIRouter(prefix="/prospects", tags=["Prospects"])

@router.get("", response_model=dict)
async def list_prospects(
    db: AsyncSession = Depends(get_db),
    country_code: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    tier: Optional[str] = Query(None),
    website_status: Optional[str] = Query(None),
    min_score: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    qualified_only: bool = Query(True),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100)
):
    query = select(Business).options(selectinload(Business.evidence))
    count_query = select(func.count(Business.id))
    filters = []

    if qualified_only:
        filters.append(Business.is_qualified == True)
        filters.append(Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]))
        filters.append(or_(Business.website_url.is_(None), func.trim(Business.website_url) == ""))
    elif not website_status:
        filters.append(Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]))
        filters.append(or_(Business.website_url.is_(None), func.trim(Business.website_url) == ""))
    if country_code:
        filters.append(Business.country_code == country_code.upper())
    if category_id:
        filters.append(Business.category_id == category_id)
    if tier:
        filters.append(Business.qualification_tier == tier.upper())
    if website_status:
        filters.append(Business.website_status == website_status.upper())
    if min_score is not None:
        filters.append(Business.lead_score >= min_score)
    if search:
        search_pattern = f"%{search.strip()}%"
        filters.append(or_(
            Business.name.ilike(search_pattern),
            Business.city.ilike(search_pattern),
            Business.address.ilike(search_pattern),
            Business.phone.ilike(search_pattern)
        ))

    if filters:
        query = query.where(and_(*filters))
        count_query = count_query.where(and_(*filters))

    # Total count
    total_res = await db.execute(count_query)
    total_items = total_res.scalar_one()

    # Pagination & Ordering
    offset = (page - 1) * page_size
    query = query.order_by(desc(Business.lead_score), desc(Business.created_at)).offset(offset).limit(page_size)
    
    result = await db.execute(query)
    items = result.scalars().all()

    return {
        "items": [BusinessResponse.model_validate(b) for b in items],
        "total": total_items,
        "page": page,
        "page_size": page_size,
        "total_pages": (total_items + page_size - 1) // page_size if total_items > 0 else 1
    }

@router.delete("/clear-all")
async def clear_all_prospects(db: AsyncSession = Depends(get_db)):
    """Delete all leads, associated evidence, and reset job counters so dashboard shows 0."""
    await db.execute(delete(VerificationEvidence))
    await db.execute(delete(Business))
    await db.execute(
        update(ResearchJob).values(
            discovered_count=0,
            verified_no_website_count=0,
            social_only_count=0,
            website_found_count=0,
            uncertain_count=0,
            duplicates_skipped_count=0,
        )
    )
    await db.commit()
    return {"status": "success", "message": "All business leads deleted successfully"}

@router.post("/verify-cleanup")
async def verify_and_clean_prospects(db: AsyncSession = Depends(get_db)):
    """Re-verify saved prospects and remove any business that actually has an official website."""
    from app.services.verification import WebsiteVerificationEngine, is_social_domain, is_directory_domain
    verifier = WebsiteVerificationEngine()

    res = await db.execute(select(Business))
    rows = res.scalars().all()
    checked = 0
    removed = 0
    flagged_uncertain = 0

    for b in rows:
        checked += 1
        existing_web = (b.website_url or "").strip()
        has_site = bool(existing_web and not is_social_domain(existing_web) and not is_directory_domain(existing_web, business_name=b.name))
        vst = None
        if not has_site:
            pid = b.place_id or ""
            d_source = "osm" if pid.startswith("osm_") else ("google_maps_playwright" if pid.startswith("gmap_") else "google_places")
            vst, _, _, _, _ = await verifier.verify_business_website(
                business_name=b.name,
                city=b.city,
                country_name=b.country_name,
                maps_website_field=existing_web or None,
                maps_url=b.google_maps_url,
                known_phone=b.phone,
                discovery_source=d_source,
            )
            if vst == "WEBSITE_FOUND":
                has_site = True
        if has_site:
            await db.execute(delete(VerificationEvidence).where(VerificationEvidence.business_id == b.id))
            await db.execute(delete(Business).where(Business.id == b.id))
            removed += 1
        elif vst == "UNCERTAIN":
            b.website_status = "UNCERTAIN"
            b.is_qualified = False
            b.is_verified = False
            flagged_uncertain += 1

    await db.commit()
    rem_res = await db.execute(select(func.count(Business.id)).where(Business.website_status.in_(["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"])))
    remaining = rem_res.scalar_one()
    return {
        "status": "success",
        "checked": checked,
        "removed": removed,
        "flagged_uncertain": flagged_uncertain,
        "remaining": remaining,
        "message": f"Re-verified {checked} prospects: excluded {removed} with websites, flagged {flagged_uncertain} uncertain."
    }

@router.get("/{prospect_id}", response_model=BusinessResponse)
async def get_prospect_detail(prospect_id: int, db: AsyncSession = Depends(get_db)):
    query = select(Business).options(selectinload(Business.evidence)).where(Business.id == prospect_id)
    result = await db.execute(query)
    business = result.scalar_one_or_none()
    if not business:
        raise HTTPException(status_code=404, detail="Prospect not found")
    return BusinessResponse.model_validate(business)

@router.delete("/{prospect_id}")
async def delete_prospect(prospect_id: int, db: AsyncSession = Depends(get_db)):
    query = select(Business).where(Business.id == prospect_id)
    result = await db.execute(query)
    business = result.scalar_one_or_none()
    if not business:
        raise HTTPException(status_code=404, detail="Prospect not found")
    await db.delete(business)
    await db.commit()
    return {"status": "deleted", "id": prospect_id}

