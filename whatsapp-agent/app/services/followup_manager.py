import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload

from app.models import WhatsAppLead, WhatsAppContact, WhatsAppConversation, WhatsAppFollowUp, WhatsAppActivityLog
from app.providers import direct_wame_provider

logger = logging.getLogger("followup_manager")

def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)

FOLLOWUP_TEMPLATES = {
    "COURTESY_CHECK": (
        "Hi {business_name} team! 👋 Quick follow-up regarding our message earlier. "
        "We're currently preparing a batch of preliminary website designs for local businesses in {city}. "
        "Would you like us to include {business_name} in this round?"
    ),
    "PORTFOLIO_REMINDER": (
        "Hello {business_name}! Just wanted to share a quick link to our recent client showcase: harwebsolutions.com/projects. "
        "We build clean, high-performing websites starting from $80. Let us know if you'd like to explore ideas for your brand!"
    ),
    "MEETING_OFFER": (
        "Hi {business_name}! Founder Hafiz Ahmad Raza has open slots for quick 1-on-1 strategy sessions this week. "
        "Feel free to reserve 10 minutes at harwebsolutions.com/book-call to talk through your online growth plans."
    ),
    "CLOSING_CALL": (
        "Hey {business_name}! We're finalizing our development schedule for this month. "
        "If you're still considering launching an official website for {business_name}, we'd love to help you get started!"
    )
}

class FollowUpManager:
    """
    Manages structured sales follow-up schedules.
    Enforces that zero automated messages are ever sent without manual user trigger.
    """

    async def schedule_follow_up(
        self,
        db: AsyncSession,
        lead_id: int,
        scheduled_at: datetime,
        follow_up_type: str = "COURTESY_CHECK",
        custom_message: Optional[str] = None,
        notes: Optional[str] = None
    ) -> WhatsAppFollowUp:
        lead_query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact)).where(WhatsAppLead.id == lead_id)
        lead = await db.scalar(lead_query)
        if not lead:
            raise ValueError(f"Lead #{lead_id} not found.")

        contact_id = lead.contact.id if lead.contact else 0
        conv = await db.scalar(select(WhatsAppConversation).where(WhatsAppConversation.lead_id == lead_id))

        if not custom_message:
            tmpl = FOLLOWUP_TEMPLATES.get(follow_up_type, FOLLOWUP_TEMPLATES["COURTESY_CHECK"])
            suggested_message = tmpl.format(
                business_name=lead.business_name,
                city=lead.city or "your area"
            )
        else:
            suggested_message = custom_message

        follow_up = WhatsAppFollowUp(
            lead_id=lead.id,
            contact_id=contact_id,
            conversation_id=conv.id if conv else None,
            scheduled_at=scheduled_at.replace(tzinfo=None) if scheduled_at.tzinfo else scheduled_at,
            follow_up_type=follow_up_type,
            suggested_message=suggested_message,
            status="SCHEDULED",
            notes=notes,
            created_at=utcnow(),
            updated_at=utcnow()
        )
        db.add(follow_up)

        log = WhatsAppActivityLog(
            lead_id=lead.id,
            action_type="FOLLOWUP_SCHEDULED",
            description=f"Scheduled {follow_up_type} for {scheduled_at.isoformat()}",
            created_at=utcnow()
        )
        db.add(log)
        await db.commit()
        await db.refresh(follow_up)
        return follow_up

    async def list_follow_ups(
        self,
        db: AsyncSession,
        status: Optional[str] = None,
        only_overdue: bool = False
    ) -> List[Dict[str, Any]]:
        query = select(WhatsAppFollowUp).options(
            selectinload(WhatsAppFollowUp.lead).selectinload(WhatsAppLead.contact)
        ).order_by(WhatsAppFollowUp.scheduled_at.asc())

        now = utcnow()
        if status:
            query = query.where(WhatsAppFollowUp.status == status.upper())

        followups = (await db.scalars(query)).all()
        out = []
        for f in followups:
            is_overdue = f.status == "SCHEDULED" and f.scheduled_at < now
            if only_overdue and not is_overdue:
                continue

            phone = f.lead.contact.phone_e164 if f.lead and f.lead.contact else ""
            link = direct_wame_provider.generate_chat_link(phone, f.suggested_message or "") if phone else ""

            out.append({
                "id": f.id,
                "lead_id": f.lead_id,
                "business_name": f.lead.business_name if f.lead else "",
                "phone_e164": phone,
                "scheduled_at": f.scheduled_at,
                "follow_up_type": f.follow_up_type,
                "suggested_message": f.suggested_message,
                "status": "OVERDUE" if is_overdue else f.status,
                "is_overdue": is_overdue,
                "wa_link": link,
                "notes": f.notes,
                "created_at": f.created_at
            })
        return out

    async def complete_follow_up(self, db: AsyncSession, follow_up_id: int) -> Optional[WhatsAppFollowUp]:
        f = await db.scalar(select(WhatsAppFollowUp).where(WhatsAppFollowUp.id == follow_up_id))
        if not f:
            return None
        f.status = "COMPLETED"
        f.updated_at = utcnow()

        log = WhatsAppActivityLog(
            lead_id=f.lead_id,
            action_type="FOLLOWUP_COMPLETED",
            description=f"Follow-up #{follow_up_id} marked as completed",
            created_at=utcnow()
        )
        db.add(log)
        await db.commit()
        await db.refresh(f)
        return f

    async def cancel_follow_up(self, db: AsyncSession, follow_up_id: int) -> Optional[WhatsAppFollowUp]:
        f = await db.scalar(select(WhatsAppFollowUp).where(WhatsAppFollowUp.id == follow_up_id))
        if not f:
            return None
        f.status = "CANCELLED"
        f.updated_at = utcnow()
        await db.commit()
        await db.refresh(f)
        return f

followup_manager = FollowUpManager()
