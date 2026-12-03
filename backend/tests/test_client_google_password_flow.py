import asyncio
import uuid
from httpx import AsyncClient, ASGITransport
from sqlalchemy import delete
from app.main import app
from app.database import init_db, AsyncSessionLocal
from app.models import CustomerAccount


def test_google_new_account_requires_password_and_enables_email_login():
    """Verify new Google signups flag needs_password, set-password stores hash, and email+password login succeeds."""
    test_email = f"google-flow-{uuid.uuid4().hex[:10]}@example.com"

    async def _run():
        await init_db()
        transport = ASGITransport(app=app)
        try:
            async with AsyncClient(transport=transport, base_url="http://test") as client:
                # 1. First Continue with Google creates new account requiring initial password
                res_google = await client.post(
                    "/api/auth/client/google",
                    json={
                        "email": test_email,
                        "name": "Google Test Client",
                        "picture": "https://example.com/avatar.png",
                    },
                )
                assert res_google.status_code == 200
                data_google = res_google.json()
                assert data_google["success"] is True
                assert data_google["is_new_account"] is True
                assert data_google["has_password"] is False
                assert data_google["needs_password"] is True
                assert data_google["user"]["has_password"] is False
                token = data_google["token"]

                # 2. Password login before setting password returns clear 401 guidance
                res_login_before = await client.post(
                    "/api/auth/client/login",
                    json={"email": test_email, "password": "MyPassword123"},
                )
                assert res_login_before.status_code == 401
                assert "Continue with Google" in res_login_before.json()["detail"]

                # 3. Redirected Set Password view sets initial password via /api/auth/client/set-password
                res_set_pw = await client.post(
                    "/api/auth/client/set-password",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"new_password": "MyPassword123"},
                )
                assert res_set_pw.status_code == 200
                data_set_pw = res_set_pw.json()
                assert data_set_pw["success"] is True
                assert data_set_pw["user"]["has_password"] is True

                # 4. Repeating /set-password fails once password already exists
                res_repeat_pw = await client.post(
                    "/api/auth/client/set-password",
                    headers={"Authorization": f"Bearer {data_set_pw['token']}"},
                    json={"new_password": "AnotherPassword123"},
                )
                assert res_repeat_pw.status_code == 400

                # 5. Later login with Gmail + password succeeds instead of Continue with Google
                res_email_login = await client.post(
                    "/api/auth/client/login",
                    json={"email": test_email, "password": "MyPassword123"},
                )
                assert res_email_login.status_code == 200
                data_email_login = res_email_login.json()
                assert data_email_login["success"] is True
                assert data_email_login["user"]["email"] == test_email
                assert data_email_login["user"]["avatar_url"] == "https://example.com/avatar.png"
                assert data_email_login["user"]["has_password"] is True

                # 6. Updating password via update-profile verifies current_password properly
                res_update = await client.post(
                    "/api/auth/client/update-profile",
                    headers={"Authorization": f"Bearer {data_email_login['token']}"},
                    json={
                        "name": "Google Test Client",
                        "email": test_email,
                        "current_password": "MyPassword123",
                        "new_password": "UpdatedPassword456",
                    },
                )
                assert res_update.status_code == 200

                # 7. Subsequent Google login does not prompt set-password again
                res_google_again = await client.post(
                    "/api/auth/client/google",
                    json={"email": test_email, "name": "Google Test Client"},
                )
                assert res_google_again.status_code == 200
                data_again = res_google_again.json()
                assert data_again["is_new_account"] is False
                assert data_again["has_password"] is True
                assert data_again["needs_password"] is False

                # 8. Updated password works on email login
                res_updated_login = await client.post(
                    "/api/auth/client/login",
                    json={"email": test_email, "password": "UpdatedPassword456"},
                )
                assert res_updated_login.status_code == 200
        finally:
            async with AsyncSessionLocal() as session:
                await session.execute(
                    delete(CustomerAccount).where(CustomerAccount.email == test_email)
                )
                await session.commit()

    asyncio.run(_run())
