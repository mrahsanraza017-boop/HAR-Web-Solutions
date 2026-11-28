import json
import asyncio
from datetime import datetime, timezone
from typing import Optional, Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc

from app.database import get_db, AsyncSessionLocal
from app.models import Business, VerificationEvidence
from app.config import settings
from app.schemas import SettingsUpdate, WhatsAppSendRequest, WhatsAppCampaignRequest, BusinessResponse, GroqChatRequest, GroqPitchRequest
from app.services.whatsapp_service import (
    validate_and_format_phone,
    verify_whatsapp_eligibility,
    generate_personalized_pitch,
    send_whatsapp_message,
    DEFAULT_PITCH_TEMPLATE
)
from app.services.groq_service import (
    generate_groq_whatsapp_reply,
    generate_groq_dynamic_pitch
)

router = APIRouter(prefix="/whatsapp", tags=["WhatsApp Automation"])

def mask_secret(s: Optional[str]) -> str:
    if not s:
        return ""
    if len(s) <= 8:
        return "********"
    return s[:4] + "*" * (len(s) - 8) + s[-4:]

@router.get("/settings")
async def get_whatsapp_settings():
    return {
        "whatsapp_auto_outreach": settings.WHATSAPP_AUTO_OUTREACH,
        "whatsapp_provider": settings.WHATSAPP_PROVIDER,
        "whatsapp_phone_number_id_configured": bool(settings.WHATSAPP_PHONE_NUMBER_ID),
        "whatsapp_phone_number_id_masked": mask_secret(settings.WHATSAPP_PHONE_NUMBER_ID),
        "whatsapp_access_token_configured": bool(settings.WHATSAPP_ACCESS_TOKEN),
        "whatsapp_access_token_masked": mask_secret(settings.WHATSAPP_ACCESS_TOKEN),
        "whatsapp_twilio_sid_configured": bool(settings.WHATSAPP_TWILIO_SID),
        "whatsapp_twilio_sid_masked": mask_secret(settings.WHATSAPP_TWILIO_SID),
        "whatsapp_twilio_token_configured": bool(settings.WHATSAPP_TWILIO_TOKEN),
        "whatsapp_twilio_token_masked": mask_secret(settings.WHATSAPP_TWILIO_TOKEN),
        "whatsapp_twilio_from": settings.WHATSAPP_TWILIO_FROM or "",
        "whatsapp_gateway_url": settings.WHATSAPP_GATEWAY_URL or "",
        "whatsapp_gateway_key_configured": bool(settings.WHATSAPP_GATEWAY_KEY),
        "whatsapp_delay_seconds": settings.WHATSAPP_DELAY_SECONDS,
        "whatsapp_custom_template": settings.WHATSAPP_CUSTOM_TEMPLATE or DEFAULT_PITCH_TEMPLATE,
        "groq_api_key_configured": bool(settings.GROQ_API_KEY),
        "groq_api_key_masked": mask_secret(settings.GROQ_API_KEY),
        "groq_model": settings.GROQ_MODEL,
        "whatsapp_chatbot_enabled": settings.WHATSAPP_CHATBOT_ENABLED,
        "whatsapp_chatbot_persona": settings.WHATSAPP_CHATBOT_PERSONA
    }

@router.post("/settings")
async def update_whatsapp_settings(payload: SettingsUpdate):
    if payload.whatsapp_auto_outreach is not None:
        settings.WHATSAPP_AUTO_OUTREACH = payload.whatsapp_auto_outreach
    if payload.whatsapp_provider is not None:
        settings.WHATSAPP_PROVIDER = payload.whatsapp_provider
    if payload.whatsapp_phone_number_id is not None:
        settings.WHATSAPP_PHONE_NUMBER_ID = payload.whatsapp_phone_number_id or None
    if payload.whatsapp_access_token is not None:
        settings.WHATSAPP_ACCESS_TOKEN = payload.whatsapp_access_token or None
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

    return {
        "status": "updated",
        "message": "WhatsApp automation settings updated successfully"
    }

