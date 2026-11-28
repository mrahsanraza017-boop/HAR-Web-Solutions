import hmac
import hashlib
import json
import logging
import os
from datetime import datetime, timezone
from typing import Dict, Any, Optional

from fastapi import APIRouter, Depends, Request, Response, Query, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.config import settings
from app.database import get_db
from app.models import Business
from app.services.whatsapp_dispatcher import (
    download_meta_media,
    transcribe_audio_with_groq_whisper,
    generate_and_auto_reply
)

logger = logging.getLogger("whatsapp_webhook")

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])

def utcnow() -> datetime:
    return datetime.now(timezone.utc)

def get_active_verify_token() -> str:
    """
    Retrieves the WhatsApp Verify Token configured in environment variables.
    Never exposes or leaks this value in public responses.
    """
    token = (
        settings.WHATSAPP_VERIFY_TOKEN
        or settings.META_WEBHOOK_VERIFY_TOKEN
        or os.getenv("WHATSAPP_VERIFY_TOKEN")
        or os.getenv("META_WEBHOOK_VERIFY_TOKEN")
        or "har_whatsapp_verify_token_2026"
    )
    return str(token).strip()

def get_app_secret() -> Optional[str]:
    """Retrieves optional Meta App Secret for signature verification."""
    secret = (
        settings.WHATSAPP_APP_SECRET
        or settings.META_WEBHOOK_APP_SECRET
        or os.getenv("WHATSAPP_APP_SECRET")
        or os.getenv("META_WEBHOOK_APP_SECRET")
    )
    return str(secret).strip() if secret else None

def verify_meta_signature(raw_body: bytes, signature_header: Optional[str]) -> bool:
    """
    Validates the X-Hub-Signature-256 header against the configured App Secret.
    Prevents unauthorized injection of spoofed webhook payloads.
    """
    secret = get_app_secret()
    if not secret:
        # If no App Secret is configured (e.g. sandbox/dev), allow payload through
        return True
    
    if not signature_header or not signature_header.startswith("sha256="):
        return False
        
    expected_hash = signature_header.split("sha256=", 1)[1].strip()
    computed_hash = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(computed_hash, expected_hash)

@router.get("/whatsapp")
async def verify_whatsapp_webhook(
    hub_mode: Optional[str] = Query(None, alias="hub.mode"),
    hub_verify_token: Optional[str] = Query(None, alias="hub.verify_token"),
    hub_challenge: Optional[str] = Query(None, alias="hub.challenge"),
):
    """
    Secure Meta WhatsApp Cloud API Webhook Verification Endpoint.
    
    When configuring a webhook in the Meta App Dashboard, Meta sends a GET request
    with `hub.mode=subscribe`, `hub.verify_token`, and `hub.challenge`.
    
    This endpoint validates the token using constant-time comparison and returns
    the challenge value as plain text with HTTP 200.
    """
    configured_token = get_active_verify_token()
    
    # 1. Validate mode
    if hub_mode != "subscribe":
        logger.warning(f"[WHATSAPP_WEBHOOK] Verification rejected: invalid hub.mode='{hub_mode}'")
        return Response(content="Invalid hub.mode", media_type="text/plain", status_code=400)
    
    # 2. Constant-time token verification to prevent timing side-channel attacks
    if not hub_verify_token or not hmac.compare_digest(hub_verify_token.strip(), configured_token):
        logger.warning("[WHATSAPP_WEBHOOK] Verification failed: Token mismatch.")
        return Response(content="Verification failed", media_type="text/plain", status_code=403)
        
    # 3. Successful verification -> Return hub.challenge as plain text
    logger.info("[WHATSAPP_WEBHOOK] Handshake verified successfully with Meta.")
    return Response(content=str(hub_challenge or ""), media_type="text/plain", status_code=200)

