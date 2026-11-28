import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.config import settings
from app.database import init_db

def test_whatsapp_agent_webhook_verification_success():
    """Verify independent WhatsApp agent verifies Meta handshake with HTTP 200."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            token = settings.WHATSAPP_VERIFY_TOKEN or settings.META_WEBHOOK_VERIFY_TOKEN or "har_whatsapp_verify_token_2026"
            res = await client.get(
                f"/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token={token}&hub.challenge=77889900"
            )
            assert res.status_code == 200
            assert res.text == "77889900"
    asyncio.run(_run())

def test_whatsapp_agent_webhook_verification_invalid():
    """Verify mismatched token returns HTTP 403."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.get(
                "/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong_secret&hub.challenge=77889900"
            )
            assert res.status_code == 403
    asyncio.run(_run())

def test_whatsapp_agent_webhook_post_incoming():
    """Verify Meta incoming message payload returns HTTP 200."""
    async def _run():
        await init_db()
        payload = {
            "object": "whatsapp_business_account",
            "entry": [
                {
                    "id": "WABA_998877",
                    "changes": [
                        {
                            "field": "messages",
                            "value": {
                                "messaging_product": "whatsapp",
                                "messages": [
                                    {
                                        "from": "15559876543",
                                        "id": "wamid.INCOMING_TEST_001",
                                        "type": "text",
                                        "text": {
                                            "body": "Can you tell me more about your $80 web design packages?"
                                        }
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        }
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.post("/webhooks/whatsapp", json=payload)
            assert res.status_code == 200
            data = res.json()
            assert data["status"] == "success"
    asyncio.run(_run())
