from fastapi import APIRouter, Depends, HTTPException
from pathlib import Path
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import SystemConfig
from app.config import settings, normalize_database_url
from app.schemas import SettingsUpdate
from app.services.supabase_storage import normalize_supabase_url, test_supabase_connection
from app.services.research_agent import research_agent
from app.services.groq_service import (
    test_groq_connection,
    fetch_groq_available_models,
    normalize_groq_model,
    resolve_active_ai_key
)

router = APIRouter(prefix="/settings", tags=["Settings"])

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BACKEND_DIR.parent

SECRET_CONFIG_KEYS = {
    "google_maps_api_key",
    "gemini_api_key",
    "groq_api_key",
    "whatsapp_ai_agent_api_key",
    "whatsapp_phone_number_id",
    "whatsapp_access_token",
    "whatsapp_twilio_sid",
    "whatsapp_twilio_token",
    "whatsapp_gateway_key",
    "smtp_password",
    "auth_secret_key",
    "supabase_secret_key",
    "database_url",
}


def mask_key(k: Optional[str]) -> str:
    if not k:
        return ""
    if len(k) <= 8:
        return "********"
    return k[:4] + "*" * (len(k) - 8) + k[-4:]


def _parse_bool(val: str) -> bool:
    return str(val).strip().lower() in ("true", "1", "yes", "on")


def _build_settings_response() -> dict:
    active_ai_key = settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY
    _, provider = resolve_active_ai_key(active_ai_key)

    return {
        "google_maps_api_key_configured": bool(settings.GOOGLE_MAPS_API_KEY),
        "google_maps_api_key_masked": mask_key(settings.GOOGLE_MAPS_API_KEY),
        "gemini_api_key_configured": bool(settings.GEMINI_API_KEY),
        "gemini_api_key_masked": mask_key(settings.GEMINI_API_KEY),
        "google_client_id": settings.GOOGLE_CLIENT_ID or "",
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
        "whatsapp_twilio_token_configured": bool(settings.WHATSAPP_TWILIO_TOKEN),
        "whatsapp_twilio_token_masked": mask_key(settings.WHATSAPP_TWILIO_TOKEN),
        "whatsapp_twilio_from": settings.WHATSAPP_TWILIO_FROM or "",
        "whatsapp_gateway_url": settings.WHATSAPP_GATEWAY_URL or "",
        "whatsapp_gateway_key_configured": bool(settings.WHATSAPP_GATEWAY_KEY),
        "whatsapp_gateway_key_masked": mask_key(settings.WHATSAPP_GATEWAY_KEY),
        "whatsapp_delay_seconds": settings.WHATSAPP_DELAY_SECONDS,
        "whatsapp_custom_template": settings.WHATSAPP_CUSTOM_TEMPLATE or "",
        "groq_api_key_configured": bool(active_ai_key),
        "groq_api_key_masked": mask_key(settings.GROQ_API_KEY or active_ai_key),
        "groq_model": settings.GROQ_MODEL,
        "whatsapp_chatbot_enabled": settings.WHATSAPP_CHATBOT_ENABLED,
        "whatsapp_chatbot_persona": settings.WHATSAPP_CHATBOT_PERSONA or "",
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
        "auth_secret_key_masked": mask_key(settings.AUTH_SECRET_KEY),
        "supabase_url": normalize_supabase_url(settings.SUPABASE_URL),
        "supabase_publishable_key": settings.SUPABASE_PUBLISHABLE_KEY or "",
        "supabase_secret_key_configured": bool(settings.SUPABASE_SECRET_KEY),
        "supabase_secret_key_masked": mask_key(settings.SUPABASE_SECRET_KEY),
        "supabase_configured": bool(settings.SUPABASE_URL and settings.SUPABASE_PUBLISHABLE_KEY),
        "database_url_configured": bool(settings.DATABASE_URL and settings.DATABASE_URL.startswith("postgresql")),
        "database_url_masked": mask_key(settings.DATABASE_URL) if (settings.DATABASE_URL or "").startswith("postgresql") else "sqlite (local)",
        "database_backend": "postgresql" if (settings.DATABASE_URL or "").startswith("postgresql") else "sqlite",
    }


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
        f"GOOGLE_CLIENT_ID={settings.GOOGLE_CLIENT_ID or ''}",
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
        f"SUPABASE_URL={normalize_supabase_url(settings.SUPABASE_URL)}",
        f"SUPABASE_PUBLISHABLE_KEY={settings.SUPABASE_PUBLISHABLE_KEY or ''}",
        f"SUPABASE_SECRET_KEY={settings.SUPABASE_SECRET_KEY or ''}",
        f"SUPABASE_STORAGE_BUCKET_AVATARS={settings.SUPABASE_STORAGE_BUCKET_AVATARS}",
        f"SUPABASE_STORAGE_BUCKET_PROJECTS={settings.SUPABASE_STORAGE_BUCKET_PROJECTS}",
    ]
    content = "\n".join(lines) + "\n"
    for target in [PROJECT_ROOT / ".env", BACKEND_DIR / ".env"]:
        try:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        except Exception:
            pass


