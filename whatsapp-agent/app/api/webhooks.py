import hmac
import hashlib
import json
import logging
import os
from datetime import datetime, timezone
from typing import Dict, Any, Optional

from fastapi import APIRouter, Depends, Request, Response, Query, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_

from app.config import settings
from app.database import get_db
from app.models import (
    WhatsAppLead,
    WhatsAppContact,
    WhatsAppConversation,
    WhatsAppMessage,
    WhatsAppActivityLog
)
from app.services.conversation_agent import conversation_agent

logger = logging.getLogger("whatsapp_agent_webhook")

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])

def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)

def get_active_verify_token() -> str:
    """Retrieves active WhatsApp Verify Token from environment or settings."""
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
    """Validates X-Hub-Signature-256 header."""
    secret = get_app_secret()
    if not secret:
        return True
    if not signature_header or not signature_header.startswith("sha256="):
        return False
    expected_hash = signature_header.split("sha256=", 1)[1].strip()
    computed_hash = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(computed_hash, expected_hash)

@router.get("/whatsapp")
async def verify_whatsapp_agent_webhook(
    hub_mode: Optional[str] = Query(None, alias="hub.mode"),
    hub_verify_token: Optional[str] = Query(None, alias="hub.verify_token"),
    hub_challenge: Optional[str] = Query(None, alias="hub.challenge"),
):
    """
    Independent WhatsApp Agent Webhook Verification Endpoint.
    Validates Meta challenge handshake with timing-attack safe comparison.
    """
    configured_token = get_active_verify_token()
    
    if hub_mode != "subscribe":
        logger.warning(f"[WA_AGENT_WEBHOOK] Verification rejected: invalid hub.mode='{hub_mode}'")
        return Response(content="Invalid hub.mode", media_type="text/plain", status_code=400)
        
    if not hub_verify_token or not hmac.compare_digest(hub_verify_token.strip(), configured_token):
        logger.warning("[WA_AGENT_WEBHOOK] Verification failed: Token mismatch.")
        return Response(content="Verification failed", media_type="text/plain", status_code=403)
        
    logger.info("[WA_AGENT_WEBHOOK] Handshake verified successfully with Meta.")
    return Response(content=str(hub_challenge or ""), media_type="text/plain", status_code=200)

@router.post("/whatsapp")
async def handle_whatsapp_agent_webhook(
    request: Request,
    x_hub_signature_256: Optional[str] = Header(None, alias="X-Hub-Signature-256"),
    db: AsyncSession = Depends(get_db)
):
    """
    Processes incoming Meta Cloud API webhook events.
    Ingests messages into WhatsAppConversation and WhatsAppMessage tables,
    classifies customer intent, and prepares draft suggestions without auto-sending.
    """
    raw_body = await request.body()
    
    if not verify_meta_signature(raw_body, x_hub_signature_256):
        logger.warning("[WA_AGENT_WEBHOOK] Rejected payload: Invalid X-Hub-Signature-256 signature.")
        return Response(content="Invalid signature", media_type="text/plain", status_code=403)
        
    try:
        payload = json.loads(raw_body.decode("utf-8")) if raw_body else {}
    except Exception as e:
        logger.error(f"[WA_AGENT_WEBHOOK] JSON parse error: {e}")
        return Response(content="Malformed JSON", media_type="text/plain", status_code=400)
        
    if payload.get("object") != "whatsapp_business_account":
        return {"status": "ignored", "reason": "Not a whatsapp_business_account object"}
        
    entries = payload.get("entry", [])
    processed_count = 0
    
    for entry in entries:
        changes = entry.get("changes", [])
        for change in changes:
            value = change.get("value", {})
            contacts_list = value.get("contacts", [])
            contact_names = {c.get("wa_id"): c.get("profile", {}).get("name") for c in contacts_list if c.get("wa_id")}
            
            # Process inbound messages
            messages = value.get("messages", [])
            for msg in messages:
                sender_wa_id = msg.get("from")
                msg_id = msg.get("id")
                msg_type = msg.get("type", "text")
                body_text = ""
                if msg_type == "text":
                    body_text = msg.get("text", {}).get("body", "")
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
                    
                if not sender_wa_id or not body_text:
                    continue
                    
                # Find matching contact by phone_e164
                clean_phone = sender_wa_id.replace("+", "").strip()
                query = select(WhatsAppContact).where(
                    WhatsAppContact.phone_e164.like(f"%{clean_phone}%")
                )
                contact = (await db.execute(query)).scalars().first()
                
                if contact:
                    # Record message
                    db_msg = WhatsAppMessage(
                        lead_id=contact.lead_id,
                        contact_id=contact.id,
                        direction="INBOUND",
                        message_type="MANUAL",
                        content=body_text,
                        provider_used="meta_cloud_api",
                        provider_message_id=msg_id,
                        status="DELIVERED",
                        created_at=datetime.now(timezone.utc).replace(tzinfo=None)
                    )
                    db.add(db_msg)
                    
                    # Update or create conversation thread
                    conv_query = select(WhatsAppConversation).where(WhatsAppConversation.lead_id == contact.lead_id)
                    conv = (await db.execute(conv_query)).scalars().first()
                    
                    intent, conf = conversation_agent.classify_intent(body_text)
                    if not conv:
                        conv = WhatsAppConversation(
                            lead_id=contact.lead_id,
                            contact_id=contact.id,
                            status="ACTIVE",
                            last_customer_intent=intent,
                            intent_confidence=conf,
                            total_messages=1,
                            unread_messages=1,
                            last_message_at=datetime.now(timezone.utc).replace(tzinfo=None)
                        )
                        db.add(conv)
                    else:
                        conv.status = "ACTIVE"
                        conv.last_customer_intent = intent
                        conv.intent_confidence = conf
                        conv.total_messages = (conv.total_messages or 0) + 1
                        conv.unread_messages = (conv.unread_messages or 0) + 1
                        conv.last_message_at = datetime.now(timezone.utc).replace(tzinfo=None)
                        
                    await db.commit()
                    logger.info(f"[WA_AGENT_WEBHOOK] Inbound message ingested for contact {contact.id}, Intent: {intent}")
                    
                processed_count += 1
                
    return {
        "status": "success",
        "message": "EVENT_RECEIVED",
        "processed_events": processed_count
    }
