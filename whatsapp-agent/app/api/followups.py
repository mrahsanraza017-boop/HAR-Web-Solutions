from typing import List, Dict, Any, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.followup_manager import followup_manager
from app.schemas import FollowUpCreate, FollowUpResponse

router = APIRouter(prefix="/followups", tags=["Follow-up Management"])

@router.get("", response_model=List[Dict[str, Any]])
async def list_follow_ups_endpoint(
    status: Optional[str] = Query(None, description="SCHEDULED, COMPLETED, CANCELLED"),
    only_overdue: bool = Query(False, description="Filter only overdue items"),
    db: AsyncSession = Depends(get_db)
):
    """Lists scheduled sales follow-up touchpoints and overdue alerts."""
    return await followup_manager.list_follow_ups(db, status=status, only_overdue=only_overdue)

@router.post("/schedule")
async def schedule_follow_up_endpoint(
    payload: FollowUpCreate,
    db: AsyncSession = Depends(get_db)
):
    """Schedules a new follow-up reminder for a lead."""
    try:
        f = await followup_manager.schedule_follow_up(
            db,
            lead_id=payload.lead_id,
            scheduled_at=payload.scheduled_at,
            follow_up_type=payload.follow_up_type,
            custom_message=payload.suggested_message,
            notes=payload.notes
        )
        return {"success": True, "follow_up_id": f.id, "scheduled_at": f.scheduled_at}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/{follow_up_id}/complete")
async def complete_follow_up_endpoint(
    follow_up_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Marks a follow-up action as completed."""
    f = await followup_manager.complete_follow_up(db, follow_up_id)
    if not f:
        raise HTTPException(status_code=404, detail="Follow-up not found.")
    return {"success": True, "follow_up_id": f.id, "status": f.status}

@router.post("/{follow_up_id}/cancel")
async def cancel_follow_up_endpoint(
    follow_up_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Cancels a scheduled follow-up."""
    f = await followup_manager.cancel_follow_up(db, follow_up_id)
    if not f:
        raise HTTPException(status_code=404, detail="Follow-up not found.")
    return {"success": True, "follow_up_id": f.id, "status": f.status}