@router.get("/stats")
async def get_whatsapp_stats(db: AsyncSession = Depends(get_db)):
    """Summary of WhatsApp verification and outreach metrics"""
    total_qualified = await db.scalar(select(func.count(Business.id)).where(Business.is_qualified == True)) or 0
    with_phone = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.phone != None))) or 0
    phone_valid = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.phone_valid == True))) or 0
    
    verified_wa = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.whatsapp_status == "WHATSAPP_VERIFIED"))) or 0
    sent_count = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.whatsapp_status == "MESSAGE_SENT"))) or 0
    landline_count = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.whatsapp_status == "LANDLINE_FIXED"))) or 0
    invalid_count = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.whatsapp_status == "INVALID_PHONE"))) or 0
    failed_count = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.whatsapp_status == "MESSAGE_FAILED"))) or 0
    unverified_count = await db.scalar(select(func.count(Business.id)).where(and_(Business.is_qualified == True, Business.whatsapp_status == "UNVERIFIED"))) or 0

    return {
        "total_qualified": total_qualified,
        "with_phone": with_phone,
        "phone_valid": phone_valid,
        "verified_on_whatsapp": verified_wa,
        "messages_sent": sent_count,
        "landlines_fixed": landline_count,
        "invalid_phone": invalid_count,
        "messages_failed": failed_count,
        "unverified": unverified_count,
        "provider": settings.WHATSAPP_PROVIDER,
        "auto_outreach_enabled": settings.WHATSAPP_AUTO_OUTREACH
    }

@router.post("/verify/{business_id}")
async def verify_single_business(business_id: int, db: AsyncSession = Depends(get_db)):
    """Verify phone formatting and WhatsApp eligibility for a single business"""
    biz = await db.get(Business, business_id)
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found")

    if not biz.phone:
        biz.whatsapp_status = "INVALID_PHONE"
        biz.whatsapp_error = "No phone number available"
        await db.commit()
        return {"id": biz.id, "name": biz.name, "whatsapp_status": biz.whatsapp_status, "error": biz.whatsapp_error}

    # 1. Phone number validation
    val_res = validate_and_format_phone(biz.phone, biz.country_code)
    biz.phone_valid = val_res["valid"]
    biz.phone_e164 = val_res.get("e164")
    biz.phone_line_type = val_res.get("line_type") or "UNKNOWN"
    biz.phone_carrier = val_res.get("carrier")

    if not val_res["valid"]:
        biz.whatsapp_status = "INVALID_PHONE"
        biz.whatsapp_error = val_res.get("error")
    else:
        # 2. WhatsApp eligibility verification
        wa_status, wa_msg = await verify_whatsapp_eligibility(
            e164_phone=val_res["e164"],
            country_code=biz.country_code,
            line_type=biz.phone_line_type
        )
        biz.whatsapp_status = wa_status
        biz.whatsapp_error = None if wa_status == "WHATSAPP_VERIFIED" else wa_msg
        biz.whatsapp_verified_at = datetime.now(timezone.utc)

    await db.commit()
    return {
        "id": biz.id,
        "name": biz.name,
        "phone": biz.phone,
        "phone_e164": biz.phone_e164,
        "phone_valid": biz.phone_valid,
        "phone_line_type": biz.phone_line_type,
        "phone_carrier": biz.phone_carrier,
        "whatsapp_status": biz.whatsapp_status,
        "whatsapp_verified_at": biz.whatsapp_verified_at,
        "error": biz.whatsapp_error
    }

