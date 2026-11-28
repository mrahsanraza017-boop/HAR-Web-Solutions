import json
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from app.database import get_db
from app.models import WhatsAppLead
from app.config import settings
from app.services.audit_service import website_audit_service

router = APIRouter(prefix="/audit", tags=["Website Performance & PageSpeed Audit"])

class AuditLeadRequest(BaseModel):
    lead_id: int
    url: Optional[str] = None

@router.post("/run")
async def audit_lead_endpoint(
    payload: AuditLeadRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Executes a dual-engine Google PageSpeed & Mobile Diagnostic Audit on a WhatsApp lead's website.
    Saves score, speed, and diagnostic bottlenecks to the lead profile.
    """
    lead = await db.scalar(select(WhatsAppLead).where(WhatsAppLead.id == payload.lead_id))
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")

    target_url = payload.url or lead.website_url
    if not target_url:
        raise HTTPException(status_code=400, detail="Lead has no recorded website URL.")

    result = await website_audit_service.audit_website(url=target_url)

    lead.pagespeed_score = result.get("performance_score")
    lead.load_time_seconds = result.get("load_time_seconds")
    lead.audit_summary = result.get("audit_summary")
    lead.audit_issues = json.dumps(result.get("identified_issues", []))
    await db.commit()
    await db.refresh(lead)

    return {
        "success": True,
        "lead_id": lead.id,
        "business_name": lead.business_name,
        "website_url": target_url,
        "pagespeed_score": lead.pagespeed_score,
        "load_time_seconds": lead.load_time_seconds,
        "audit_summary": lead.audit_summary,
        "identified_issues": result.get("identified_issues", []),
        "pitch_hook": result.get("pitch_hook")
    }
