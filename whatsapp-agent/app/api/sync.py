from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.database import get_db
from app.models import WhatsAppLead, WhatsAppContact, WhatsAppActivityLog
from app.schemas import LeadSyncFilter, LeadSyncResponse
from app.services.sync_service import sync_service

router = APIRouter(prefix="/sync", tags=["Lead Synchronization"])

@router.post("/trigger", response_model=LeadSyncResponse)
async def trigger_synchronization(
    filters: LeadSyncFilter,
    db: AsyncSession = Depends(get_db)
):
    """
    Trigger incremental synchronization of qualified prospects from Lead Generator (Port 8000).
    Enforces deduplication by source ID and normalized phone number.
    """
    res = await sync_service.sync_leads(session=db, filters=filters)
    return res

@router.get("/stats")
async def get_sync_stats(db: AsyncSession = Depends(get_db)):
    """Summary of synchronized leads and contact phone classification."""
    total_leads = await db.scalar(select(func.count(WhatsAppLead.id))) or 0
    total_contacts = await db.scalar(select(func.count(WhatsAppContact.id))) or 0
    mobile_count = await db.scalar(
        select(func.count(WhatsAppContact.id)).where(WhatsAppContact.line_type.in_(["MOBILE", "FIXED_LINE_OR_MOBILE"]))
    ) or 0
    landline_count = await db.scalar(
        select(func.count(WhatsAppContact.id)).where(WhatsAppContact.line_type == "FIXED_LINE")
    ) or 0
    voip_count = await db.scalar(
        select(func.count(WhatsAppContact.id)).where(WhatsAppContact.line_type == "VOIP")
    ) or 0

    last_sync = await db.scalar(select(func.max(WhatsAppLead.synced_at)))

    return {
        "total_leads": total_leads,
        "total_contacts": total_contacts,
        "mobile_contacts": mobile_count,
        "landline_contacts": landline_count,
        "voip_contacts": voip_count,
        "last_synced_at": last_sync
    }

@router.get("/history")
async def get_sync_history(db: AsyncSession = Depends(get_db)):
    """Returns recent synchronization activity log entries."""
    res = await db.execute(
        select(WhatsAppActivityLog)
        .order_by(desc(WhatsAppActivityLog.created_at))
        .limit(30)
    )
    logs = res.scalars().all()
    return [
        {
            "id": log.id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "actor": log.actor,
            "details": log.details,
            "created_at": log.created_at,
        }
        for log in logs
    ]