async def load_settings_from_db(db: AsyncSession):
    """Hydrates in-memory settings from persisted system_configs rows so keys survive restarts and multi-worker setups."""
    try:
        res = await db.execute(select(SystemConfig))
        rows = res.scalars().all()
    except Exception as e:
        print(f"[SETTINGS_DB] Could not load system_configs: {e}")
        return

    cfg_map = {r.config_key: r.config_value for r in rows if r.config_key}
    if not cfg_map:
        return

    str_attr_map = {
        "google_maps_api_key": "GOOGLE_MAPS_API_KEY",
        "gemini_api_key": "GEMINI_API_KEY",
        "google_client_id": "GOOGLE_CLIENT_ID",
        "groq_api_key": "GROQ_API_KEY",
        "whatsapp_ai_agent_api_key": "WHATSAPP_AI_AGENT_API_KEY",
        "groq_model": "GROQ_MODEL",
        "verification_strictness": "VERIFICATION_STRICTNESS",
        "whatsapp_provider": "WHATSAPP_PROVIDER",
        "whatsapp_phone_number_id": "WHATSAPP_PHONE_NUMBER_ID",
        "whatsapp_access_token": "WHATSAPP_ACCESS_TOKEN",
        "whatsapp_verify_token": "WHATSAPP_VERIFY_TOKEN",
        "whatsapp_twilio_sid": "WHATSAPP_TWILIO_SID",
        "whatsapp_twilio_token": "WHATSAPP_TWILIO_TOKEN",
        "whatsapp_twilio_from": "WHATSAPP_TWILIO_FROM",
        "whatsapp_gateway_url": "WHATSAPP_GATEWAY_URL",
        "whatsapp_gateway_key": "WHATSAPP_GATEWAY_KEY",
        "whatsapp_custom_template": "WHATSAPP_CUSTOM_TEMPLATE",
        "whatsapp_chatbot_persona": "WHATSAPP_CHATBOT_PERSONA",
        "business_name": "BUSINESS_NAME",
        "business_owner": "BUSINESS_OWNER",
        "owner_titles": "OWNER_TITLES",
        "owner_availability": "OWNER_AVAILABILITY",
        "google_meet_default_link": "GOOGLE_MEET_DEFAULT_LINK",
        "auth_secret_key": "AUTH_SECRET_KEY",
        "smtp_host": "SMTP_HOST",
        "smtp_user": "SMTP_USER",
        "smtp_password": "SMTP_PASSWORD",
        "smtp_from": "SMTP_FROM",
        "supabase_url": "SUPABASE_URL",
        "supabase_publishable_key": "SUPABASE_PUBLISHABLE_KEY",
        "supabase_secret_key": "SUPABASE_SECRET_KEY",
    }

    for k, attr in str_attr_map.items():
        if k not in cfg_map or cfg_map[k] is None:
            continue
        val = str(cfg_map[k]).strip()
        if k in SECRET_CONFIG_KEYS or k in {"groq_model", "verification_strictness", "whatsapp_provider", "business_name", "business_owner", "owner_titles", "owner_availability", "google_meet_default_link", "supabase_url", "supabase_publishable_key"}:
            if val:
                setattr(settings, attr, val)
        else:
            setattr(settings, attr, val or None)

    if "default_delay_seconds" in cfg_map and cfg_map["default_delay_seconds"]:
        try:
            settings.DEFAULT_DELAY_SECONDS = max(0.2, float(cfg_map["default_delay_seconds"]))
        except ValueError:
            pass
    if "whatsapp_delay_seconds" in cfg_map and cfg_map["whatsapp_delay_seconds"]:
        try:
            settings.WHATSAPP_DELAY_SECONDS = max(1.0, float(cfg_map["whatsapp_delay_seconds"]))
        except ValueError:
            pass
    if "default_min_score" in cfg_map and cfg_map["default_min_score"]:
        try:
            settings.DEFAULT_MIN_SCORE = int(cfg_map["default_min_score"])
        except ValueError:
            pass
    if "smtp_port" in cfg_map and cfg_map["smtp_port"]:
        try:
            settings.SMTP_PORT = int(cfg_map["smtp_port"])
        except ValueError:
            pass

    bool_attr_map = {
        "whatsapp_chatbot_enabled": "WHATSAPP_CHATBOT_ENABLED",
        "whatsapp_auto_outreach": "WHATSAPP_AUTO_OUTREACH",
        "include_social_only": "INCLUDE_SOCIAL_ONLY",
        "smtp_tls": "SMTP_TLS",
    }
    for k, attr in bool_attr_map.items():
        if k in cfg_map and cfg_map[k] is not None and str(cfg_map[k]).strip() != "":
            setattr(settings, attr, _parse_bool(cfg_map[k]))

    research_agent.discovery_engine.api_key = settings.GOOGLE_MAPS_API_KEY


