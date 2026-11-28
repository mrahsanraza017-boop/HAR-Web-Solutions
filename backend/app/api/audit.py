import json
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from app.database import get_db
from app.models import Business
from app.config import settings
from app.services.audit_service import website_audit_service

router = APIRouter(prefix="/audit", tags=["Website Performance & PageSpeed Audit"])

class AuditRequest(BaseModel):
    url: str
    business_id: Optional[int] = None

@router.post("/website")
async def audit_website_endpoint(
    payload: AuditRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Executes a dual-engine Google PageSpeed & Mobile Diagnostic Audit on a website.
    Updates the business record if business_id is provided.
    """
    url = payload.url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="Missing website URL.")

    # Execute audit
    result = await website_audit_service.audit_website(
        url=url,
        google_api_key=settings.GOOGLE_MAPS_API_KEY or None
    )

    # Save to business record if requested
    if payload.business_id:
        biz = await db.get(Business, payload.business_id)
        if biz:
            biz.pagespeed_score = result.get("performance_score")
            biz.load_time_seconds = result.get("load_time_seconds")
            biz.audit_summary = result.get("audit_summary")
            biz.audit_issues = json.dumps(result.get("identified_issues", []))
            await db.commit()
            await db.refresh(biz)

    return result

@router.get("/business/{business_id}")
async def get_business_audit(
    business_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Returns stored diagnostic and audit metrics for a business."""
    biz = await db.get(Business, business_id)
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")

    issues = []
    if biz.audit_issues:
        try:
            issues = json.loads(biz.audit_issues)
        except Exception:
            issues = []

    return {
        "business_id": biz.id,
        "business_name": biz.name,
        "website_url": biz.website_url,
        "pagespeed_score": biz.pagespeed_score,
        "load_time_seconds": biz.load_time_seconds,
        "audit_summary": biz.audit_summary,
        "identified_issues": issues
    }
