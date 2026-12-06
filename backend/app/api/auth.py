from fastapi import APIRouter, Depends, HTTPException, Header, status, Request, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from datetime import datetime, timezone, timedelta
from typing import Optional
import uuid

from app.database import get_db
from app.models import CustomerAccount, AdminUser, AdminTrustedDevice
from app.config import settings
from app.core.auth_utils import (
    hash_password, 
    verify_password, 
    generate_six_digit_code, 
    create_auth_token, 
    decode_auth_token
)
from app.services.email_service import send_verification_email
from app.schemas import (
    ClientRegisterRequest,
    ClientLoginRequest,
    ClientUpdateProfileRequest,
    ClientSetPasswordRequest,
    AdminRegisterRequest,
    AdminLoginRequest,
    AdminVerifyDeviceRequest,
    VerifyCodeRequest,
    ResendCodeRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    GoogleAuthRequest
)

router = APIRouter(prefix="/auth", tags=["Authentication & Email Verification"])

def utcnow():
    return datetime.now(timezone.utc)

def _serialize_client_user(customer: CustomerAccount, include_status: bool = False) -> dict:
    """Serialize a CustomerAccount row for portal API responses."""
    data = {
        "id": customer.id,
        "name": customer.name,
        "email": customer.email,
        "company_name": customer.company_name,
        "phone": customer.phone,
        "avatar_url": customer.avatar_url,
        "has_password": bool(customer.password_hash),
        "role": "client"
    }
    if include_status:
        data["is_verified"] = customer.is_verified
        data["status"] = customer.status
    return data

def _extract_client_user_id(authorization: Optional[str]) -> int:
    """Validate Bearer token for client role and return numeric user id."""
    token_str = None
    if authorization and authorization.startswith("Bearer "):
        token_str = authorization.split("Bearer ", 1)[1].strip()
    token_payload = decode_auth_token(token_str) if token_str else None
    if not token_payload or token_payload.get("role") != "client":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid authentication token. Please sign in again."
        )
    raw_id = token_payload.get("id") or token_payload.get("sub")
    try:
        return int(raw_id)
    except (TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token payload."
        )

# =====================================================================
# CLIENT PORTAL AUTHENTICATION & CUSTOM EMAIL VERIFICATION
# =====================================================================

@router.post("/client/register")
async def client_register(payload: ClientRegisterRequest, db: AsyncSession = Depends(get_db)):
    """
    Registers a new client, generates a 6-digit verification code, and dispatches email.
    If the account already exists and is verified, prompts to log in.
    If it exists but is unverified, refreshes password and issues a new code.
    """
    email_clean = payload.email.strip().lower()
    if not email_clean or "@" not in email_clean:
        raise HTTPException(status_code=400, detail="A valid email address is required.")
    
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    # Check for existing account
    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    existing = res.scalar_one_or_none()

    code = generate_six_digit_code()
    expires_at = utcnow() + timedelta(minutes=15)
    pw_hash = hash_password(payload.password)

    if existing:
        if existing.is_verified and existing.password_hash:
            return {
                "success": False,
                "already_registered": True,
                "message": "An account with this email already exists. Please enter your email and password to sign in."
            }
        # Update existing unverified account with new credentials and code
        existing.name = payload.name.strip()
        existing.password_hash = pw_hash
        existing.phone = payload.phone.strip() if payload.phone else existing.phone
        existing.company_name = payload.company_name.strip() if payload.company_name else existing.company_name
        existing.verification_code = code
        existing.verification_code_expires_at = expires_at
        customer = existing
    else:
        customer = CustomerAccount(
            name=payload.name.strip(),
            email=email_clean,
            password_hash=pw_hash,
            phone=payload.phone.strip() if payload.phone else None,
            company_name=payload.company_name.strip() if payload.company_name else None,
            is_verified=False,
            verification_code=code,
            verification_code_expires_at=expires_at,
            status="ACTIVE"
        )
        db.add(customer)

    await db.commit()
    await db.refresh(customer)

    # Dispatch verification email
    email_res = await send_verification_email(
        to_email=customer.email,
        code=code,
        user_name=customer.name,
        purpose="register",
        is_admin=False
    )

    return {
        "success": True,
        "needs_verification": True,
        "email": customer.email,
        "message": email_res.get("message", "Verification code has been sent to your email address."),
        "sent_via_smtp": email_res.get("sent_via_smtp")
    }