@router.get("")
async def get_current_settings(db: AsyncSession = Depends(get_db)):
    await load_settings_from_db(db)
    return _build_settings_response()


@router.post("")
async def update_settings(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    if payload.google_maps_api_key is not None and payload.google_maps_api_key.strip():
        settings.GOOGLE_MAPS_API_KEY = payload.google_maps_api_key.strip()
        research_agent.discovery_engine.api_key = settings.GOOGLE_MAPS_API_KEY
    if payload.gemini_api_key is not None and payload.gemini_api_key.strip():
        settings.GEMINI_API_KEY = payload.gemini_api_key.strip()
    if payload.google_client_id is not None:
        settings.GOOGLE_CLIENT_ID = payload.google_client_id.strip() or None
    if payload.verification_strictness is not None:
        settings.VERIFICATION_STRICTNESS = payload.verification_strictness
    if payload.min_score is not None:
        settings.DEFAULT_MIN_SCORE = payload.min_score
    if payload.include_social_only is not None:
        settings.INCLUDE_SOCIAL_ONLY = payload.include_social_only
    if payload.default_delay_seconds is not None:
        settings.DEFAULT_DELAY_SECONDS = max(0.2, payload.default_delay_seconds)
    if payload.whatsapp_auto_outreach is not None:
        settings.WHATSAPP_AUTO_OUTREACH = payload.whatsapp_auto_outreach
    if payload.whatsapp_provider is not None:
        settings.WHATSAPP_PROVIDER = payload.whatsapp_provider
    if payload.whatsapp_phone_number_id is not None and payload.whatsapp_phone_number_id.strip():
        settings.WHATSAPP_PHONE_NUMBER_ID = payload.whatsapp_phone_number_id.strip()
    if payload.whatsapp_access_token is not None and payload.whatsapp_access_token.strip():
        settings.WHATSAPP_ACCESS_TOKEN = payload.whatsapp_access_token.strip()
    if payload.whatsapp_verify_token is not None:
        settings.WHATSAPP_VERIFY_TOKEN = payload.whatsapp_verify_token.strip() or "har_whatsapp_verify_token_2026"
    if payload.whatsapp_twilio_sid is not None and payload.whatsapp_twilio_sid.strip():
        settings.WHATSAPP_TWILIO_SID = payload.whatsapp_twilio_sid.strip()
    if payload.whatsapp_twilio_token is not None and payload.whatsapp_twilio_token.strip():
        settings.WHATSAPP_TWILIO_TOKEN = payload.whatsapp_twilio_token.strip()
    if payload.whatsapp_twilio_from is not None:
        settings.WHATSAPP_TWILIO_FROM = payload.whatsapp_twilio_from.strip() or None
    if payload.whatsapp_gateway_url is not None:
        settings.WHATSAPP_GATEWAY_URL = payload.whatsapp_gateway_url.strip() or None
    if payload.whatsapp_gateway_key is not None and payload.whatsapp_gateway_key.strip():
        settings.WHATSAPP_GATEWAY_KEY = payload.whatsapp_gateway_key.strip()
    if payload.whatsapp_delay_seconds is not None:
        settings.WHATSAPP_DELAY_SECONDS = max(1.0, payload.whatsapp_delay_seconds)
    if payload.whatsapp_custom_template is not None:
        settings.WHATSAPP_CUSTOM_TEMPLATE = payload.whatsapp_custom_template or None

    # Handle AI Keys with automatic bidirectional synchronization
    if payload.whatsapp_ai_agent_api_key is not None and payload.whatsapp_ai_agent_api_key.strip():
        val = payload.whatsapp_ai_agent_api_key.strip()
        settings.WHATSAPP_AI_AGENT_API_KEY = val
        if not (payload.groq_api_key and payload.groq_api_key.strip()):
            settings.GROQ_API_KEY = val

    if payload.groq_api_key is not None and payload.groq_api_key.strip():
        val = payload.groq_api_key.strip()
        settings.GROQ_API_KEY = val
        if not (payload.whatsapp_ai_agent_api_key and payload.whatsapp_ai_agent_api_key.strip()):
            settings.WHATSAPP_AI_AGENT_API_KEY = val

    if payload.groq_model is not None and payload.groq_model.strip():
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
    if payload.smtp_password is not None and payload.smtp_password.strip():
        settings.SMTP_PASSWORD = payload.smtp_password.strip()
    if payload.smtp_from is not None:
        settings.SMTP_FROM = payload.smtp_from.strip() or None
    if payload.smtp_tls is not None:
        settings.SMTP_TLS = payload.smtp_tls
    if payload.auth_secret_key is not None and payload.auth_secret_key.strip():
        settings.AUTH_SECRET_KEY = payload.auth_secret_key.strip()
    if payload.supabase_url is not None and payload.supabase_url.strip():
        settings.SUPABASE_URL = normalize_supabase_url(payload.supabase_url)
    if payload.supabase_publishable_key is not None and payload.supabase_publishable_key.strip():
        settings.SUPABASE_PUBLISHABLE_KEY = payload.supabase_publishable_key.strip()
    if payload.supabase_secret_key is not None and payload.supabase_secret_key.strip():
        settings.SUPABASE_SECRET_KEY = payload.supabase_secret_key.strip()
    if payload.database_url is not None and payload.database_url.strip():
        normalized_db = normalize_database_url(payload.database_url)
        if normalized_db:
            settings.DATABASE_URL = normalized_db

    config_mappings = {
        "google_maps_api_key": settings.GOOGLE_MAPS_API_KEY or "",
        "gemini_api_key": settings.GEMINI_API_KEY or "",
        "google_client_id": settings.GOOGLE_CLIENT_ID or "",
        "groq_api_key": settings.GROQ_API_KEY or "",
        "whatsapp_ai_agent_api_key": settings.WHATSAPP_AI_AGENT_API_KEY or "",
        "groq_model": settings.GROQ_MODEL,
        "verification_strictness": settings.VERIFICATION_STRICTNESS,
        "default_delay_seconds": str(settings.DEFAULT_DELAY_SECONDS),
        "default_min_score": str(settings.DEFAULT_MIN_SCORE),
        "include_social_only": str(settings.INCLUDE_SOCIAL_ONLY),
        "whatsapp_chatbot_enabled": str(settings.WHATSAPP_CHATBOT_ENABLED),
        "whatsapp_auto_outreach": str(settings.WHATSAPP_AUTO_OUTREACH),
        "whatsapp_provider": settings.WHATSAPP_PROVIDER,
        "whatsapp_phone_number_id": settings.WHATSAPP_PHONE_NUMBER_ID or "",
        "whatsapp_access_token": settings.WHATSAPP_ACCESS_TOKEN or "",
        "whatsapp_verify_token": settings.WHATSAPP_VERIFY_TOKEN,
        "whatsapp_twilio_sid": settings.WHATSAPP_TWILIO_SID or "",
        "whatsapp_twilio_token": settings.WHATSAPP_TWILIO_TOKEN or "",
        "whatsapp_twilio_from": settings.WHATSAPP_TWILIO_FROM or "",
        "whatsapp_gateway_url": settings.WHATSAPP_GATEWAY_URL or "",
        "whatsapp_gateway_key": settings.WHATSAPP_GATEWAY_KEY or "",
        "whatsapp_delay_seconds": str(settings.WHATSAPP_DELAY_SECONDS),
        "whatsapp_custom_template": settings.WHATSAPP_CUSTOM_TEMPLATE or "",
        "whatsapp_chatbot_persona": settings.WHATSAPP_CHATBOT_PERSONA or "",
        "business_name": settings.BUSINESS_NAME,
        "business_owner": settings.BUSINESS_OWNER,
        "owner_titles": settings.OWNER_TITLES,
        "owner_availability": settings.OWNER_AVAILABILITY,
        "google_meet_default_link": settings.GOOGLE_MEET_DEFAULT_LINK,
        "auth_secret_key": settings.AUTH_SECRET_KEY,
        "smtp_host": settings.SMTP_HOST or "",
        "smtp_port": str(settings.SMTP_PORT),
        "smtp_user": settings.SMTP_USER or "",
        "smtp_password": settings.SMTP_PASSWORD or "",
        "smtp_from": settings.SMTP_FROM or "",
        "smtp_tls": str(settings.SMTP_TLS),
        "supabase_url": normalize_supabase_url(settings.SUPABASE_URL),
        "supabase_publishable_key": settings.SUPABASE_PUBLISHABLE_KEY or "",
        "supabase_secret_key": settings.SUPABASE_SECRET_KEY or "",
    }

    try:
        existing_res = await db.execute(select(SystemConfig))
        existing_rows = {row.config_key: row for row in existing_res.scalars().all()}
        for k, v in config_mappings.items():
            if k in existing_rows:
                existing_rows[k].config_value = str(v)
            else:
                db.add(SystemConfig(
                    config_key=k,
                    config_value=str(v),
                    category="API_KEYS" if k in SECRET_CONFIG_KEYS else "GENERAL",
                    is_secret=k in SECRET_CONFIG_KEYS,
                ))
        await db.commit()
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save settings to database: {str(e)}")

    persist_settings_to_env()

    return {
        "status": "updated",
        "message": "Settings updated and saved permanently to database and .env",
        "ai_chatbot_connected": bool(settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY),
        "settings": _build_settings_response(),
    }


@router.post("/test-groq")
async def test_groq_endpoint(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    """Test Groq API connection and measure latency"""
    await load_settings_from_db(db)
    test_key = payload.groq_api_key or payload.whatsapp_ai_agent_api_key or settings.GROQ_API_KEY or settings.WHATSAPP_AI_AGENT_API_KEY
    target_model = normalize_groq_model(payload.groq_model or settings.GROQ_MODEL)
    success, message = await test_groq_connection(api_key=test_key, model=target_model)
    return {
        "success": success,
        "message": message,
        "model": target_model,
        "chatbot_connected": success,
    }


@router.post("/test-whatsapp-agent")
async def test_whatsapp_agent_endpoint(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    """Test WhatsApp AI Agent & Website Chatbot connection."""
    await load_settings_from_db(db)
    raw_key = payload.whatsapp_ai_agent_api_key or payload.groq_api_key or settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY
    test_key = raw_key.strip().strip("'\"").strip() if raw_key else None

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
        "model": target_model,
    }


@router.post("/groq-models")
async def get_groq_models_endpoint(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    """Fetch all active models available on the user's Groq key"""
    await load_settings_from_db(db)
    test_key = payload.groq_api_key or payload.whatsapp_ai_agent_api_key or settings.GROQ_API_KEY or settings.WHATSAPP_AI_AGENT_API_KEY
    success, models, msg = await fetch_groq_available_models(api_key=test_key)
    return {
        "success": success,
        "models": models,
        "message": msg,
    }


@router.post("/test-google-maps")
async def test_google_maps_endpoint(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    """Test Google Maps / Places API key against Places API (New) and Legacy Places API."""
    await load_settings_from_db(db)
    test_key = (payload.google_maps_api_key or settings.GOOGLE_MAPS_API_KEY or "").strip()
    if not test_key:
        return {
            "success": True,
            "provider": "free_osm",
            "message": "No Google Maps key set — Free OpenStreetMap Nominatim + Photon routes are active (0 API cost).",
        }

    import httpx
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            r_new = await client.post(
                "https://places.googleapis.com/v1/places:searchText",
                headers={
                    "X-Goog-Api-Key": test_key,
                    "X-Goog-FieldMask": "places.id,places.displayName",
                    "Content-Type": "application/json",
                },
                json={"textQuery": "roofing company in Austin TX", "maxResultCount": 1},
            )
            if r_new.status_code == 200 and r_new.json().get("places"):
                return {
                    "success": True,
                    "provider": "google_places_new",
                    "message": "Google Places API (New) verified and active! Free OSM Nominatim + Photon fallback also enabled.",
                }

            r_leg = await client.get(
                "https://maps.googleapis.com/maps/api/place/textsearch/json",
                params={"query": "roofing Austin", "key": test_key},
            )
            if r_leg.status_code == 200 and r_leg.json().get("status") == "OK":
                return {
                    "success": True,
                    "provider": "google_places_legacy",
                    "message": "Google Places API (Legacy) verified and active! Free OSM Nominatim + Photon fallback also enabled.",
                }

            err_msg = (
                (r_new.json().get("error") or {}).get("message")
                if r_new.headers.get("content-type", "").startswith("application/json")
                else None
            ) or (r_leg.json().get("error_message") if r_leg.status_code == 200 else None) or "Google Places key rejected or quota exceeded"
            return {
                "success": False,
                "provider": "free_osm_fallback",
                "message": f"Google Places notice: {err_msg}. Free OpenStreetMap Nominatim + Photon fallback will be used automatically.",
            }
    except Exception as e:
        return {
            "success": False,
            "provider": "free_osm_fallback",
            "message": f"Connection error: {e}. Free OpenStreetMap Nominatim + Photon fallback will be used automatically.",
        }


@router.post("/test-smtp")
async def test_smtp_endpoint(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    """Test SMTP mail server by attempting to send a test verification email"""
    await load_settings_from_db(db)
    from app.services.email_service import send_verification_email
    target_email = payload.smtp_user or settings.SMTP_USER or "admin@harwebsolutions.com"
    res = await send_verification_email(
        to_email=target_email,
        code="888999",
        user_name=settings.BUSINESS_OWNER,
        purpose="register",
        is_admin=True,
    )
    return res


@router.post("/test-supabase")
async def test_supabase_endpoint(payload: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    """Test Supabase REST API, Storage bucket access, and optional PostgreSQL connection."""
    await load_settings_from_db(db)
    return await test_supabase_connection(
        supabase_url=payload.supabase_url or settings.SUPABASE_URL,
        publishable_key=payload.supabase_publishable_key or settings.SUPABASE_PUBLISHABLE_KEY,
        secret_key=payload.supabase_secret_key or settings.SUPABASE_SECRET_KEY,
        database_url=payload.database_url or settings.DATABASE_URL,
    )