@router.post("/verify-all")
async def verify_all_prospects(db: AsyncSession = Depends(get_db)):
    """Bulk verify all qualified business prospects"""
    query = select(Business).where(and_(Business.is_qualified == True, Business.phone != None))
    res = await db.execute(query)
    businesses = res.scalars().all()

    verified_count = 0
    invalid_count = 0
    landline_count = 0

    for biz in businesses:
        val_res = validate_and_format_phone(biz.phone, biz.country_code)
        biz.phone_valid = val_res["valid"]
        biz.phone_e164 = val_res.get("e164")
        biz.phone_line_type = val_res.get("line_type") or "UNKNOWN"
        biz.phone_carrier = val_res.get("carrier")

        if not val_res["valid"]:
            biz.whatsapp_status = "INVALID_PHONE"
            biz.whatsapp_error = val_res.get("error")
            invalid_count += 1
        else:
            wa_status, wa_msg = await verify_whatsapp_eligibility(
                e164_phone=val_res["e164"],
                country_code=biz.country_code,
                line_type=biz.phone_line_type
            )
            biz.whatsapp_status = wa_status
            biz.whatsapp_error = None if wa_status == "WHATSAPP_VERIFIED" else wa_msg
            biz.whatsapp_verified_at = datetime.now(timezone.utc)
            if wa_status == "WHATSAPP_VERIFIED":
                verified_count += 1
            elif wa_status == "LANDLINE_FIXED":
                landline_count += 1

    await db.commit()
    return {
        "status": "success",
        "total_processed": len(businesses),
        "whatsapp_verified": verified_count,
        "landlines": landline_count,
        "invalid_numbers": invalid_count
    }

@router.get("/preview/{business_id}")
async def preview_pitch(business_id: int, db: AsyncSession = Depends(get_db)):
    """Generate personalized pitch and direct wa.me link for a business"""
    biz = await db.get(Business, business_id)
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found")

    biz_dict = {
        "name": biz.name,
        "city": biz.city,
        "country_name": biz.country_name,
        "category_name": biz.category_name,
        "phone_e164": biz.phone_e164 or biz.phone,
        "opportunity_summary": biz.opportunity_summary,
        "opportunity_dossier": biz.opportunity_dossier
    }
    pitch_data = generate_personalized_pitch(biz_dict)
    return {
        "business_id": biz.id,
        "business_name": biz.name,
        "phone": biz.phone,
        "phone_e164": biz.phone_e164,
        "whatsapp_status": biz.whatsapp_status,
        "message_text": pitch_data["text"],
        "wa_link": pitch_data["wa_link"]
    }

@router.post("/send/{business_id}")
async def send_single_message(
    business_id: int,
    payload: WhatsAppSendRequest,
    db: AsyncSession = Depends(get_db)
):
    """Send personalized or custom WhatsApp message to a specific business"""
    biz = await db.get(Business, business_id)
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found")

    # If phone is not yet validated, validate first
    if not biz.phone_e164:
        val_res = validate_and_format_phone(biz.phone, biz.country_code)
        if not val_res["valid"]:
            biz.whatsapp_status = "INVALID_PHONE"
            biz.whatsapp_error = val_res.get("error")
            await db.commit()
            raise HTTPException(status_code=400, detail=f"Phone number invalid: {val_res.get('error')}")
        biz.phone_e164 = val_res["e164"]
        biz.phone_valid = True
        biz.phone_line_type = val_res.get("line_type") or "UNKNOWN"

    # Message text
    if payload.message and payload.message.strip():
        message_to_send = payload.message.strip()
    else:
        pitch = generate_personalized_pitch({
            "name": biz.name,
            "city": biz.city,
            "country_name": biz.country_name,
            "category_name": biz.category_name,
            "phone_e164": biz.phone_e164,
            "opportunity_summary": biz.opportunity_summary,
            "opportunity_dossier": biz.opportunity_dossier
        })
        message_to_send = pitch["text"]

    # Dispatch message
    send_result = await send_whatsapp_message(
        e164_phone=biz.phone_e164,
        message_text=message_to_send
    )

    # Record message history
    history = []
    if biz.whatsapp_message_history:
        try:
            history = json.loads(biz.whatsapp_message_history)
        except Exception:
            history = []

    history.append({
        "timestamp": send_result["timestamp"],
        "provider": send_result["provider"],
        "message_id": send_result.get("message_id"),
        "success": send_result["success"],
        "error": send_result.get("error"),
        "message_preview": message_to_send[:120]
    })

    biz.whatsapp_message_history = json.dumps(history)
    biz.whatsapp_last_contacted_at = datetime.now(timezone.utc)

    if send_result["success"]:
        biz.whatsapp_status = "MESSAGE_SENT"
        biz.whatsapp_error = None
    else:
        biz.whatsapp_status = "MESSAGE_FAILED"
        biz.whatsapp_error = send_result.get("error")

    await db.commit()
    return {
        "status": "sent" if send_result["success"] else "failed",
        "business_id": biz.id,
        "business_name": biz.name,
        "phone_e164": biz.phone_e164,
        "whatsapp_status": biz.whatsapp_status,
        "send_result": send_result
    }