@router.post("/client/verify-email")
async def client_verify_email(payload: VerifyCodeRequest, db: AsyncSession = Depends(get_db)):
    """Verifies the 6-digit code for a client account and activates it."""
    email_clean = payload.email.strip().lower()
    code_clean = payload.code.strip()

    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    customer = res.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="No client account found with this email.")

    if not customer.verification_code:
        if customer.is_verified:
            # Already verified
            token = create_auth_token(customer.id, "client", customer.email, customer.name)
            return {
                "success": True,
                "message": "Account already verified. Signed in successfully.",
                "token": token,
                "user": _serialize_client_user(customer)
            }
        raise HTTPException(status_code=400, detail="No active verification code found. Please request a new code.")

    # Check code match
    if customer.verification_code != code_clean:
        raise HTTPException(status_code=400, detail="Invalid verification code. Please check your email and try again.")

    # Check expiry
    if customer.verification_code_expires_at and customer.verification_code_expires_at.replace(tzinfo=timezone.utc) < utcnow():
        raise HTTPException(status_code=400, detail="Verification code has expired. Please request a new code.")

    # Mark as verified
    customer.is_verified = True
    customer.verification_code = None
    customer.verification_code_expires_at = None
    customer.last_login_at = utcnow()
    await db.commit()
    await db.refresh(customer)

    token = create_auth_token(customer.id, "client", customer.email, customer.name)

    return {
        "success": True,
        "message": "Email verified successfully! Welcome to your Client Portal.",
        "token": token,
        "user": _serialize_client_user(customer)
    }

@router.post("/client/resend-code")
async def client_resend_code(payload: ResendCodeRequest, db: AsyncSession = Depends(get_db)):
    """Resends a fresh 6-digit verification code to the client."""
    email_clean = payload.email.strip().lower()
    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    customer = res.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="No client account found with this email.")

    code = generate_six_digit_code()
    customer.verification_code = code
    customer.verification_code_expires_at = utcnow() + timedelta(minutes=15)
    await db.commit()

    email_res = await send_verification_email(
        to_email=customer.email,
        code=code,
        user_name=customer.name,
        purpose="register",
        is_admin=False
    )

    return {
        "success": True,
        "message": email_res.get("message", "A fresh verification code has been dispatched to your email."),
        "sent_via_smtp": email_res.get("sent_via_smtp")
    }

