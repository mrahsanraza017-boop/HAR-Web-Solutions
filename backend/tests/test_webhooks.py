import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.config import settings
from app.database import init_db

def test_whatsapp_webhook_verification_success():
    """Verify Meta handshake returns hub.challenge when verify token matches."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            token = settings.WHATSAPP_VERIFY_TOKEN or "har_whatsapp_verify_token_2026"
            res = await client.get(
                f"/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token={token}&hub.challenge=9876543210"
            )
            assert res.status_code == 200
            assert res.text == "9876543210"
    asyncio.run(_run())

def test_whatsapp_webhook_verification_invalid_token():
    """Verify handshake rejects mismatched or spoofed tokens with HTTP 403."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.get(
                "/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=invalid_token_12345&hub.challenge=9876543210"
            )
            assert res.status_code == 403
            assert "Verification failed" in res.text
    asyncio.run(_run())

def test_whatsapp_webhook_verification_invalid_mode():
    """Verify handshake rejects non-subscribe hub.mode with HTTP 400."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            token = settings.WHATSAPP_VERIFY_TOKEN or "har_whatsapp_verify_token_2026"
            res = await client.get(
                f"/webhooks/whatsapp?hub.mode=publish&hub.verify_token={token}&hub.challenge=9876543210"
            )
            assert res.status_code == 400
    asyncio.run(_run())

def test_whatsapp_webhook_post_incoming_message():
    """Verify Meta incoming message payload is ingested with HTTP 200 acknowledgment."""
    async def _run():
        await init_db()
        meta_payload = {
            "object": "whatsapp_business_account",
            "entry": [
                {
                    "id": "WABA_TEST_12345",
                    "changes": [
                        {
                            "field": "messages",
                            "value": {
                                "messaging_product": "whatsapp",
                                "metadata": {
                                    "display_phone_number": "15550234567",
                                    "phone_number_id": "100200300"
                                },
                                "contacts": [
                                    {
                                        "profile": {"name": "Alex Johnson"},
                                        "wa_id": "15553334444"
                                    }
                                ],
                                "messages": [
                                    {
                                        "from": "15553334444",
                                        "id": "wamid.TEST_MESSAGE_ID_001",
                                        "timestamp": "1732155000",
                                        "type": "text",
                                        "text": {
                                            "body": "Hello! Interested in an $80 website for my clinic."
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
            res = await client.post("/webhooks/whatsapp", json=meta_payload)
            assert res.status_code == 200
            data = res.json()
            assert data["status"] == "success"
            assert data["message"] == "EVENT_RECEIVED"
            assert data["processed_events"] >= 1
    asyncio.run(_run())

def test_whatsapp_webhook_post_delivery_status():
    """Verify Meta status receipt events (delivered, read) return HTTP 200."""
    async def _run():
        await init_db()
        status_payload = {
            "object": "whatsapp_business_account",
            "entry": [
                {
                    "id": "WABA_TEST_12345",
                    "changes": [
                        {
                            "field": "messages",
                            "value": {
                                "messaging_product": "whatsapp",
                                "metadata": {
                                    "display_phone_number": "15550234567",
                                    "phone_number_id": "100200300"
                                },
                                "statuses": [
                                    {
                                        "id": "wamid.OUTBOUND_MSG_99",
                                        "status": "delivered",
                                        "timestamp": "1732155050",
                                        "recipient_id": "15553334444"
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
            res = await client.post("/webhooks/whatsapp", json=status_payload)
            assert res.status_code == 200
            data = res.json()
            assert data["status"] == "success"
            assert data["processed_events"] >= 1
    asyncio.run(_run())

def test_whatsapp_webhook_post_unhandled_object():
    """Verify non-whatsapp objects are gracefully acknowledged without error."""
    async def _run():
        unhandled_payload = {
            "object": "user_profile_event",
            "entry": []
        }
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.post("/webhooks/whatsapp", json=unhandled_payload)
            assert res.status_code == 200
            data = res.json()
            assert data["status"] == "ignored"
    asyncio.run(_run())
