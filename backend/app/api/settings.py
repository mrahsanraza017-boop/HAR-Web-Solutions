from fastapi import APIRouter, Depends
from pathlib import Path
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import SystemConfig
from app.config import settings
from app.schemas import SettingsUpdate
from app.services.research_agent import research_agent
from app.services.groq_service import (
    test_groq_connection, 
    fetch_groq_available_models, 
    normalize_groq_model,
    resolve_active_ai_key
)

router = APIRouter(prefix="/settings", tags=["Settings"])

def mask_key(k: Optional[str]) -> str:
    if not k:
        return ""
    if len(k) <= 8:
        return "********"
    return k[:4] + "*" * (len(k) - 8) + k[-4:]

def persist_settings_to_env():
    """
    Persists currently configured settings into .env files 
    so they survive across server restarts and terminal reloads.
    """
    lines = [
        "# Auto-persisted environment configuration for HAR Web Solutions",
        "PORT=8000",
        f"DATABASE_URL={settings.DATABASE_URL}",
        f"GOOGLE_MAPS_API_KEY={settings.GOOGLE_MAPS_API_KEY or ''}",
        f"GEMINI_API_KEY={settings.GEMINI_API_KEY or ''}",
        f"GROQ_API_KEY={settings.GROQ_API_KEY or ''}",
        f"WHATSAPP_AI_AGENT_API_KEY={settings.WHATSAPP_AI_AGENT_API_KEY or ''}",
        f"GROQ_MODEL={settings.GROQ_MODEL}",
        f"WHATSAPP_CHATBOT_ENABLED={'true' if settings.WHATSAPP_CHATBOT_ENABLED else 'false'}",
        f"DEFAULT_DELAY_SECONDS={settings.DEFAULT_DELAY_SECONDS}",
        f"VERIFICATION_STRICTNESS={settings.VERIFICATION_STRICTNESS}",
        f"DEFAULT_MIN_SCORE={settings.DEFAULT_MIN_SCORE}",
        f"INCLUDE_SOCIAL_ONLY={'true' if settings.INCLUDE_SOCIAL_ONLY else 'false'}",
        f"WHATSAPP_AUTO_OUTREACH={'true' if settings.WHATSAPP_AUTO_OUTREACH else 'false'}",
        f"WHATSAPP_PROVIDER={settings.WHATSAPP_PROVIDER}",
        f"WHATSAPP_PHONE_NUMBER_ID={settings.WHATSAPP_PHONE_NUMBER_ID or ''}",
        f"WHATSAPP_ACCESS_TOKEN={settings.WHATSAPP_ACCESS_TOKEN or ''}",
        f"WHATSAPP_VERIFY_TOKEN={settings.WHATSAPP_VERIFY_TOKEN or 'har_whatsapp_verify_token_2026'}",
        f"WHATSAPP_TWILIO_SID={settings.WHATSAPP_TWILIO_SID or ''}",
        f"WHATSAPP_TWILIO_TOKEN={settings.WHATSAPP_TWILIO_TOKEN or ''}",
        f"WHATSAPP_TWILIO_FROM={settings.WHATSAPP_TWILIO_FROM or ''}",
        f"WHATSAPP_GATEWAY_URL={settings.WHATSAPP_GATEWAY_URL or ''}",
        f"WHATSAPP_GATEWAY_KEY={settings.WHATSAPP_GATEWAY_KEY or ''}",
        f"WHATSAPP_DELAY_SECONDS={settings.WHATSAPP_DELAY_SECONDS}",
        f"WHATSAPP_CUSTOM_TEMPLATE={settings.WHATSAPP_CUSTOM_TEMPLATE or ''}",
        f"WHATSAPP_CHATBOT_PERSONA={settings.WHATSAPP_CHATBOT_PERSONA or ''}",
        f"BUSINESS_NAME={settings.BUSINESS_NAME}",
        f"BUSINESS_OWNER={settings.BUSINESS_OWNER}",
        f"OWNER_TITLES={settings.OWNER_TITLES}",
        f"OWNER_AVAILABILITY={settings.OWNER_AVAILABILITY}",
        f"GOOGLE_MEET_DEFAULT_LINK={settings.GOOGLE_MEET_DEFAULT_LINK}",
        f"AUTH_SECRET_KEY={settings.AUTH_SECRET_KEY}",
        f"SMTP_HOST={settings.SMTP_HOST or ''}",
        f"SMTP_PORT={settings.SMTP_PORT}",
        f"SMTP_USER={settings.SMTP_USER or ''}",
        f"SMTP_PASSWORD={settings.SMTP_PASSWORD or ''}",
        f"SMTP_FROM={settings.SMTP_FROM or ''}",
        f"SMTP_TLS={'true' if settings.SMTP_TLS else 'false'}",
    ]
    content = "\n".join(lines) + "\n"
    # Write to root .env and backend/.env
    for target in [Path(".env"), Path("backend/.env")]:
        try:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        except Exception:
            pass