@router.post("/client/login")
async def client_login(payload: ClientLoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Subsequent access for registered clients. Client provides email and password.
    """
    email_clean = payload.email.strip().lower()
    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    customer = res.scalar_one_or_none()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Invalid email or password. If you don't have an account, please create one."
        )

    if not customer.password_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="This Google account does not have a password set yet. Please click 'Continue with Google' to set your password or use 'Forgot password?'."
        )

    if not verify_password(customer.password_hash, payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Invalid email or password. Please check your credentials or reset your password."
        )

    # If unverified, guide to verification
    if not customer.is_verified:
        code = generate_six_digit_code()
        customer.verification_code = code
        customer.verification_code_expires_at = utcnow() + timedelta(minutes=15)
        await db.commit()

        email_res = await send_verification_email(
            to_email=customer.email,
            code=code,
            user_name=customer.name,
            purpose="register",
            is_admin=False
        )

        return {
            "success": False,
            "needs_verification": True,
            "email": customer.email,
            "message": email_res.get("message", "Your email address has not been verified yet. We have sent a verification code to your email."),
            "sent_via_smtp": email_res.get("sent_via_smtp")
        }

    # Successful login
    customer.last_login_at = utcnow()
    await db.commit()

    token = create_auth_token(customer.id, "client", customer.email, customer.name)

    return {
        "success": True,
        "message": "Logged in successfully.",
        "token": token,
        "user": _serialize_client_user(customer)
    }

@router.post("/client/forgot-password")
async def client_forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Sends a 6-digit password reset code to client email."""
    email_clean = payload.email.strip().lower()
    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    customer = res.scalar_one_or_none()

    if not customer:
        # Prevent email harvesting with generic message
        return {
            "success": True,
            "message": "If an account matches that email, a password reset code has been sent."
        }

    code = generate_six_digit_code()
    customer.reset_code = code
    customer.reset_code_expires_at = utcnow() + timedelta(minutes=15)
    await db.commit()

    email_res = await send_verification_email(
        to_email=customer.email,
        code=code,
        user_name=customer.name,
        purpose="reset",
        is_admin=False
    )

    return {
        "success": True,
        "email": customer.email,
        "message": email_res.get("message", "A 6-digit password reset code has been sent to your email."),
        "sent_via_smtp": email_res.get("sent_via_smtp")
    }

@router.post("/client/reset-password")
async def client_reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Verifies reset code and updates client password."""
    email_clean = payload.email.strip().lower()
    code_clean = payload.code.strip()

    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    customer = res.scalar_one_or_none()

    if not customer or not customer.reset_code:
        raise HTTPException(status_code=400, detail="No active password reset request found for this email.")

    if customer.reset_code != code_clean:
        raise HTTPException(status_code=400, detail="Invalid verification code. Please check and try again.")

    if customer.reset_code_expires_at and customer.reset_code_expires_at.replace(tzinfo=timezone.utc) < utcnow():
        raise HTTPException(status_code=400, detail="Password reset code has expired. Please request a new one.")

    # Set new password
    customer.password_hash = hash_password(payload.new_password)
    customer.reset_code = None
    customer.reset_code_expires_at = None
    customer.is_verified = True
    customer.last_login_at = utcnow()
    await db.commit()
    await db.refresh(customer)

    token = create_auth_token(customer.id, "client", customer.email, customer.name)

    return {
        "success": True,
        "message": "Your password has been successfully reset. You are now logged in.",
        "token": token,
        "user": _serialize_client_user(customer)
    }

@router.get("/client/me")
async def client_me(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    """Returns current authenticated client user."""
    user_id = _extract_client_user_id(authorization)
    customer = await db.get(CustomerAccount, user_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer account not found.")

    return _serialize_client_user(customer, include_status=True)


# =====================================================================
# ADMIN PORTAL AUTHENTICATION & PERMANENT IMMUTABLE CREDENTIALS
# =====================================================================
# STRICT SECURITY DIRECTIVE:
# Administrator credentials are permanently locked in backend code.
# Email: meharhammad994@gmail.com
# Password: 098poiA@
# Credentials can ONLY be modified directly in the source code, NEVER via UI.
# Whenever a new device is detected, a 6-digit verification code sent to Gmail
# is required before granting access.

PERMANENT_ADMIN_EMAIL = "meharhammad994@gmail.com"
PERMANENT_ADMIN_PASSWORD = "098poiA@"


async def ensure_permanent_admin_account(db: AsyncSession) -> AdminUser:
    """
    Ensures that the permanent administrator account exists and has
    the exact permanent credentials configured in code.
    """
    email_clean = PERMANENT_ADMIN_EMAIL.lower()
    pw_hash = hash_password(PERMANENT_ADMIN_PASSWORD)

    res = await db.execute(select(AdminUser).where(AdminUser.email == email_clean))
    admin = res.scalar_one_or_none()

    if not admin:
        admin = AdminUser(
            name="Hafiz Ahmad Raza",
            email=email_clean,
            password_hash=pw_hash,
            role="OWNER",
            is_verified=True
        )
        db.add(admin)
        await db.commit()
        await db.refresh(admin)
    else:
        # Guarantee password hash matches permanent password
        if not verify_password(admin.password_hash, PERMANENT_ADMIN_PASSWORD) or not admin.is_verified:
            admin.password_hash = pw_hash
            admin.is_verified = True
            admin.name = "Hafiz Ahmad Raza"
            admin.role = "OWNER"
            await db.commit()
            await db.refresh(admin)

    return admin


@router.get("/admin/status")
async def admin_status(db: AsyncSession = Depends(get_db)):
    """Returns admin operational status. Permanent admin is guaranteed."""
    await ensure_permanent_admin_account(db)
    return {
        "has_admins": True,
        "admin_count": 1,
        "owner_name": "Hafiz Ahmad Raza",
        "admin_email": PERMANENT_ADMIN_EMAIL,
        "permanent_credentials_locked": True,
        "google_auth_disabled": True
    }


@router.post("/admin/register")
async def admin_register(payload: AdminRegisterRequest, db: AsyncSession = Depends(get_db)):
    """Registration via UI is disabled. Only code-configured credentials are valid."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Administrator registration via UI is disabled. Credentials are permanently locked in code for meharhammad994@gmail.com."
    )


