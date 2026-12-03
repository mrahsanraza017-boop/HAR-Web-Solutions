from pathlib import Path
from typing import Dict, Any
from fastapi import APIRouter, HTTPException
from app.config import settings
from app.schemas import AgentSettingsOut, AgentSettingsUpdate

router = APIRouter(prefix="/settings", tags=["Agent Configuration"])

WA_AGENT_DIR = Path(__file__).resolve().parent.parent.parent


def _persist_wa_settings_to_env():
    lines = [
        f"PORT={settings.PORT}",
        f"DATABASE_URL={settings.DATABASE_URL}",
        f"DEFAULT_WHATSAPP_PROVIDER={settings.DEFAULT_WHATSAPP_PROVIDER}",
        f"MAX_DAILY_OUTREACH={settings.MAX_DAILY_OUTREACH}",
        f"AI_API_KEY={settings.AI_API_KEY or ''}",
        f"AI_MODEL={settings.AI_MODEL}",
        f"META_CLOUD_API_ENABLED={'true' if settings.META_CLOUD_API_ENABLED else 'false'}",
        f"META_PHONE_NUMBER_ID={settings.META_PHONE_NUMBER_ID or ''}",
        f"META_ACCESS_TOKEN={settings.META_ACCESS_TOKEN or ''}",
        f"META_WABA_ID={settings.META_WABA_ID or ''}",
        f"WHATSAPP_VERIFY_TOKEN={settings.WHATSAPP_VERIFY_TOKEN or 'har_whatsapp_verify_token_2026'}",
    ]
    try:
        (WA_AGENT_DIR / ".env").write_text("\n".join(lines) + "\n", encoding="utf-8")
    except Exception:
        pass

@router.get("", response_model=AgentSettingsOut)
async def get_agent_settings():
    """Retrieves current runtime configuration and provider statuses."""
    ai_configured = bool(settings.AI_API_KEY)
    meta_configured = bool(settings.META_PHONE_NUMBER_ID and settings.META_ACCESS_TOKEN)
    return AgentSettingsOut(
        service_name=settings.SERVICE_NAME,
        version=settings.VERSION,
        port=settings.PORT,
        default_provider=settings.DEFAULT_WHATSAPP_PROVIDER,
        auto_import_leads=settings.AUTO_IMPORT_QUALIFIED_LEADS,
        auto_generate_pitch=settings.AUTO_GENERATE_PITCH,
        require_manual_approval=settings.REQUIRE_MANUAL_APPROVAL,
        auto_send_messages=settings.AUTO_SEND_MESSAGES,
        max_daily_outreach=settings.MAX_DAILY_OUTREACH,
        queue_processing_delay_seconds=settings.QUEUE_PROCESSING_DELAY_SECONDS,
        enable_followup_reminders=settings.ENABLE_FOLLOWUP_REMINDERS,
        ai_model=settings.AI_MODEL,
        ai_configured=ai_configured,
        meta_cloud_api_enabled=settings.META_CLOUD_API_ENABLED,
        meta_phone_number_id_configured=meta_configured,
        meta_verify_token=settings.WHATSAPP_VERIFY_TOKEN,
        meta_webhook_path="/webhooks/whatsapp"
    )

@router.put("", response_model=AgentSettingsOut)
async def update_agent_settings(payload: AgentSettingsUpdate):
    """Updates runtime agent settings in memory and returns updated configuration."""
    if payload.default_provider is not None:
        if payload.default_provider not in ["direct_wame", "meta_cloud_api"]:
            raise HTTPException(status_code=400, detail="Provider must be 'direct_wame' or 'meta_cloud_api'.")
        settings.DEFAULT_WHATSAPP_PROVIDER = payload.default_provider
    if payload.auto_import_leads is not None:
        settings.AUTO_IMPORT_QUALIFIED_LEADS = payload.auto_import_leads
    if payload.auto_generate_pitch is not None:
        settings.AUTO_GENERATE_PITCH = payload.auto_generate_pitch
    if payload.require_manual_approval is not None:
        settings.REQUIRE_MANUAL_APPROVAL = payload.require_manual_approval
    if payload.max_daily_outreach is not None:
        settings.MAX_DAILY_OUTREACH = payload.max_daily_outreach
    if payload.queue_processing_delay_seconds is not None:
        settings.QUEUE_PROCESSING_DELAY_SECONDS = payload.queue_processing_delay_seconds
    if payload.enable_followup_reminders is not None:
        settings.ENABLE_FOLLOWUP_REMINDERS = payload.enable_followup_reminders
    if payload.ai_api_key is not None:
        settings.AI_API_KEY = payload.ai_api_key.strip()
    if payload.ai_model is not None:
        settings.AI_MODEL = payload.ai_model.strip()
    if payload.meta_cloud_api_enabled is not None:
        settings.META_CLOUD_API_ENABLED = payload.meta_cloud_api_enabled
    if payload.meta_phone_number_id is not None:
        settings.META_PHONE_NUMBER_ID = payload.meta_phone_number_id.strip()
    if payload.meta_access_token is not None:
        settings.META_ACCESS_TOKEN = payload.meta_access_token.strip()
    if payload.meta_waba_id is not None:
        settings.META_WABA_ID = payload.meta_waba_id.strip()
    if payload.meta_verify_token is not None:
        settings.WHATSAPP_VERIFY_TOKEN = payload.meta_verify_token.strip() or "har_whatsapp_verify_token_2026"

    _persist_wa_settings_to_env()
    return await get_agent_settings()
