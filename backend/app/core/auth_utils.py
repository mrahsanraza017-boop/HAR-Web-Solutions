import os
import hmac
import hashlib
import json
import base64
import time
import secrets
from typing import Optional, Dict, Any
from app.config import settings

def hash_password(password: str) -> str:
    """
    PBKDF2-HMAC-SHA256 password hashing with 100,000 iterations and 16-byte random salt.
    Zero external dependencies, FIPS compliant and cross-platform safe.
    """
    if not password:
        raise ValueError("Password cannot be empty")
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100000
    )
    return f"{salt}${key.hex()}"

def verify_password(stored_password_hash: Optional[str], provided_password: str) -> bool:
    """
    Verifies a provided plaintext password against a stored PBKDF2 hash using constant-time comparison.
    """
    if not stored_password_hash or '$' not in stored_password_hash or not provided_password:
        return False
    try:
        salt, key_hex = stored_password_hash.split('$', 1)
        computed_key = hashlib.pbkdf2_hmac(
            'sha256',
            provided_password.encode('utf-8'),
            salt.encode('utf-8'),
            100000
        )
        return secrets.compare_digest(computed_key.hex(), key_hex)
    except Exception:
        return False

def generate_six_digit_code() -> str:
    """Generates a secure 6-digit numeric verification code (e.g. '749102')."""
    return f"{secrets.randbelow(900000) + 100000}"

def _b64_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode('utf-8').rstrip('=')

def _b64_decode(s: str) -> bytes:
    padding = '=' * (4 - (len(s) % 4)) if len(s) % 4 != 0 else ''
    return base64.urlsafe_b64decode(s + padding)

def create_auth_token(user_id: int, role: str, email: str, name: str, expires_in_hours: int = 168) -> str:
    """
    Creates a tamper-proof cryptographically signed JWT-like authentication token 
    using HMAC-SHA256 with the app's secret key.
    """
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": str(user_id),
        "role": role, # 'client' | 'admin' | 'owner'
        "email": email.lower().strip(),
        "name": name,
        "iat": int(time.time()),
        "exp": int(time.time()) + (expires_in_hours * 3600)
    }

    h_bytes = json.dumps(header, separators=(',', ':')).encode('utf-8')
    p_bytes = json.dumps(payload, separators=(',', ':')).encode('utf-8')

    signing_input = f"{_b64_encode(h_bytes)}.{_b64_encode(p_bytes)}".encode('utf-8')
    signature = hmac.new(settings.AUTH_SECRET_KEY.encode('utf-8'), signing_input, hashlib.sha256).digest()

    return f"{signing_input.decode('utf-8')}.{_b64_encode(signature)}"

def decode_auth_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Validates signature and expiration of an authentication token.
    Returns the payload dictionary if valid, or None if expired/tampered.
    """
    if not token or '.' not in token:
        return None
    try:
        parts = token.strip().split('.')
        if len(parts) != 3:
            return None
        
        signing_input = f"{parts[0]}.{parts[1]}".encode('utf-8')
        expected_sig = hmac.new(settings.AUTH_SECRET_KEY.encode('utf-8'), signing_input, hashlib.sha256).digest()
        actual_sig = _b64_decode(parts[2])

        if not secrets.compare_digest(expected_sig, actual_sig):
            return None

        payload_bytes = _b64_decode(parts[1])
        payload = json.loads(payload_bytes.decode('utf-8'))

        # Check expiration
        if payload.get("exp") and time.time() > payload["exp"]:
            return None

        return payload
    except Exception:
        return None
