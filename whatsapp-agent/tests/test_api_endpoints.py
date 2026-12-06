import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import init_db
from app.api import settings as wa_settings_api


def test_whatsapp_agent_settings_and_aliases(monkeypatch):
    """Verify /api/settings, /api/health, /api/leads filters, and /api/sync/history."""
    monkeypatch.setattr(wa_settings_api, "_persist_wa_settings_to_env", lambda: None)
    async def _run():
        await init_db()
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            health = await client.get("/health")
            assert health.status_code == 200
            api_health = await client.get("/api/health")
            assert api_health.status_code == 200

            get_settings = await client.get("/api/settings")
            assert get_settings.status_code == 200
            original = get_settings.json()
            assert "auto_import_leads" in original

            updated = await client.put(
                "/api/settings",
                json={"auto_import_leads": original["auto_import_leads"]},
            )
            assert updated.status_code == 200
            assert updated.json()["auto_import_leads"] == original["auto_import_leads"]

            leads = await client.get("/api/leads?only_no_website=true&limit=5")
            assert leads.status_code == 200
            body = leads.json()
            assert "items" in body and "total" in body

            history = await client.get("/api/sync/history")
            assert history.status_code == 200
            assert isinstance(history.json(), list)

    asyncio.run(_run())
