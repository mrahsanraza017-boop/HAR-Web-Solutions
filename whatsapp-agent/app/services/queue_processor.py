import logging
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.models import WhatsAppLead, WhatsAppContact, WhatsAppOutreachQueue, WhatsAppMessage, WhatsAppConversation, WhatsAppActivityLog
from app.services.ai_message_generator import ai_message_generator
from app.providers import direct_wame_provider

logger = logging.getLogger("queue_processor")

def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)

class QueueProcessor:
    """
    Manages the human-in-the-loop WhatsApp Outreach Queue.
    Enforces strict PENDING_APPROVAL status on all new outreach items.
    """

    async def get_or_create_queue_entry(
        self,
        db: AsyncSession,
        lead_id: int,
        pitch_style: str = "consultative",
        custom_instructions: Optional[str] = None,
        force_regenerate: bool = False
    ) -> Tuple[WhatsAppOutreachQueue, bool]:
        """
        Creates or retrieves an outreach queue item for a lead.
        Prevents duplicate active entries.
        """
        lead_query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact)).where(WhatsAppLead.id == lead_id)
        lead = await db.scalar(lead_query)
        if not lead:
            raise ValueError(f"Lead with id {lead_id} does not exist.")
        if not lead.contact:
            raise ValueError(f"Lead with id {lead_id} has no registered contact.")

        # Check existing active queue item
        existing_query = select(WhatsAppOutreachQueue).where(
            and_(
                WhatsAppOutreachQueue.lead_id == lead_id,
                WhatsAppOutreachQueue.status.in_(["PENDING_APPROVAL", "APPROVED", "READY", "OPENED_IN_WHATSAPP"])
            )
        )
        existing = await db.scalar(existing_query)
        if existing and not force_regenerate:
            return existing, False

        # Generate fresh pitch
        lead_dict = {
            "business_name": lead.business_name,
            "city": lead.city,
            "category_name": lead.category_name,
            "country_name": lead.country_name,
            "opportunity_summary": lead.opportunity_summary,
            "lead_score": lead.lead_score
        }
        _, pitch, tokens = await ai_message_generator.generate_pitch(
            lead_dict=lead_dict,
            pitch_style=pitch_style,
            custom_instructions=custom_instructions
        )

        if existing and force_regenerate:
            existing.generated_pitch = pitch
            existing.pitch_style = pitch_style
            existing.edited_pitch = None
            existing.status = "PENDING_APPROVAL"
            existing.updated_at = utcnow()
            await db.commit()
            await db.refresh(existing)
            return existing, False

        # Create new item
        queue_item = WhatsAppOutreachQueue(
            lead_id=lead.id,
            contact_id=lead.contact.id,
            status="PENDING_APPROVAL",
            priority=lead.lead_score,
            pitch_style=pitch_style,
            generated_pitch=pitch,
            created_at=utcnow(),
            updated_at=utcnow()
        )
        db.add(queue_item)

        log = WhatsAppActivityLog(
            lead_id=lead.id,
            action_type="QUEUE_ENQUEUED",
            description=f"Enqueued outreach message ({pitch_style} style, score: {lead.lead_score})",
            created_at=utcnow()
        )
        db.add(log)

        await db.commit()
        await db.refresh(queue_item)
        return queue_item, True

    async def list_items(
        self,
        db: AsyncSession,
        status: Optional[str] = None,
        limit: int = 50,
        offset: int = 0
    ) -> List[Dict[str, Any]]:
        """Lists queue items with populated lead and contact attributes."""
        query = select(WhatsAppOutreachQueue).options(
            selectinload(WhatsAppOutreachQueue.lead),
            selectinload(WhatsAppOutreachQueue.contact)
        )
        if status:
            query = query.where(WhatsAppOutreachQueue.status == status.upper())
        query = query.order_by(WhatsAppOutreachQueue.priority.desc(), WhatsAppOutreachQueue.created_at.desc()).offset(offset).limit(limit)

        result = await db.scalars(query)
        items = result.all()

        output = []
        for item in items:
            effective = item.edited_pitch if item.edited_pitch else item.generated_pitch
            phone = item.contact.phone_e164 if item.contact else ""
            link = direct_wame_provider.generate_chat_link(phone, effective) if phone else ""
            
            biz_name = item.lead.business_name if item.lead else ""
            city = item.lead.city if item.lead else ""
            cat = item.lead.category_name if item.lead else ""
            from urllib.parse import quote_plus
            preview_url = f"http://127.0.0.1:8000/preview?business={quote_plus(biz_name)}&city={quote_plus(city)}&category={quote_plus(cat)}"

            output.append({
                "id": item.id,
                "lead_id": item.lead_id,
                "contact_id": item.contact_id,
                "business_name": biz_name,
                "city": city,
                "country_code": item.lead.country_code if item.lead else "",
                "category_name": cat,
                "phone_e164": phone,
                "status": item.status,
                "priority": item.priority,
                "pitch_style": item.pitch_style,
                "generated_pitch": item.generated_pitch,
                "edited_pitch": item.edited_pitch,
                "effective_pitch": effective,
                "wa_link": link,
                "preview_url": preview_url,
                "pagespeed_score": item.lead.pagespeed_score if item.lead else None,
                "load_time_seconds": item.lead.load_time_seconds if item.lead else None,
                "audit_summary": item.lead.audit_summary if item.lead else None,
                "approved_by": item.approved_by,
                "approved_at": item.approved_at,
                "opened_at": item.opened_at,
                "sent_manually_at": item.sent_manually_at,
                "created_at": item.created_at
            })
        return output

    async def approve_item(self, db: AsyncSession, item_id: int, approved_by: str = "Admin") -> Optional[WhatsAppOutreachQueue]:
        item = await db.scalar(select(WhatsAppOutreachQueue).where(WhatsAppOutreachQueue.id == item_id))
        if not item:
            return None
        item.status = "APPROVED"
        item.approved_by = approved_by
        item.approved_at = utcnow()
        item.updated_at = utcnow()

        log = WhatsAppActivityLog(
            lead_id=item.lead_id,
            action_type="QUEUE_APPROVED",
            description=f"Queue item #{item_id} approved by {approved_by}",
            created_at=utcnow()
        )
        db.add(log)
        await db.commit()
        await db.refresh(item)
        return item

    async def reject_item(self, db: AsyncSession, item_id: int, reason: Optional[str] = None) -> Optional[WhatsAppOutreachQueue]:
        item = await db.scalar(select(WhatsAppOutreachQueue).where(WhatsAppOutreachQueue.id == item_id))
        if not item:
            return None
        item.status = "CANCELLED"
        item.error_message = reason or "Rejected by user"
        item.updated_at = utcnow()

        log = WhatsAppActivityLog(
            lead_id=item.lead_id,
            action_type="QUEUE_CANCELLED",
            description=f"Queue item #{item_id} cancelled. Reason: {reason or 'Manual rejection'}",
            created_at=utcnow()
        )
        db.add(log)
        await db.commit()
        await db.refresh(item)
        return item

    async def edit_item(self, db: AsyncSession, item_id: int, new_pitch: str) -> Optional[WhatsAppOutreachQueue]:
        item = await db.scalar(select(WhatsAppOutreachQueue).where(WhatsAppOutreachQueue.id == item_id))
        if not item:
            return None
        item.edited_pitch = new_pitch.strip()
        item.updated_at = utcnow()
        await db.commit()
        await db.refresh(item)
        return item

    async def mark_opened(self, db: AsyncSession, item_id: int) -> Optional[WhatsAppOutreachQueue]:
        item = await db.scalar(select(WhatsAppOutreachQueue).where(WhatsAppOutreachQueue.id == item_id))
        if not item:
            return None
        item.status = "OPENED_IN_WHATSAPP"
        item.opened_at = utcnow()
        item.updated_at = utcnow()
        await db.commit()
        await db.refresh(item)
        return item

    async def mark_sent_manually(self, db: AsyncSession, item_id: int) -> Optional[WhatsAppOutreachQueue]:
        query = select(WhatsAppOutreachQueue).options(
            selectinload(WhatsAppOutreachQueue.lead),
            selectinload(WhatsAppOutreachQueue.contact)
        ).where(WhatsAppOutreachQueue.id == item_id)
        item = await db.scalar(query)
        if not item:
            return None

        effective_content = item.edited_pitch or item.generated_pitch
        now = utcnow()
        item.status = "SENT_MANUALLY"
        item.sent_manually_at = now
        item.updated_at = now

        # Record outbound message
        msg = WhatsAppMessage(
            queue_id=item.id,
            lead_id=item.lead_id,
            contact_id=item.contact_id,
            direction="OUTBOUND",
            message_type="PITCH",
            content=effective_content,
            provider_used="direct_wame",
            status="SENT",
            created_at=now
        )
        db.add(msg)

        # Ensure active conversation thread exists
        conv = await db.scalar(select(WhatsAppConversation).where(WhatsAppConversation.lead_id == item.lead_id))
        if not conv:
            conv = WhatsAppConversation(
                lead_id=item.lead_id,
                contact_id=item.contact_id,
                status="ACTIVE",
                last_message_at=now,
                total_messages=1,
                created_at=now,
                updated_at=now
            )
            db.add(conv)
        else:
            conv.last_message_at = now
            conv.total_messages = (conv.total_messages or 0) + 1
            conv.updated_at = now

        log = WhatsAppActivityLog(
            lead_id=item.lead_id,
            action_type="MESSAGE_SENT_MANUALLY",
            description=f"Outreach message marked as sent via WhatsApp Web/App for lead #{item.lead_id}",
            created_at=now
        )
        db.add(log)

        await db.commit()
        await db.refresh(item)
        return item

    async def get_stats(self, db: AsyncSession) -> Dict[str, int]:
        """Calculates queue counts grouped by status."""
        query = select(WhatsAppOutreachQueue.status, func.count(WhatsAppOutreachQueue.id)).group_by(WhatsAppOutreachQueue.status)
        rows = (await db.execute(query)).all()
        counts = {row[0]: row[1] for row in rows}
        return {
            "pending_approval": counts.get("PENDING_APPROVAL", 0),
            "approved": counts.get("APPROVED", 0),
            "opened_in_whatsapp": counts.get("OPENED_IN_WHATSAPP", 0),
            "sent_manually": counts.get("SENT_MANUALLY", 0),
            "cancelled": counts.get("CANCELLED", 0),
            "total": sum(counts.values())
        }

queue_processor = QueueProcessor()
