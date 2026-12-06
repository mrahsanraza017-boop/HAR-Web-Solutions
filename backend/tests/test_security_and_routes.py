import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app


def test_admin_verify_email_and_resend_blocked():
    """Legacy unauthenticated admin verify-email and resend-code bypasses must return 403."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res_verify = await client.post(
                "/api/auth/admin/verify-email",
                json={"email": "meharhammad994@gmail.com", "code": "000000"},
            )
            assert res_verify.status_code == 403
            assert "token" not in res_verify.json()

            res_resend = await client.post(
                "/api/auth/admin/resend-code",
                json={"email": "meharhammad994@gmail.com"},
            )
            assert res_resend.status_code == 403

    asyncio.run(_run())


def test_google_auth_rejects_invalid_token_without_email_fallback():
    """Supplying an invalid Google token with an email must fail with 401 instead of falling back to email."""
    async def _run():
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res_client = await client.post(
                "/api/auth/client/google",
                json={
                    "credential": "invalid.jwt.token",
                    "email": "attacker@example.com",
                    "name": "Attacker",
                },
            )
            assert res_client.status_code == 401

            res_client_access = await client.post(
                "/api/auth/client/google",
                json={
                    "access_token": "invalid_access_token",
                    "email": "attacker@example.com",
                    "name": "Attacker",
                },
            )
            assert res_client_access.status_code == 401

            res_admin = await client.post(
                "/api/auth/admin/google",
                json={
                    "access_token": "invalid_access_token",
                    "email": "meharhammad994@gmail.com",
                },
            )
            assert res_admin.status_code == 403

    asyncio.run(_run())