@router.post("/admin/login")
async def admin_login(
    payload: AdminLoginRequest, 
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    """
    Administrator Sign-In with Permanent Credentials & New Device Verification.
    - Verified Devices: Instant unlock.
    - New Devices: Generates and dispatches 6-digit verification code to meharhammad994@gmail.com.
    """
    admin = await ensure_permanent_admin_account(db)
    email_clean = payload.email.strip().lower()

    # 1. Enforce permanent email
    if email_clean != PERMANENT_ADMIN_EMAIL.lower():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator credentials. Access restricted to authorized owner."
        )

    # 2. Enforce permanent password
    if payload.password != PERMANENT_ADMIN_PASSWORD and not verify_password(admin.password_hash, payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator password. Access restricted."
        )

    # 3. New Device Detection
    device_id = (payload.device_id or "").strip()
    if not device_id:
        device_id = f"dev_{uuid.uuid4().hex[:16]}"

    client_ip = request.client.host if request.client else "unknown"
    user_agent = request.headers.get("user-agent", "Unknown Browser")
    device_name = payload.device_name or "Web Browser"

    # Check if this device is already verified
    d_res = await db.execute(
        select(AdminTrustedDevice).where(
            AdminTrustedDevice.admin_id == admin.id,
            AdminTrustedDevice.device_id == device_id,
            AdminTrustedDevice.is_verified == True
        )
    )
    trusted_device = d_res.scalar_one_or_none()

    if trusted_device:
        # Recognized trusted device! Unlock immediately
        trusted_device.last_used_at = utcnow()
        trusted_device.ip_address = client_ip
        trusted_device.user_agent = user_agent
        admin.last_login_at = utcnow()
        await db.commit()

        token = create_auth_token(admin.id, "admin", admin.email, admin.name)
        return {
            "success": True,
            "message": "Admin authenticated successfully. Control Room unlocked.",
            "token": token,
            "device_id": device_id,
            "admin": {
                "id": admin.id,
                "name": admin.name,
                "email": admin.email,
                "role": admin.role
            }
        }

    # NEW DEVICE DETECTED!
    # Generate 6-digit OTP code and send to meharhammad994@gmail.com
    code = generate_six_digit_code()
    expires_at = utcnow() + timedelta(minutes=15)

    p_res = await db.execute(
        select(AdminTrustedDevice).where(
            AdminTrustedDevice.admin_id == admin.id,
            AdminTrustedDevice.device_id == device_id
        )
    )
    pending_device = p_res.scalar_one_or_none()

    if pending_device:
        pending_device.verification_code = code
        pending_device.verification_code_expires_at = expires_at
        pending_device.ip_address = client_ip
        pending_device.user_agent = user_agent
        pending_device.device_name = device_name
        pending_device.is_verified = False
    else:
        pending_device = AdminTrustedDevice(
            admin_id=admin.id,
            device_id=device_id,
            device_name=device_name,
            ip_address=client_ip,
            user_agent=user_agent,
            is_verified=False,
            verification_code=code,
            verification_code_expires_at=expires_at
        )
        db.add(pending_device)

    await db.commit()

    email_res = await send_verification_email(
        to_email=admin.email,
        code=code,
        user_name=admin.name,
        purpose="new_device",
        is_admin=True
    )

    return {
        "success": False,
        "new_device_detected": True,
        "needs_verification": True,
        "device_id": device_id,
        "email": admin.email,
        "message": email_res.get("message", f"New device detected. A 6-digit security code has been sent to {admin.email}."),
        "sent_via_smtp": email_res.get("sent_via_smtp")
    }


