import asyncio
import time
import pytest
import httpx
from sqlalchemy import delete
from app.database import init_db, AsyncSessionLocal
from app.models import WhatsAppLead, WhatsAppContact, WhatsAppActivityLog, WhatsAppConsentRecord
from app.services.phone_normalizer import normalize_and_validate_phone
from app.services.sync_service import sync_service
from app.schemas import LeadSyncFilter

def test_phone_normalization_multi_country():
    """Verify phone normalization for US, UK, UAE, and invalid formats."""
    # 1. Valid US Mobile
    us_res = normalize_and_validate_phone("(305) 555-0199", default_country="US")
    assert us_res["is_valid"] is True
    assert us_res["phone_e164"] == "+13055550199"
    assert us_res["country_iso"] == "US"
    assert us_res["is_whatsapp_capable"] is True

    # 2. Valid UK Mobile (+44 7400 123456)
    uk_res = normalize_and_validate_phone("07400 123456", default_country="GB")
    assert uk_res["is_valid"] is True
    assert uk_res["phone_e164"] == "+447400123456"
    assert uk_res["country_iso"] == "GB"
    assert uk_res["line_type"] == "MOBILE"

    # 3. Valid UAE Mobile (+971 50 123 4567)
    uae_res = normalize_and_validate_phone("050 123 4567", default_country="AE")
    assert uae_res["is_valid"] is True
    assert uae_res["phone_e164"] == "+971501234567"
    assert uae_res["country_iso"] == "AE"
    assert uae_res["line_type"] == "MOBILE"

    # 4. Malformed / Invalid Number
    bad_res = normalize_and_validate_phone("12345", default_country="US")
    assert bad_res["is_valid"] is False
    assert bad_res["phone_e164"] is None
    assert bad_res["rejection_reason"] is not None

def test_lead_sync_and_duplicate_prevention():
    """Verify incremental synchronization and strict duplicate prevention."""
    batch_prefix = int(time.time())
    id1 = batch_prefix + 1
    id2 = batch_prefix + 2
    phone1 = f"+1512555{str(id1)[-4:]}"
    phone2 = f"+447400{str(id2)[-6:]}"

    mock_remote_leads = [
        {
            "id": id1,
            "name": f"Austin Plumbing Pros {id1}",
            "phone": phone1,
            "city": "Austin",
            "country_code": "US",
            "country_name": "United States",
            "category_id": "plumber",
            "category_name": "Plumbing Service",
            "website_url": None,
            "website_status": "NO_WEBSITE",
            "lead_score": 90,
            "qualification_tier": "HIGH_PRIORITY",
            "opportunity_summary": "Top-rated plumber without website"
        },
        {
            "id": id2,
            "name": f"London Roofing Specialists {id2}",
            "phone": phone2,
            "city": "London",
            "country_code": "GB",
            "country_name": "United Kingdom",
            "category_id": "roofing_contractor",
            "category_name": "Roofing Contractor",
            "website_url": None,
            "website_status": "NO_WEBSITE",
            "lead_score": 82,
            "qualification_tier": "HIGH_PRIORITY",
            "opportunity_summary": "Active contractor without site"
        }
    ]

    transport = httpx.MockTransport(
        lambda request: httpx.Response(200, json={"items": mock_remote_leads, "total": 2})
    )
    mock_client = httpx.AsyncClient(transport=transport)

    async def _run():
        await init_db()
        async with AsyncSessionLocal() as session:
            filters = LeadSyncFilter(min_score=40, no_website_only=True)
            
            # First sync: both leads should be imported
            res1 = await sync_service.sync_leads(session, filters, http_client=mock_client)
            assert res1.success is True
            assert res1.imported_count == 2
            assert res1.duplicates_skipped == 0
            
            # Second sync with identical data: must skip all duplicates
            res2 = await sync_service.sync_leads(session, filters, http_client=mock_client)
            assert res2.success is True
            assert res2.imported_count == 0
            assert res2.duplicates_skipped == 2

    asyncio.run(_run())

def test_manual_lead_import():
    """Verify manual lead entry with phone normalization."""
    unique_suffix = str(int(time.time() * 1000))[-4:]
    async def _run():
        await init_db()
        async with AsyncSessionLocal() as session:
            manual_data = {
                "business_name": f"Dubai Luxury Cleaning {unique_suffix}",
                "phone": f"+971 52 999 {unique_suffix}",
                "country_code": "AE",
                "city": "Dubai",
                "category_name": "Cleaning Service",
                "has_consent": True
            }
            res = await sync_service.import_manual_lead(session, manual_data)
            assert res["success"] is True
            assert res["phone_e164"].startswith("+97152999")

    asyncio.run(_run())
