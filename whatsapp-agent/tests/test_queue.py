import time
import asyncio
import pytest
from app.database import get_db, init_db
from app.services.sync_service import sync_service
from app.services.queue_processor import queue_processor

def test_queue_workflow():
    async def _test():
        await init_db()
        unique_prospect_id = int(time.time() * 1000) % 10000000 + 4000
        # Valid UK mobile prefix +44 7400 xxxxxx is guaranteed valid by phonenumbers
        suffix = f"{unique_prospect_id % 900000 + 100000:06d}"
        unique_phone = f"+447400{suffix}"

        lead_data = {
            "source_prospect_id": unique_prospect_id,
            "business_name": f"Queue Dental #{unique_prospect_id}",
            "category_name": "Dentist",
            "city": "London",
            "country_code": "GB",
            "country_name": "United Kingdom",
            "phone": unique_phone,
            "website_url": None,
            "lead_score": 88,
            "opportunity_summary": "Top Google reviews, missing direct booking site."
        }

        async for db in get_db():
            # 1. Import lead
            res = await sync_service.import_manual_lead(db, lead_data)
            assert res["success"] is True
            lead_id = res["lead_id"]

            # 2. Enqueue for outreach
            queue_item, created = await queue_processor.get_or_create_queue_entry(
                db, lead_id=lead_id, pitch_style="professional"
            )
            assert created is True
            assert queue_item.status == "PENDING_APPROVAL"
            assert "Queue Dental" in queue_item.generated_pitch
            assert queue_item.priority == 88

            # 3. Test duplicate prevention: re-enqueuing should return the existing item
            dup_item, dup_created = await queue_processor.get_or_create_queue_entry(
                db, lead_id=lead_id, pitch_style="friendly"
            )
            assert dup_created is False
            assert dup_item.id == queue_item.id

            # 4. Edit pitch
            edited = await queue_processor.edit_item(db, queue_item.id, "Custom refined pitch!")
            assert edited.edited_pitch == "Custom refined pitch!"

            # 5. Approve item
            approved = await queue_processor.approve_item(db, queue_item.id, approved_by="Hafiz")
            assert approved.status == "APPROVED"
            assert approved.approved_by == "Hafiz"

            # 6. Mark opened in WhatsApp
            opened = await queue_processor.mark_opened(db, queue_item.id)
            assert opened.status == "OPENED_IN_WHATSAPP"

            # 7. Mark sent manually
            sent = await queue_processor.mark_sent_manually(db, queue_item.id)
            assert sent.status == "SENT_MANUALLY"
            assert sent.sent_manually_at is not None

            # 8. Check stats
            stats = await queue_processor.get_stats(db)
            assert stats["sent_manually"] >= 1
            break

    asyncio.run(_test())