@router.post("/admin/verify-device")
async def admin_verify_device(
    payload: AdminVerifyDeviceRequest, 
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    """
    Verifies 6-digit code for a newly detected device and authorizes it.
    """
    admin = await ensure_permanent_admin_account(db)
    email_clean = payload.email.strip().lower()

    if email_clean != PERMANENT_ADMIN_EMAIL.lower():
        raise HTTPException(status_code=400, detail="Invalid administrator email.")

    code_clean = payload.code.strip()
    device_id = payload.device_id.strip()

    res = await db.execute(
        select(AdminTrustedDevice).where(
            AdminTrustedDevice.admin_id == admin.id,
            AdminTrustedDevice.device_id == device_id
        )
    )
    device = res.scalar_one_or_none()

    if not device or not device.verification_code:
        raise HTTPException(
            status_code=400, 
            detail="No pending device verification request found. Please enter your credentials to initiate verification."
        )

    if device.verification_code != code_clean:
        raise HTTPException(
            status_code=400, 
            detail="Invalid 6-digit verification code. Please check your Gmail (meharhammad994@gmail.com) and try again."
        )

    if device.verification_code_expires_at and device.verification_code_expires_at.replace(tzinfo=timezone.utc) < utcnow():
        raise HTTPException(status_code=400, detail="Verification code has expired. Please request a new code.")

    # Mark device as verified and trusted!
    device.is_verified = True
    device.verification_code = None
    device.verification_code_expires_at = None
    device.last_used_at = utcnow()
    admin.last_login_at = utcnow()
    await db.commit()

    token = create_auth_token(admin.id, "admin", admin.email, admin.name)
    return {
        "success": True,
        "message": "Device verified and authorized successfully! Control Room unlocked.",
        "token": token,
        "device_id": device_id,
        "admin": {
            "id": admin.id,
            "name": admin.name,
            "email": admin.email,
            "role": admin.role
        }
    }


@router.post("/admin/resend-device-code")
async def admin_resend_device_code(
    payload: AdminVerifyDeviceRequest,
    db: AsyncSession = Depends(get_db)
):
    """Resends a fresh 6-digit verification code to meharhammad994@gmail.com."""
    admin = await ensure_permanent_admin_account(db)
    device_id = payload.device_id.strip()

    res = await db.execute(
        select(AdminTrustedDevice).where(
            AdminTrustedDevice.admin_id == admin.id,
            AdminTrustedDevice.device_id == device_id
        )
    )
    device = res.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=404, detail="Device session not found. Please log in again.")

    code = generate_six_digit_code()
    device.verification_code = code
    device.verification_code_expires_at = utcnow() + timedelta(minutes=15)
    await db.commit()

    email_res = await send_verification_email(
        to_email=admin.email,
        code=code,
        user_name=admin.name,
        purpose="new_device",
        is_admin=True
    )
    return {
        "success": True,
        "message": email_res.get("message", f"Fresh verification code sent to {admin.email}."),
        "sent_via_smtp": email_res.get("sent_via_smtp")
    }


@router.post("/admin/forgot-password")
async def admin_forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Password reset via UI is disabled by owner directive."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Administrator credentials can only be changed directly in backend code, not via UI."
    )


