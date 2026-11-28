from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import WhatsAppLead, WhatsAppContact
from app.schemas import GeneratePitchRequest, GeneratePitchResponse
from app.services.ai_message_generator import ai_message_generator
from app.providers import direct_wame_provider

router = APIRouter(prefix="/messages", tags=["Sales Message Studio"])

@router.post("/generate-pitch", response_model=GeneratePitchResponse)
async def generate_pitch_endpoint(
    payload: GeneratePitchRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Generates a tailored, non-hallucinatory sales pitch for a verified lead.
    Supports consultative, professional, friendly, and concise styles.
    """
    lead_query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact)).where(WhatsAppLead.id == payload.lead_id)
    lead = await db.scalar(lead_query)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    lead_dict = {
        "business_name": lead.business_name,
        "city": lead.city,
        "category_name": lead.category_name,
        "country_name": lead.country_name,
        "opportunity_summary": lead.opportunity_summary,
        "lead_score": lead.lead_score
    }

    success, pitch, tokens = await ai_message_generator.generate_pitch(
        lead_dict=lead_dict,
        pitch_style=payload.pitch_style,
        custom_instructions=payload.custom_instructions
    )

    phone_e164 = lead.contact.phone_e164 if lead.contact else ""
    wa_link = direct_wame_provider.generate_chat_link(phone_e164, pitch) if phone_e164 else ""

    return GeneratePitchResponse(
        success=success,
        lead_id=lead.id,
        pitch_style=payload.pitch_style,
        generated_pitch=pitch,
        wa_link=wa_link,
        tokens_used=tokens
    )

@router.post("/preview-wame")
async def preview_wame_endpoint(
    phone_e164: str,
    message_text: str
):
    """
    Generates verified wa.me click-to-chat URL with properly encoded message text.
    """
    wa_link = direct_wame_provider.generate_chat_link(phone_e164, message_text)
    clean_digits = direct_wame_provider.clean_phone_digits(phone_e164)
    return {
        "success": bool(wa_link),
        "phone_digits": clean_digits,
        "wa_link": wa_link,
        "character_count": len(message_text)
    }