@router.get("")
async def get_current_settings():
    active_ai_key = settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY
    _, provider = resolve_active_ai_key(active_ai_key)

    return {
        "google_maps_api_key_configured": bool(settings.GOOGLE_MAPS_API_KEY),
        "google_maps_api_key_masked": mask_key(settings.GOOGLE_MAPS_API_KEY),
        "gemini_api_key_configured": bool(settings.GEMINI_API_KEY),
        "gemini_api_key_masked": mask_key(settings.GEMINI_API_KEY),
        "verification_strictness": settings.VERIFICATION_STRICTNESS,
        "default_delay_seconds": settings.DEFAULT_DELAY_SECONDS,
        "default_min_score": settings.DEFAULT_MIN_SCORE,
        "include_social_only": settings.INCLUDE_SOCIAL_ONLY,
        "whatsapp_auto_outreach": settings.WHATSAPP_AUTO_OUTREACH,
        "whatsapp_provider": settings.WHATSAPP_PROVIDER,
        "whatsapp_phone_number_id_configured": bool(settings.WHATSAPP_PHONE_NUMBER_ID),
        "whatsapp_phone_number_id_masked": mask_key(settings.WHATSAPP_PHONE_NUMBER_ID),
        "whatsapp_access_token_configured": bool(settings.WHATSAPP_ACCESS_TOKEN),
        "whatsapp_access_token_masked": mask_key(settings.WHATSAPP_ACCESS_TOKEN),
        "whatsapp_verify_token": settings.WHATSAPP_VERIFY_TOKEN,
        "whatsapp_webhook_path": "/webhooks/whatsapp",
        "whatsapp_twilio_sid_configured": bool(settings.WHATSAPP_TWILIO_SID),
        "whatsapp_twilio_sid_masked": mask_key(settings.WHATSAPP_TWILIO_SID),
        "whatsapp_delay_seconds": settings.WHATSAPP_DELAY_SECONDS,
        "whatsapp_custom_template": settings.WHATSAPP_CUSTOM_TEMPLATE,
        "groq_api_key_configured": bool(active_ai_key),
        "groq_api_key_masked": mask_key(settings.GROQ_API_KEY or active_ai_key),
        "groq_model": settings.GROQ_MODEL,
        "whatsapp_chatbot_enabled": settings.WHATSAPP_CHATBOT_ENABLED,
        "whatsapp_chatbot_persona": settings.WHATSAPP_CHATBOT_PERSONA,
        "whatsapp_ai_agent_api_key_configured": bool(active_ai_key),
        "whatsapp_ai_agent_api_key_masked": mask_key(settings.WHATSAPP_AI_AGENT_API_KEY or active_ai_key),
        "ai_chatbot_connected": bool(active_ai_key),
        "active_ai_provider": provider,
        "business_name": settings.BUSINESS_NAME,
        "business_owner": settings.BUSINESS_OWNER,
        "owner_titles": settings.OWNER_TITLES,
        "owner_availability": settings.OWNER_AVAILABILITY,
        "google_meet_default_link": settings.GOOGLE_MEET_DEFAULT_LINK,
        "smtp_host": settings.SMTP_HOST or "",
        "smtp_port": settings.SMTP_PORT,
        "smtp_user": settings.SMTP_USER or "",
        "smtp_password_configured": bool(settings.SMTP_PASSWORD),
        "smtp_password_masked": mask_key(settings.SMTP_PASSWORD),
        "smtp_from": settings.SMTP_FROM or "",
        "smtp_tls": settings.SMTP_TLS,
        "smtp_configured": bool(settings.SMTP_HOST and settings.SMTP_USER),
        "auth_secret_key_configured": bool(settings.AUTH_SECRET_KEY),
        "auth_secret_key_masked": mask_key(settings.AUTH_SECRET_KEY)
    }