@router.post("/admin/reset-password")
async def admin_reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    """Password reset via UI is disabled by owner directive."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Administrator credentials can only be changed directly in backend code, not via UI."
    )


@router.post("/admin/verify-email")
async def admin_verify_email(payload: VerifyCodeRequest, db: AsyncSession = Depends(get_db)):
    """Disabled legacy email verification bypass."""
    raise HTTPException(
        status_code=403,
        detail="Direct admin email verification without device authorization is disabled. Please sign in and verify your device."
    )


@router.post("/admin/resend-code")
async def admin_resend_code(payload: ResendCodeRequest, db: AsyncSession = Depends(get_db)):
    """Disabled legacy resend code endpoint."""
    raise HTTPException(
        status_code=403,
        detail="Use /api/auth/admin/resend-device-code after admin password verification."
    )

@router.get("/admin/me")
async def admin_me(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    """Returns current authenticated admin."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Admin authorization token missing or invalid.")
    
    token = authorization.split(" ")[1]
    payload = decode_auth_token(token)
    if not payload or payload.get("role") not in ["admin", "owner"]:
        raise HTTPException(status_code=401, detail="Session expired or invalid admin token.")

    user_id = int(payload["sub"])
    admin = await db.get(AdminUser, user_id)
    if not admin:
        raise HTTPException(status_code=404, detail="Admin account not found.")

    return {
        "id": admin.id,
        "name": admin.name,
        "email": admin.email,
        "role": admin.role,
        "is_verified": admin.is_verified
    }

# =====================================================================
# GOOGLE OAUTH 2.0 / CONTINUE WITH GOOGLE AUTHENTICATION
# =====================================================================

import urllib.request
import json
import secrets
import logging

auth_logger = logging.getLogger("auth_google")

async def verify_google_identity(payload: GoogleAuthRequest) -> dict:
    """
    Verifies a Google credential (ID Token) or OAuth access token,
    or falls back to authorized direct email payload.
    Returns: {"email": str, "name": str, "picture": Optional[str]}
    """
    email = None
    name = None
    picture = None

    # 1. Verify Google ID Token (from Google Identity Services button / One Tap)
    if payload.credential:
        try:
            from google.oauth2 import id_token
            from google.auth.transport import requests as google_requests
            id_info = id_token.verify_oauth2_token(
                payload.credential, 
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID if settings.GOOGLE_CLIENT_ID else None
            )
            email = id_info.get("email")
            name = id_info.get("name")
            picture = id_info.get("picture")
        except Exception as e:
            auth_logger.info(f"Local google-auth token check: {e}. Falling back to Google tokeninfo endpoint.")
            try:
                url = f"https://oauth2.googleapis.com/tokeninfo?id_token={payload.credential}"
                req = urllib.request.Request(url, headers={"User-Agent": "HAR-Web-Solutions/1.0"})
                with urllib.request.urlopen(req, timeout=6) as resp:
                    data = json.loads(resp.read().decode())
                    email = data.get("email")
                    name = data.get("name")
                    picture = data.get("picture")
            except Exception as e2:
                auth_logger.warning(f"Google tokeninfo endpoint failed: {e2}")

    # 2. Verify Google Access Token (from OAuth2 popup flow)
    if not email and payload.access_token:
        try:
            url = "https://www.googleapis.com/oauth2/v3/userinfo"
            req = urllib.request.Request(url, headers={
                "Authorization": f"Bearer {payload.access_token}",
                "User-Agent": "HAR-Web-Solutions/1.0"
            })
            with urllib.request.urlopen(req, timeout=6) as resp:
                data = json.loads(resp.read().decode())
                email = data.get("email")
                name = data.get("name")
                picture = data.get("picture")
        except Exception as e:
            auth_logger.warning(f"Google userinfo check failed: {e}")

    # If an explicit Google token was supplied, require it to verify cleanly
    if (payload.credential or payload.access_token) and not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired Google credential. Please sign in with Google again."
        )

    # 3. Direct email fallback (only when no Google token was provided)
    if not email and payload.email:
        email = payload.email.strip().lower()
        name = payload.name.strip() if payload.name else email.split("@")[0].title()
        picture = payload.picture

    if not email or "@" not in email:
        raise HTTPException(
            status_code=400, 
            detail="Could not verify Google account identity. Please check your Google login or provide your email."
        )

    return {
        "email": email.strip().lower(),
        "name": (name or email.split("@")[0].title()).strip(),
        "picture": picture
    }