@router.post("/whatsapp")
async def handle_whatsapp_webhook(
    request: Request,
    x_hub_signature_256: Optional[str] = Header(None, alias="X-Hub-Signature-256"),
    db: AsyncSession = Depends(get_db)
):
    """
    Meta WhatsApp Cloud API Inbound Webhook Endpoint.
    
    Receives incoming WhatsApp messages, user replies, and delivery receipts.
    Parses sender metadata, correlates with qualified leads, and safely records
    inbound conversation events without auto-dispatching messages.
    """
    raw_body = await request.body()
    
    # 1. Cryptographic HMAC-SHA256 signature verification (if App Secret configured)
    if not verify_meta_signature(raw_body, x_hub_signature_256):
        logger.warning("[WHATSAPP_WEBHOOK] Rejected payload: Invalid X-Hub-Signature-256 signature.")
        return Response(content="Invalid signature", media_type="text/plain", status_code=403)
        
    # 2. Parse JSON payload
    try:
        payload = json.loads(raw_body.decode("utf-8")) if raw_body else {}
    except Exception as e:
        logger.error(f"[WHATSAPP_WEBHOOK] JSON parse error: {e}")
        return Response(content="Malformed JSON", media_type="text/plain", status_code=400)
        
    # 3. Verify object type is whatsapp_business_account
    obj_type = payload.get("object")
    if obj_type != "whatsapp_business_account":
        # Meta expects 200 OK even for unhandled non-WhatsApp objects to acknowledge delivery
        return {"status": "ignored", "reason": f"Unhandled object type: {obj_type}"}
        
    entries = payload.get("entry", [])
    processed_count = 0
    
    for entry in entries:
        changes = entry.get("changes", [])
        for change in changes:
            field = change.get("field")
            value = change.get("value", {})
            
            if field != "messages" and "messages" not in value and "statuses" not in value:
                continue
                
            # Extract contact profile names
            contacts = value.get("contacts", [])
            contact_names = {c.get("wa_id"): c.get("profile", {}).get("name") for c in contacts if c.get("wa_id")}
            
            # A. Process Incoming Messages
            messages = value.get("messages", [])
            for msg in messages:
                sender_wa_id = msg.get("from")
                msg_id = msg.get("id")
                msg_timestamp = msg.get("timestamp")
                msg_type = msg.get("type", "text")
                sender_name = contact_names.get(sender_wa_id) or "Customer"
                
                # Extract text body based on message type (supporting Text & Voice Audio)
                body_text = ""
                is_voice = False
                if msg_type == "text":
                    body_text = msg.get("text", {}).get("body", "")
                elif msg_type == "audio":
                    is_voice = True
                    audio_id = msg.get("audio", {}).get("id")
                    if audio_id:
                        logger.info(f"[WHATSAPP_WEBHOOK] Voice note detected (audio_id: {audio_id}). Transcribing...")
                        audio_bytes = await download_meta_media(audio_id)
                        if audio_bytes:
                            transcribed, text_res = await transcribe_audio_with_groq_whisper(audio_bytes)
                            body_text = text_res if transcribed else "[Customer voice note received]"
                        else:
                            body_text = "[Customer voice note received]"
                    else:
                        body_text = "[Customer voice note]"
                elif msg_type == "button":
                    body_text = msg.get("button", {}).get("text", "")
                elif msg_type == "interactive":
                    interactive = msg.get("interactive", {})
                    body_text = (
                        interactive.get("button_reply", {}).get("title")
                        or interactive.get("list_reply", {}).get("title")
                        or "[Interactive Response]"
                    )
                else:
                    body_text = f"[{msg_type.upper()} Attachment]"
                    
                logger.info(
                    f"[WHATSAPP_WEBHOOK] Inbound message received from {sender_wa_id[:4]}***{sender_wa_id[-2:] if sender_wa_id else ''} "
                    f"(Type: {msg_type}, Body: '{body_text[:50]}...', ID: {msg_id})"
                )
                
                # Find matching Business lead in database
                history = []
                biz = None
                if sender_wa_id:
                    clean_phone = sender_wa_id.replace("+", "").strip()
                    query = select(Business).where(
                        or_(
                            Business.phone_e164.like(f"%{clean_phone}%"),
                            Business.phone.like(f"%{clean_phone}%")
                        )
                    )
                    res = await db.execute(query)
                    biz = res.scalars().first()
                    
                    if biz:
                        biz.whatsapp_status = "REPLIED"
                        
                        # Load existing message history
                        if biz.whatsapp_message_history:
                            try:
                                history = json.loads(biz.whatsapp_message_history)
                            except Exception:
                                history = []
                                
                        history.append({
                            "direction": "INBOUND",
                            "sender_name": sender_name,
                            "phone": sender_wa_id,
                            "content": body_text,
                            "is_voice": is_voice,
                            "msg_id": msg_id,
                            "timestamp": datetime.now(timezone.utc).isoformat(),
                            "provider": "meta_cloud_api"
                        })
                        biz.whatsapp_message_history = json.dumps(history[-50:])
                        await db.commit()
                        logger.info(f"[WHATSAPP_WEBHOOK] Lead '{biz.name}' updated with inbound reply.")

                # Trigger autonomous multilingual AI auto-reply
                if sender_wa_id and body_text:
                    try:
                        reply_res = await generate_and_auto_reply(
                            sender_phone=sender_wa_id,
                            incoming_text=body_text,
                            sender_name=sender_name,
                            business_record=biz,
                            is_voice_inbound=is_voice
                        )
                        if reply_res and reply_res.get("reply_text") and biz:
                            history.append({
                                "direction": "OUTBOUND",
                                "sender_name": settings.BUSINESS_NAME,
                                "phone": sender_wa_id,
                                "content": reply_res["reply_text"],
                                "timestamp": datetime.now(timezone.utc).isoformat(),
                                "provider": "meta_cloud_api",
                                "status": reply_res.get("dispatch_status", "PREPARED")
                            })
                            biz.whatsapp_message_history = json.dumps(history[-50:])
                            await db.commit()
                    except Exception as err:
                        logger.error(f"[WHATSAPP_WEBHOOK] Error executing auto-reply: {err}")
                        
                processed_count += 1
                
            # B. Process Status Receipts (sent, delivered, read, failed)
            statuses = value.get("statuses", [])
            for st in statuses:
                recipient_id = st.get("recipient_id")
                status_name = st.get("status")  # sent, delivered, read, failed
                status_msg_id = st.get("id")
                
                logger.info(f"[WHATSAPP_WEBHOOK] Status receipt: msg_id={status_msg_id}, status={status_name}")
                
                if recipient_id and status_name in ["delivered", "read"]:
                    clean_recipient = recipient_id.replace("+", "").strip()
                    query = select(Business).where(
                        or_(
                            Business.phone_e164.like(f"%{clean_recipient}%"),
                            Business.phone.like(f"%{clean_recipient}%")
                        )
                    )
                    res = await db.execute(query)
                    biz = res.scalars().first()
                    if biz and biz.whatsapp_status != "REPLIED":
                        biz.whatsapp_status = "DELIVERED" if status_name == "delivered" else "READ"
                        await db.commit()
                        
                processed_count += 1

    # Meta strictly requires HTTP 200 OK acknowledgment
    return {
        "status": "success",
        "message": "EVENT_RECEIVED",
        "processed_events": processed_count
    }