async def _upsert_db_config(db: AsyncSession, key: str, val: Optional[str]):
    if val is None:
        return
    try:
        res = await db.execute(select(SystemConfig).where(SystemConfig.config_key == key))
        cfg = res.scalar_one_or_none()
        if cfg:
            cfg.config_value = str(val)
        else:
            cfg = SystemConfig(config_key=key, config_value=str(val))
            db.add(cfg)
        await db.commit()
    except Exception as e:
        print(f"[SETTINGS_DB] Error persisting config key '{key}': {e}")

@router.post("")
async def update_settings(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    if payload.google_maps_api_key is not None:
        settings.GOOGLE_MAPS_API_KEY = payload.google_maps_api_key or None
        research_agent.discovery_engine.api_key = settings.GOOGLE_MAPS_API_KEY
    if payload.gemini_api_key is not None:
        settings.GEMINI_API_KEY = payload.gemini_api_key or None
    if payload.verification_strictness is not None:
        settings.VERIFICATION_STRICTNESS = payload.verification_strictness
    if payload.min_score is not None:
        settings.DEFAULT_MIN_SCORE = payload.min_score
    if payload.default_delay_seconds is not None:
        settings.DEFAULT_DELAY_SECONDS = max(0.2, payload.default_delay_seconds)
    if payload.whatsapp_auto_outreach is not None:
        settings.WHATSAPP_AUTO_OUTREACH = payload.whatsapp_auto_outreach
    if payload.whatsapp_provider is not None:
        settings.WHATSAPP_PROVIDER = payload.whatsapp_provider
    if payload.whatsapp_phone_number_id is not None:
        settings.WHATSAPP_PHONE_NUMBER_ID = payload.whatsapp_phone_number_id or None
    if payload.whatsapp_access_token is not None:
        settings.WHATSAPP_ACCESS_TOKEN = payload.whatsapp_access_token or None
    if payload.whatsapp_verify_token is not None:
        settings.WHATSAPP_VERIFY_TOKEN = payload.whatsapp_verify_token.strip() or "har_whatsapp_verify_token_2026"
    if payload.whatsapp_twilio_sid is not None:
        settings.WHATSAPP_TWILIO_SID = payload.whatsapp_twilio_sid or None
    if payload.whatsapp_twilio_token is not None:
        settings.WHATSAPP_TWILIO_TOKEN = payload.whatsapp_twilio_token or None
    if payload.whatsapp_twilio_from is not None:
        settings.WHATSAPP_TWILIO_FROM = payload.whatsapp_twilio_from or None
    if payload.whatsapp_gateway_url is not None:
        settings.WHATSAPP_GATEWAY_URL = payload.whatsapp_gateway_url or None
    if payload.whatsapp_gateway_key is not None:
        settings.WHATSAPP_GATEWAY_KEY = payload.whatsapp_gateway_key or None
    if payload.whatsapp_delay_seconds is not None:
        settings.WHATSAPP_DELAY_SECONDS = max(1.0, payload.whatsapp_delay_seconds)
    if payload.whatsapp_custom_template is not None:
        settings.WHATSAPP_CUSTOM_TEMPLATE = payload.whatsapp_custom_template or None

    # Handle AI Keys with automatic bidirectional synchronization:
    # Setting WhatsApp AI Agent Key automatically powers the Groq/Website AI Chatbot and vice-versa
    if payload.whatsapp_ai_agent_api_key is not None:
        val = payload.whatsapp_ai_agent_api_key.strip() if payload.whatsapp_ai_agent_api_key else None
        settings.WHATSAPP_AI_AGENT_API_KEY = val
        if val and payload.groq_api_key is None:
            settings.GROQ_API_KEY = val

    if payload.groq_api_key is not None:
        val = payload.groq_api_key.strip() if payload.groq_api_key else None
        settings.GROQ_API_KEY = val
        if val and payload.whatsapp_ai_agent_api_key is None:
            settings.WHATSAPP_AI_AGENT_API_KEY = val

    if payload.groq_model is not None:
        model_str = payload.groq_model.strip()
        if model_str in ["llama-3.1-8b-instant", "llama-3-8b-instant", "llama3.1-8b-instant"]:
            model_str = "llama-3.3-70b-versatile"
        settings.GROQ_MODEL = model_str
    if payload.whatsapp_chatbot_enabled is not None:
        settings.WHATSAPP_CHATBOT_ENABLED = payload.whatsapp_chatbot_enabled
    if payload.whatsapp_chatbot_persona is not None:
        settings.WHATSAPP_CHATBOT_PERSONA = payload.whatsapp_chatbot_persona or None
    if payload.owner_availability is not None:
        settings.OWNER_AVAILABILITY = payload.owner_availability
    if payload.business_name is not None:
        settings.BUSINESS_NAME = payload.business_name
    if payload.business_owner is not None:
        settings.BUSINESS_OWNER = payload.business_owner
    if payload.owner_titles is not None:
        settings.OWNER_TITLES = payload.owner_titles
    if payload.google_meet_default_link is not None:
        settings.GOOGLE_MEET_DEFAULT_LINK = payload.google_meet_default_link
    if payload.smtp_host is not None:
        settings.SMTP_HOST = payload.smtp_host.strip() or None
    if payload.smtp_port is not None:
        settings.SMTP_PORT = payload.smtp_port
    if payload.smtp_user is not None:
        settings.SMTP_USER = payload.smtp_user.strip() or None
    if payload.smtp_password is not None:
        settings.SMTP_PASSWORD = payload.smtp_password.strip() or None
    if payload.smtp_from is not None:
        settings.SMTP_FROM = payload.smtp_from.strip() or None
    if payload.smtp_tls is not None:
        settings.SMTP_TLS = payload.smtp_tls
    if payload.auth_secret_key is not None and payload.auth_secret_key.strip():
        settings.AUTH_SECRET_KEY = payload.auth_secret_key.strip()

    # Persist updated settings to local SQLite database table system_configs
    config_mappings = {
        "google_maps_api_key": settings.GOOGLE_MAPS_API_KEY,
        "gemini_api_key": settings.GEMINI_API_KEY,
        "groq_api_key": settings.GROQ_API_KEY,
        "whatsapp_ai_agent_api_key": settings.WHATSAPP_AI_AGENT_API_KEY,
        "groq_model": settings.GROQ_MODEL,
        "whatsapp_chatbot_enabled": str(settings.WHATSAPP_CHATBOT_ENABLED),
        "whatsapp_auto_outreach": str(settings.WHATSAPP_AUTO_OUTREACH),
        "whatsapp_provider": settings.WHATSAPP_PROVIDER,
        "whatsapp_phone_number_id": settings.WHATSAPP_PHONE_NUMBER_ID,
        "whatsapp_access_token": settings.WHATSAPP_ACCESS_TOKEN,
        "whatsapp_verify_token": settings.WHATSAPP_VERIFY_TOKEN,
        "whatsapp_twilio_sid": settings.WHATSAPP_TWILIO_SID,
        "whatsapp_twilio_token": settings.WHATSAPP_TWILIO_TOKEN,
        "whatsapp_twilio_from": settings.WHATSAPP_TWILIO_FROM,
        "whatsapp_gateway_url": settings.WHATSAPP_GATEWAY_URL,
        "whatsapp_gateway_key": settings.WHATSAPP_GATEWAY_KEY,
        "whatsapp_delay_seconds": str(settings.WHATSAPP_DELAY_SECONDS),
        "whatsapp_custom_template": settings.WHATSAPP_CUSTOM_TEMPLATE,
        "whatsapp_chatbot_persona": settings.WHATSAPP_CHATBOT_PERSONA,
        "business_name": settings.BUSINESS_NAME,
        "business_owner": settings.BUSINESS_OWNER,
        "owner_titles": settings.OWNER_TITLES,
        "owner_availability": settings.OWNER_AVAILABILITY,
        "google_meet_default_link": settings.GOOGLE_MEET_DEFAULT_LINK,
        "auth_secret_key": settings.AUTH_SECRET_KEY,
        "smtp_host": settings.SMTP_HOST,
        "smtp_port": str(settings.SMTP_PORT),
        "smtp_user": settings.SMTP_USER,
        "smtp_password": settings.SMTP_PASSWORD,
        "smtp_from": settings.SMTP_FROM,
        "smtp_tls": str(settings.SMTP_TLS)
    }
    for k, v in config_mappings.items():
        if v is not None:
            await _upsert_db_config(db, k, str(v))

    # Persist updated settings to .env file
    persist_settings_to_env()

    return {
        "status": "updated",
        "message": "Settings updated and saved permanently to database and .env",
        "ai_chatbot_connected": bool(settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY)
    }

@router.post("/test-groq")
async def test_groq_endpoint(payload: SettingsUpdate):
    """Test Groq API connection and measure latency"""
    test_key = payload.groq_api_key or payload.whatsapp_ai_agent_api_key or settings.GROQ_API_KEY or settings.WHATSAPP_AI_AGENT_API_KEY
    target_model = normalize_groq_model(payload.groq_model or settings.GROQ_MODEL)
    success, message = await test_groq_connection(api_key=test_key, model=target_model)
    return {
        "success": success,
        "message": message,
        "model": target_model,
        "chatbot_connected": success
    }

@router.post("/test-whatsapp-agent")
async def test_whatsapp_agent_endpoint(payload: SettingsUpdate):
    """
    Test WhatsApp AI Agent & Website Chatbot connection.
    Verifies that the provided API key successfully communicates with the AI backend,
    enabling both WhatsApp agent functionality and the live website customer AI chatbot.
    """
    raw_key = payload.whatsapp_ai_agent_api_key or payload.groq_api_key or settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY
    test_key = raw_key.strip().strip("'\"").strip() if raw_key else None
    
    # Debug log key details (first 4, last 4, length) safely without leaking full secret
    if test_key:
        masked = mask_key(test_key)
        print(f"[TEST_WA_AGENT] Testing key: masked={masked}, len={len(test_key)}")
    else:
        print("[TEST_WA_AGENT] No key provided to test!")

    target_model = normalize_groq_model(payload.groq_model or settings.GROQ_MODEL)
    success, message = await test_groq_connection(api_key=test_key, model=target_model)
    return {
        "success": success,
        "message": message,
        "chatbot_connected": success,
        "model": target_model
    }

@router.post("/groq-models")
async def get_groq_models_endpoint(payload: SettingsUpdate):
    """Fetch all active models available on the user's Groq key"""
    test_key = payload.groq_api_key or payload.whatsapp_ai_agent_api_key or settings.GROQ_API_KEY or settings.WHATSAPP_AI_AGENT_API_KEY
    success, models, msg = await fetch_groq_available_models(api_key=test_key)
    return {
        "success": success,
        "models": models,
        "message": msg
    }

@router.post("/test-smtp")
async def test_smtp_endpoint(payload: SettingsUpdate):
    """Test SMTP mail server by attempting to send a test verification email"""
    from app.services.email_service import send_verification_email
    target_email = payload.smtp_user or settings.SMTP_USER or "admin@harwebsolutions.com"
    res = await send_verification_email(
        to_email=target_email,
        code="888999",
        user_name=settings.BUSINESS_OWNER,
        purpose="register",
        is_admin=True
    )
    return res

