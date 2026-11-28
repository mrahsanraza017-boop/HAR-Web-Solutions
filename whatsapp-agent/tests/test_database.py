import asyncio
from sqlalchemy import text
from app.database import engine, init_db, AsyncSessionLocal
from app.models import (
    Base, WhatsAppLead, WhatsAppContact, WhatsAppOutreachQueue,
    WhatsAppMessage, WhatsAppConversation, WhatsAppMessageTemplate,
    WhatsAppFollowUp, WhatsAppProviderConfig, WhatsAppActivityLog,
    WhatsAppConsentRecord
)
from app.main import app
from httpx import AsyncClient, ASGITransport

def test_database_initialization_and_schema():
    """Verify that all 10 WhatsApp agent models are created properly in SQLite."""
    async def _run():
        await init_db()
        async with engine.connect() as conn:
            res = await conn.execute(text("SELECT name FROM sqlite_master WHERE type='table';"))
            tables = {row[0] for row in res.fetchall()}
            
        required_tables = {
            "whatsapp_leads",
            "whatsapp_contacts",
            "whatsapp_outreach_queue",
            "whatsapp_messages",
            "whatsapp_conversations",
            "whatsapp_message_templates",
            "whatsapp_follow_ups",
            "whatsapp_provider_configs",
            "whatsapp_activity_logs",
            "whatsapp_consent_records"
        }
        for table in required_tables:
            assert table in tables, f"Missing required table: {table}"
            
    asyncio.run(_run())

def test_health_endpoint():
    """Verify health endpoint probe and database connectivity."""
    async def _run():
        await init_db()
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://127.0.0.1:8001") as client:
            res = await client.get("/health")
            assert res.status_code == 200
            data = res.json()
            assert data["status"] == "healthy"
            assert data["database_connected"] is True
            assert data["port"] == 8001
            
    asyncio.run(_run())

def test_lead_and_contact_relationship():
    """Verify relational integrity between WhatsAppLead and WhatsAppContact."""
    import time
    dynamic_id = int(time.time() * 1000) % 1000000 + 100000
    async def _run():
        await init_db()
        async with AsyncSessionLocal() as session:
            lead = WhatsAppLead(
                source_prospect_id=dynamic_id,
                business_name="Audit Phase 2 Verification Clinic",
                category_id="dentist",
                category_name="Dental Clinic",
                city="Miami",
                country_code="US",
                country_name="United States",
                lead_score=85,
                qualification_tier="HIGH_PRIORITY",
                opportunity_summary="Active clinic without website"
            )
            session.add(lead)
            await session.flush()
            
            contact = WhatsAppContact(
                lead_id=lead.id,
                raw_phone=f"+1 (305) {dynamic_id % 900 + 100}-0199",
                phone_e164=f"+1305{dynamic_id % 9000000 + 1000000}",
                country_iso="US",
                is_valid_format=True,
                line_type="MOBILE",
                is_whatsapp_capable=True
            )
            session.add(contact)
            await session.commit()
            
            assert lead.id is not None
            assert contact.id is not None
            assert contact.lead_id == lead.id
            
    asyncio.run(_run())