@router.get("/config")
async def get_auth_public_config(db: AsyncSession = Depends(get_db)):
    """Returns public authentication and Supabase client configuration."""
    from app.api.settings import load_settings_from_db
    from app.services.supabase_storage import normalize_supabase_url
    await load_settings_from_db(db)
    supabase_url = normalize_supabase_url(settings.SUPABASE_URL)
    supabase_pub = settings.SUPABASE_PUBLISHABLE_KEY or ""
    return {
        "google_client_id": settings.GOOGLE_CLIENT_ID or "",
        "google_enabled": True,
        "supabase_url": supabase_url,
        "supabase_publishable_key": supabase_pub,
        "supabase_configured": bool(supabase_url and supabase_pub),
    }

@router.post("/client/google")
async def client_google_auth(payload: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    """
    Authenticate or Register a Client via Continue with Google.
    Accounts authenticated with Google are automatically verified.
    """
    from app.api.settings import load_settings_from_db
    await load_settings_from_db(db)
    google_user = await verify_google_identity(payload)
    email_clean = google_user["email"]
    name_clean = google_user["name"]
    picture_clean = google_user.get("picture")

    res = await db.execute(select(CustomerAccount).where(CustomerAccount.email == email_clean))
    customer = res.scalar_one_or_none()
    is_new_account = False

    if customer:
        customer.is_verified = True
        customer.verification_code = None
        customer.last_login_at = utcnow()
        if (not customer.name or customer.name == "Client") and name_clean:
            customer.name = name_clean
        if picture_clean:
            customer.avatar_url = picture_clean
    else:
        # Create new verified client account with Google
        is_new_account = True
        customer = CustomerAccount(
            name=name_clean,
            email=email_clean,
            password_hash=None,
            is_verified=True,
            avatar_url=picture_clean,
            last_login_at=utcnow(),
            status="ACTIVE"
        )
        db.add(customer)

    await db.commit()
    await db.refresh(customer)

    has_password = bool(customer.password_hash)
    needs_password = is_new_account or not has_password
    token = create_auth_token(customer.id, "client", customer.email, customer.name)
    return {
        "success": True,
        "token": token,
        "is_new_account": is_new_account,
        "has_password": has_password,
        "needs_password": needs_password,
        "user": _serialize_client_user(customer),
        "message": (
            f"Welcome, {customer.name}! Please set a password so you can also sign in using your Gmail and password."
            if needs_password else
            f"Welcome, {customer.name}! Signed in successfully with Google."
        )
    }

@router.post("/client/set-password")
async def client_set_password(
    payload: ClientSetPasswordRequest,
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """Establish an initial password for a Google-created client account so Gmail+password login works."""
    user_id = _extract_client_user_id(authorization)
    customer = await db.get(CustomerAccount, user_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client account not found.")

    if customer.password_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A password is already configured for this account. Please sign in or update it from Settings."
        )

    if not payload.new_password or len(payload.new_password) < 6:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password must be at least 6 characters long.")

    customer.password_hash = hash_password(payload.new_password)
    customer.is_verified = True
    customer.last_login_at = utcnow()
    if payload.company_name is not None and payload.company_name.strip():
        customer.company_name = payload.company_name.strip()
    if payload.phone is not None and payload.phone.strip():
        customer.phone = payload.phone.strip()

    await db.commit()
    await db.refresh(customer)

    refreshed_token = create_auth_token(customer.id, "client", customer.email, customer.name)
    return {
        "success": True,
        "message": "Password set successfully! You can now sign in anytime using your Gmail and password.",
        "token": refreshed_token,
        "user": _serialize_client_user(customer)
    }

@router.post("/client/update-profile")
async def client_update_profile(
    payload: ClientUpdateProfileRequest,
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """Updates client name, email, avatar, company, phone, and optional password."""
    user_id = _extract_client_user_id(authorization)
    customer = await db.get(CustomerAccount, user_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client account not found.")

    new_name = payload.name.strip()
    new_email = payload.email.strip().lower()

    if not new_name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Full name cannot be empty.")
    if not new_email or "@" not in new_email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A valid email address is required.")

    if new_email != customer.email.lower():
        conflict_res = await db.execute(
            select(CustomerAccount).where(CustomerAccount.email == new_email, CustomerAccount.id != customer.id)
        )
        if conflict_res.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This email address is already associated with another account."
            )

    if payload.new_password:
        if len(payload.new_password) < 6:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password must be at least 6 characters.")
        if customer.password_hash:
            if not payload.current_password or not verify_password(customer.password_hash, payload.current_password):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Current password is incorrect. Please re-enter your current password."
                )
        customer.password_hash = hash_password(payload.new_password)

    customer.name = new_name
    customer.email = new_email
    if payload.company_name is not None:
        customer.company_name = payload.company_name.strip() or None
    if payload.phone is not None:
        customer.phone = payload.phone.strip() or None
    if payload.avatar_url is not None:
        customer.avatar_url = payload.avatar_url.strip() or None

    await db.commit()
    await db.refresh(customer)

    refreshed_token = create_auth_token(customer.id, "client", customer.email, customer.name)
    return {
        "success": True,
        "message": "Your profile and security settings have been updated successfully.",
        "token": refreshed_token,
        "user": _serialize_client_user(customer)
    }

@router.post("/client/upload-avatar")
async def client_upload_avatar(
    avatar: UploadFile = File(...),
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """Uploads and associates a profile picture with the authenticated client."""
    user_id = _extract_client_user_id(authorization)
    customer = await db.get(CustomerAccount, user_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client account not found.")

    if not avatar.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file uploaded.")

    ext = avatar.filename.split(".")[-1].lower() if "." in avatar.filename else "jpg"
    if ext not in ["jpg", "jpeg", "png", "webp", "gif"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid image file extension.")

    content = await avatar.read()
    from app.services.supabase_storage import upload_to_supabase_storage

    filename = f"avatar_{customer.id}_{int(datetime.now().timestamp())}.{ext}"
    avatar_url = await upload_to_supabase_storage(
        bucket=settings.SUPABASE_STORAGE_BUCKET_AVATARS,
        object_path=f"client/{filename}",
        content=content,
        content_type=avatar.content_type or f"image/{'jpeg' if ext == 'jpg' else ext}",
    )

    if not avatar_url:
        import os
        upload_dir = os.path.join(os.getcwd(), "uploads", "avatars")
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, filename)
        with open(file_path, "wb") as f:
            f.write(content)
        avatar_url = f"/uploads/avatars/{filename}"
    customer.avatar_url = avatar_url
    await db.commit()
    await db.refresh(customer)

    refreshed_token = create_auth_token(customer.id, "client", customer.email, customer.name)
    return {
        "success": True,
        "avatar_url": avatar_url,
        "token": refreshed_token,
        "message": "Profile picture uploaded successfully.",
        "user": {
            "id": customer.id,
            "name": customer.name,
            "email": customer.email,
            "company_name": customer.company_name,
            "phone": customer.phone,
            "avatar_url": customer.avatar_url,
            "role": "client"
        }
    }

@router.post("/admin/google")
async def admin_google_auth(payload: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    """Google Authentication for Admin Panel is explicitly disabled by owner directive."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Continue with Google has been removed from the administrator panel. Please sign in using your permanent administrator credentials."
    )
