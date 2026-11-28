import time
import asyncio
from datetime import datetime, timedelta, timezone
import pytest
from app.database import get_db, init_db
from app.services.sync_service import sync_service
from app.services.followup_manager import followup_manager
from app.config import settings

def test_followups_and_settings():
    async def _test():
        await init_db()
        unique_prospect_id = int(time.time() * 1000) % 10000000 + 7000
        suffix = f"{unique_prospect_id % 900000 + 100000:06d}"
        unique_phone = f"+447400{suffix}"

        lead_data = {
            "source_prospect_id": unique_prospect_id,
            "business_name": f"Followup Auto Repair #{unique_prospect_id}",
            "category_name": "Auto Repair",
            "city": "Birmingham",
            "country_code": "GB",
            "country_name": "United Kingdom",
            "phone": unique_phone,
            "website_url": None,
            "lead_score": 82,
            "opportunity_summary": "Top rated garage missing online quote system."
        }

        async for db in get_db():
            # 1. Import lead
            res = await sync_service.import_manual_lead(db, lead_data)
            assert res["success"] is True
            lead_id = res["lead_id"]

            # 2. Schedule follow-up in the past to test overdue logic
            past_time = datetime.now(timezone.utc) - timedelta(days=2)
            fu = await followup_manager.schedule_follow_up(
                db,
                lead_id=lead_id,
                scheduled_at=past_time,
                follow_up_type="PORTFOLIO_REMINDER"
            )
            assert fu.status == "SCHEDULED"
            assert "harwebsolutions.com/projects" in fu.suggested_message

            # 3. List overdue follow-ups
            overdue_list = await followup_manager.list_follow_ups(db, only_overdue=True)
            matched = [item for item in overdue_list if item["id"] == fu.id]
            assert len(matched) == 1
            assert matched[0]["is_overdue"] is True
            assert matched[0]["status"] == "OVERDUE"
            assert matched[0]["wa_link"].startswith("https://wa.me/")

            # 4. Complete follow-up
            completed = await followup_manager.complete_follow_up(db, fu.id)
            assert completed.status == "COMPLETED"

            # 5. Verify settings defaults
            assert settings.DEFAULT_WHATSAPP_PROVIDER == "direct_wame"
            assert settings.REQUIRE_MANUAL_APPROVAL is True
            break

    asyncio.run(_test())