# Background campaign runner
async def _execute_whatsapp_campaign(limit: int, delay_seconds: float, custom_template: Optional[str], skip_sent: bool):
    async with AsyncSessionLocal() as session:
        query = select(Business).where(and_(
            Business.is_qualified == True,
            Business.phone != None
        ))
        if skip_sent:
            query = query.where(Business.whatsapp_status != "MESSAGE_SENT")

        res = await session.execute(query.limit(limit))
        leads = res.scalars().all()

        for lead in leads:
            # 1. Validate & verify first
            if not lead.phone_e164:
                val = validate_and_format_phone(lead.phone, lead.country_code)
                lead.phone_valid = val["valid"]
                lead.phone_e164 = val.get("e164")
                lead.phone_line_type = val.get("line_type") or "UNKNOWN"
                if not val["valid"]:
                    lead.whatsapp_status = "INVALID_PHONE"
                    lead.whatsapp_error = val.get("error")
                    await session.commit()
                    continue

            wa_status, wa_msg = await verify_whatsapp_eligibility(lead.phone_e164, lead.country_code, lead.phone_line_type)
            lead.whatsapp_verified_at = datetime.now(timezone.utc)

            if wa_status not in ["WHATSAPP_VERIFIED", "MESSAGE_SENT"]:
                lead.whatsapp_status = wa_status
                lead.whatsapp_error = wa_msg
                await session.commit()
                continue

            # 2. Formulate pitch
            pitch = generate_personalized_pitch({
                "name": lead.name,
                "city": lead.city,
                "country_name": lead.country_name,
                "category_name": lead.category_name,
                "phone_e164": lead.phone_e164,
                "opportunity_summary": lead.opportunity_summary,
                "opportunity_dossier": lead.opportunity_dossier
            }, custom_template=custom_template)

            # 3. Send
            res_send = await send_whatsapp_message(lead.phone_e164, pitch["text"])
            lead.whatsapp_last_contacted_at = datetime.now(timezone.utc)
            if res_send["success"]:
                lead.whatsapp_status = "MESSAGE_SENT"
                lead.whatsapp_error = None
            else:
                lead.whatsapp_status = "MESSAGE_FAILED"
                lead.whatsapp_error = res_send.get("error")

            await session.commit()
            # Anti-spam delay between dispatches
            await asyncio.sleep(delay_seconds)

@router.post("/campaign")
async def start_whatsapp_campaign(
    payload: WhatsAppCampaignRequest,
    background_tasks: BackgroundTasks
):
    """Start automated background WhatsApp campaign for qualified verified prospects"""
    background_tasks.add_task(
        _execute_whatsapp_campaign,
        limit=payload.limit,
        delay_seconds=payload.delay_seconds,
        custom_template=payload.custom_template,
        skip_sent=payload.skip_already_sent
    )
    return {
        "status": "started",
        "message": f"WhatsApp automated outreach campaign started in background (delay: {payload.delay_seconds}s per contact)."
    }

