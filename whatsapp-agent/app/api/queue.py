from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.database import get_db
from app.services.queue_processor import queue_processor
from app.schemas import QueueItemResponse

router = APIRouter(prefix="/queue", tags=["Outreach Queue"])

class EnqueueRequest(BaseModel):
    lead_id: int
    pitch_style: str = "consultative"
    custom_instructions: Optional[str] = None
    force_regenerate: bool = False

class EditPitchRequest(BaseModel):
    new_pitch: str

class RejectRequest(BaseModel):
    reason: Optional[str] = None

@router.get("", response_model=List[QueueItemResponse])
async def list_queue_endpoint(
    status: Optional[str] = Query(None, description="Filter by status, e.g. PENDING_APPROVAL, APPROVED"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    """Lists queue items with populated contact details, calculated wa.me links, and full status."""
    return await queue_processor.list_items(db, status=status, limit=limit, offset=offset)

@router.post("/enqueue", response_model=QueueItemResponse)
async def enqueue_lead_endpoint(
    payload: EnqueueRequest,
    db: AsyncSession = Depends(get_db)
):
    """Enqueues a lead for outreach, generating pitch and setting PENDING_APPROVAL."""
    try:
        item, _ = await queue_processor.get_or_create_queue_entry(
            db,
            lead_id=payload.lead_id,
            pitch_style=payload.pitch_style,
            custom_instructions=payload.custom_instructions,
            force_regenerate=payload.force_regenerate
        )
        # Fetch formatted queue item
        items = await queue_processor.list_items(db, limit=1)
        # find matching item
        matching = [i for i in await queue_processor.list_items(db, limit=100) if i["id"] == item.id]
        if matching:
            return matching[0]
        raise HTTPException(status_code=500, detail="Failed to format queue item.")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{item_id}/approve")
async def approve_queue_item_endpoint(
    item_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Approves an outreach queue message."""
    item = await queue_processor.approve_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return {"success": True, "item_id": item.id, "status": item.status}

@router.post("/{item_id}/reject")
async def reject_queue_item_endpoint(
    item_id: int,
    payload: Optional[RejectRequest] = None,
    db: AsyncSession = Depends(get_db)
):
    """Rejects/Cancels an outreach queue message."""
    reason = payload.reason if payload else None
    item = await queue_processor.reject_item(db, item_id, reason=reason)
    if not item:
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return {"success": True, "item_id": item.id, "status": item.status}

@router.post("/{item_id}/edit")
async def edit_pitch_endpoint(
    item_id: int,
    payload: EditPitchRequest,
    db: AsyncSession = Depends(get_db)
):
    """Edits the proposed pitch message before user dispatch."""
    item = await queue_processor.edit_item(db, item_id, payload.new_pitch)
    if not item:
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return {"success": True, "item_id": item.id, "edited_pitch": item.edited_pitch}

@router.post("/{item_id}/mark-opened")
async def mark_opened_endpoint(
    item_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Records that user clicked the wa.me link to open WhatsApp conversation."""
    item = await queue_processor.mark_opened(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return {"success": True, "item_id": item.id, "status": item.status}

@router.post("/{item_id}/mark-sent")
async def mark_sent_manually_endpoint(
    item_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Records that the message was manually dispatched by the user in WhatsApp."""
    item = await queue_processor.mark_sent_manually(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Queue item not found.")
    return {"success": True, "item_id": item.id, "status": item.status}

@router.get("/stats")
async def get_queue_stats_endpoint(
    db: AsyncSession = Depends(get_db)
) -> Dict[str, int]:
    """Returns real-time status summary of the outreach queue."""
    return await queue_processor.get_stats(db)
