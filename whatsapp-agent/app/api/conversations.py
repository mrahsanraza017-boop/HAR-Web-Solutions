from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import WhatsAppConversation, WhatsAppLead
from app.services.conversation_agent import conversation_agent
from app.schemas import InboundMessagePayload, ConversationThreadResponse

router = APIRouter(prefix="/conversations", tags=["Conversation Intelligence"])

@router.get("", response_model=List[Dict[str, Any]])
async def list_conversations_endpoint(
    status: Optional[str] = Query(None, description="Filter by ACTIVE, HUMAN_HANDOFF, CLOSED"),
    db: AsyncSession = Depends(get_db)
):
    """Lists all active and ongoing conversation threads."""
    query = select(WhatsAppConversation).options(
        selectinload(WhatsAppConversation.lead).selectinload(WhatsAppLead.contact)
    ).order_by(WhatsAppConversation.last_message_at.desc())
    
    if status:
        query = query.where(WhatsAppConversation.status == status.upper())

    convs = (await db.scalars(query)).all()
    out = []
    for c in convs:
        out.append({
            "id": c.id,
            "lead_id": c.lead_id,
            "business_name": c.lead.business_name if c.lead else "",
            "phone_e164": c.lead.contact.phone_e164 if c.lead and c.lead.contact else "",
            "status": c.status,
            "last_customer_intent": c.last_customer_intent,
            "intent_confidence": c.intent_confidence,
            "total_messages": c.total_messages,
            "last_message_at": c.last_message_at
        })
    return out

@router.get("/{lead_id}/thread")
async def get_thread_endpoint(
    lead_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Returns the full chronological transcript of messages for a lead."""
    try:
        return await conversation_agent.list_thread(db, lead_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/process-inbound")
async def process_inbound_endpoint(
    payload: InboundMessagePayload,
    db: AsyncSession = Depends(get_db)
):
    """
    Ingests customer WhatsApp reply (pasted from desktop/app or via future webhook),
    classifies intent, detects objections, and generates recommended response with 1-click wa.me link.
    """
    try:
        return await conversation_agent.record_inbound_and_generate_reply(
            db,
            lead_id=payload.lead_id,
            customer_message_text=payload.message_text
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/{lead_id}/human-handoff")
async def trigger_human_handoff(
    lead_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Explicitly flags conversation as requiring human manager takeover."""
    conv = await db.scalar(select(WhatsAppConversation).where(WhatsAppConversation.lead_id == lead_id))
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    conv.status = "HUMAN_HANDOFF"
    await db.commit()
    return {"success": True, "lead_id": lead_id, "status": "HUMAN_HANDOFF"}