@router.post("/chat/reply")
async def groq_chat_reply(payload: GroqChatRequest, db: AsyncSession = Depends(get_db)):
    """
    Generate an intelligent AI response to an incoming lead message using Groq LLaMA models.
    Optionally dispatches the response directly to WhatsApp.
    """
    biz = None
    if payload.business_id:
        biz = await db.get(Business, payload.business_id)

    if biz:
        biz_info = {
            "name": biz.name,
            "city": biz.city,
            "country_name": biz.country_name,
            "category_name": biz.category_name,
            "phone_e164": biz.phone_e164 or biz.phone,
            "rating": biz.rating,
            "review_count": biz.review_count,
            "opportunity_summary": biz.opportunity_summary
        }
    else:
        biz_info = {
            "name": "Local Service Business",
            "city": "your area",
            "country_name": "USA",
            "category_name": "Local Trade & Services",
            "phone_e164": "+1234567890",
            "rating": 4.8,
            "review_count": 28,
            "opportunity_summary": "Top-rated local trade business with excellent customer satisfaction but lacking an official website."
        }

    # Retrieve existing message history if available
    history = []
    if biz and biz.whatsapp_message_history:
        try:
            history = json.loads(biz.whatsapp_message_history)
        except Exception:
            history = []

    # If frontend provided conversation_history, merge or use it
    conv_history = payload.conversation_history or []
    if not conv_history and history:
        for h in history:
            if h.get("message_preview"):
                conv_history.append({"role": "assistant", "content": h["message_preview"]})

    incoming_text = payload.message or payload.incoming_message or ""
    if not incoming_text:
        raise HTTPException(status_code=400, detail="Missing message or incoming_message in request")

    # Call Groq AI service
    success, reply_text = await generate_groq_whatsapp_reply(
        business_info=biz_info,
        incoming_message=incoming_text,
        conversation_history=conv_history
    )

    if not success:
        return {
            "success": False,
            "business_id": biz.id if biz else None,
            "business_name": biz.name if biz else biz_info["name"],
            "reply": reply_text
        }

    # Optional: Send automatically via WhatsApp
    dispatch_result = None
    if payload.send_via_whatsapp and biz and biz.phone_e164:
        dispatch_result = await send_whatsapp_message(biz.phone_e164, reply_text)
        biz.whatsapp_last_contacted_at = datetime.now(timezone.utc)
        if dispatch_result.get("success"):
            biz.whatsapp_status = "MESSAGE_SENT"
            biz.whatsapp_error = None
        else:
            biz.whatsapp_status = "MESSAGE_FAILED"
            biz.whatsapp_error = dispatch_result.get("error")

        # Save to history
        history.append({
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "type": "groq_reply",
            "incoming_lead_message": incoming_text,
            "groq_reply": reply_text,
            "dispatched": dispatch_result.get("success")
        })
        biz.whatsapp_message_history = json.dumps(history)
        await db.commit()

    return {
        "success": True,
        "business_id": biz.id if biz else None,
        "business_name": biz.name if biz else biz_info["name"],
        "reply": reply_text,
        "dispatched": bool(dispatch_result and dispatch_result.get("success")),
        "dispatch_details": dispatch_result
    }

