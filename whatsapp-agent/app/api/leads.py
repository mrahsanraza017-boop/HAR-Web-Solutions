from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, desc, func
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import WhatsAppLead, WhatsAppContact
from app.schemas import LeadDetailResponse
from app.services.sync_service import sync_service

router = APIRouter(prefix="/leads", tags=["Leads & Contacts Inbox"])

@router.get("", response_model=Dict[str, Any])
async def list_imported_leads(
    db: AsyncSession = Depends(get_db),
    country_code: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    line_type: Optional[str] = Query(None),
    min_score: Optional[int] = Query(None),
    only_no_website: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    limit: Optional[int] = Query(None, ge=1, le=100)
):
    """
    Paginated inbox of imported leads in the WhatsApp Automation Agent.
    """
    effective_page_size = limit if limit is not None else page_size
    query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact))
    count_query = select(func.count(WhatsAppLead.id))
    filters = []

    if country_code:
        filters.append(WhatsAppLead.country_code == country_code.upper())
    if category_id:
        filters.append(WhatsAppLead.category_id == category_id)
    if min_score is not None:
        filters.append(WhatsAppLead.lead_score >= min_score)
    if only_no_website:
        filters.append(or_(WhatsAppLead.website_url.is_(None), WhatsAppLead.website_url == ""))
    if line_type:
        query = query.join(WhatsAppLead.contact)
        count_query = count_query.join(WhatsAppLead.contact)
        filters.append(WhatsAppContact.line_type == line_type.upper())

    if search:
        search_pattern = f"%{search.strip()}%"
        filters.append(or_(
            WhatsAppLead.business_name.ilike(search_pattern),
            WhatsAppLead.city.ilike(search_pattern),
            WhatsAppLead.category_name.ilike(search_pattern)
        ))

    if filters:
        query = query.where(and_(*filters))
        count_query = count_query.where(and_(*filters))

    total = await db.scalar(count_query) or 0
    offset = (page - 1) * effective_page_size
    query = query.order_by(desc(WhatsAppLead.lead_score), desc(WhatsAppLead.synced_at)).offset(offset).limit(effective_page_size)

    result = await db.execute(query)
    leads = result.scalars().all()

    return {
        "items": [LeadDetailResponse.model_validate(lead) for lead in leads],
        "total": total,
        "page": page,
        "page_size": effective_page_size,
        "total_pages": (total + effective_page_size - 1) // effective_page_size if total > 0 else 1
    }

@router.get("/{lead_id}", response_model=LeadDetailResponse)
async def get_lead_detail(lead_id: int, db: AsyncSession = Depends(get_db)):
    query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact)).where(WhatsAppLead.id == lead_id)
    lead = await db.scalar(query)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return LeadDetailResponse.model_validate(lead)

@router.post("/import-manual")
@router.post("/manual")
async def import_manual_lead_endpoint(
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db)
):
    """Manual lead import with strict international phone normalization."""
    res = await sync_service.import_manual_lead(session=db, data=payload)
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error"))
    return res

@router.delete("/{lead_id}")
async def delete_imported_lead(lead_id: int, db: AsyncSession = Depends(get_db)):
    lead = await db.scalar(select(WhatsAppLead).where(WhatsAppLead.id == lead_id))
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    await db.delete(lead)
    await db.commit()
    return {"status": "deleted", "id": lead_id}