@router.post("/chat/generate-pitch")
async def groq_generate_pitch(payload: GroqPitchRequest, db: AsyncSession = Depends(get_db)):
    """
    Generate a dynamic, high-converting outreach pitch using Groq LLaMA models.
    """
    biz = None
    if payload.business_id:
        biz = await db.get(Business, payload.business_id)

    if biz:
        biz_info = {
            "name": biz.name,
            "city": biz.city,
            "country_name": biz.country_name,
            "category_name": biz.category_name,
            "phone_e164": biz.phone_e164 or biz.phone,
            "rating": biz.rating,
            "review_count": biz.review_count,
            "opportunity_summary": biz.opportunity_summary
        }
    else:
        biz_info = {
            "name": "Local Business",
            "city": "your area",
            "country_name": "USA",
            "category_name": "Home & Commercial Services",
            "phone_e164": "+1234567890",
            "rating": 4.9,
            "review_count": 32,
            "opportunity_summary": "High-demand service business needing a professional booking and showcase website."
        }

    success, pitch_text = await generate_groq_dynamic_pitch(
        business_info=biz_info,
        pitch_style=payload.pitch_style
    )

    if not success:
        # Fallback to standard template if Groq is not configured or fails
        fallback = generate_personalized_pitch(biz_info)
        pitch_text = fallback["text"]

    from urllib.parse import quote_plus
    import re
    phone_raw = (biz.phone_e164 or biz.phone) if biz else ""
    clean_digits = re.sub(r'\D', '', phone_raw)
    wa_link = f"https://wa.me/{clean_digits}?text={quote_plus(pitch_text)}" if clean_digits else ""

    return {
        "success": True,
        "business_id": biz.id if biz else None,
        "business_name": biz.name if biz else biz_info["name"],
        "pitch_style": payload.pitch_style,
        "pitch": pitch_text,
        "message_text": pitch_text,
        "wa_link": wa_link,
        "generated_with_groq": success
    }

@router.post("/webhook")
async def whatsapp_inbound_webhook(payload: Dict[str, Any], db: AsyncSession = Depends(get_db)):
    """
    Inbound WhatsApp webhook handler for Meta Cloud API or custom gateway.
    Processes incoming messages, triggers Groq chatbot, and auto-replies if enabled.
    """
    # Extract phone and message from webhook format
    # Supports Meta WhatsApp Cloud API format & generic gateway format
    sender_phone = None
    incoming_text = None

    # 1. Meta format
    try:
        entry = payload.get("entry", [{}])[0]
        change = entry.get("changes", [{}])[0].get("value", {})
        messages = change.get("messages", [])
        if messages:
            sender_phone = messages[0].get("from")
            incoming_text = messages[0].get("text", {}).get("body")
    except Exception:
        pass

    # 2. Generic gateway format fallback
    if not sender_phone:
        sender_phone = payload.get("phone") or payload.get("from")
        incoming_text = payload.get("message") or payload.get("text") or payload.get("body")

    if not sender_phone or not incoming_text:
        return {"status": "ignored", "reason": "No sender or message text found"}

    # Find matching business in DB
    sender_clean = sender_phone.replace("+", "").strip()
    query = select(Business).where(or_(
        Business.phone_e164.like(f"%{sender_clean}%"),
        Business.phone.like(f"%{sender_clean}%")
    ))
    res = await db.execute(query)
    biz = res.scalars().first()

    if not biz:
        return {"status": "ignored", "reason": "Sender not found in qualified database"}

    # If Groq Chatbot is enabled, generate response
    if settings.WHATSAPP_CHATBOT_ENABLED and settings.GROQ_API_KEY:
        biz_info = {
            "name": biz.name,
            "city": biz.city,
            "country_name": biz.country_name,
            "category_name": biz.category_name,
            "phone_e164": biz.phone_e164 or biz.phone,
            "rating": biz.rating,
            "review_count": biz.review_count,
            "opportunity_summary": biz.opportunity_summary
        }
        success, reply_text = await generate_groq_whatsapp_reply(
            business_info=biz_info,
            incoming_message=incoming_text
        )

        if success and biz.phone_e164:
            await send_whatsapp_message(biz.phone_e164, reply_text)
            biz.whatsapp_last_contacted_at = datetime.now(timezone.utc)
            biz.whatsapp_status = "MESSAGE_SENT"
            await db.commit()
            return {"status": "replied", "business_id": biz.id, "reply": reply_text}

    return {"status": "received", "business_id": biz.id}

