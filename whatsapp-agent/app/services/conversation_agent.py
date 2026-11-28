import re
import json
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional, Tuple
import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload

from app.config import settings
from app.models import WhatsAppLead, WhatsAppContact, WhatsAppConversation, WhatsAppMessage, WhatsAppActivityLog
from app.services.ai_message_generator import resolve_ai_credentials
from app.providers import direct_wame_provider

logger = logging.getLogger("conversation_agent")

def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)

# 11 Specified Intent Classes
INTENT_CLASSES = [
    "INTERESTED",
    "NOT_INTERESTED",
    "ASKING_PRICING",
    "ASKING_PORTFOLIO",
    "ASKING_SERVICES",
    "OBJECTION_PRICE",
    "OBJECTION_ALREADY_HAVE_SITE",
    "OBJECTION_NOT_NOW",
    "SCHEDULE_CALL",
    "NEUTRAL_QUERY",
    "OTHER"
]

FALLBACK_REPLIES = {
    "ASKING_PRICING": (
        "Great question! Our modern business website packages start from just $80. "
        "All our packages exclude recurring hosting fees so you maintain 100% direct ownership of your domain and server with zero lock-in. "
        "Would you like me to share a breakdown of what's included in the starter package?"
    ),
    "ASKING_PORTFOLIO": (
        "We'd love to share our recent client work! You can explore our live portfolio and interactive project walkthroughs at harwebsolutions.com/projects. "
        "We can also assemble a free 2-minute visual preview tailored specifically to your business."
    ),
    "ASKING_SERVICES": (
        "At HAR Web Solutions, we build high-converting business websites, custom e-commerce stores, sub-350ms customer service AI chatbots, and automated lead capture systems. "
        "Are you primarily looking to launch a new website, or upgrade an existing platform?"
    ),
    "INTERESTED": (
        "That's wonderful to hear! We can design a tailored website concept for your business. "
        "Would you prefer a quick 10-minute Google Meet strategy call, or would you like us to send a preview mockup link right here?"
    ),
    "NOT_INTERESTED": (
        "Understood completely! Thank you for your time, and we wish your business continued success. "
        "Feel free to reach out anytime if your digital needs evolve in the future!"
    ),
    "OBJECTION_PRICE": (
        "We completely respect budget considerations. That's why our custom website solutions start at an accessible $80 entry point without recurring hosting markups. "
        "You get a complete, modern online presence without enterprise price tags. Would you like to review our $80 scope?"
    ),
    "OBJECTION_ALREADY_HAVE_SITE": (
        "Thanks for letting us know! If your current site is already driving consistent new customers, that's fantastic. "
        "If you ever need speed optimization, an integrated AI chatbot, or a design refresh down the road, we're always here to help."
    ),
    "OBJECTION_NOT_NOW": (
        "Totally understand—timing is everything when running a busy operation. "
        "May I check back in with you in a few weeks to see if priorities have opened up?"
    ),
    "SCHEDULE_CALL": (
        "Fantastic! You can pick any date and time that suits your schedule on our direct Google Meet calendar: "
        "harwebsolutions.com/book-call. Looking forward to speaking!"
    ),
    "NEUTRAL_QUERY": (
        "Thanks for your reply! At HAR Web Solutions, we help businesses establish credible, high-converting digital storefronts starting at $80. "
        "How can we best assist your business today?"
    ),
    "OTHER": (
        "Thank you for reaching out! A specialist from HAR Web Solutions will review your message shortly and follow up."
    )
}

class ConversationAgent:
    """
    Intelligent Assistant for WhatsApp conversations.
    Performs intent recognition, objection handling, response synthesis, and human handoff routing.
    """

    def classify_intent_rule_based(self, text: str) -> Tuple[str, float, bool, str, bool]:
        """
        Fast, robust heuristic classifier when external LLM is offline or unconfigured.
        Returns: (intent, confidence, is_objection, recommended_action, requires_human_handoff)
        """
        lower = text.lower().strip()

        # Human handoff cues
        if any(w in lower for w in ["speak to human", "real person", "call me now", "manager", "complaint", "lawyer", "legal"]):
            return "OTHER", 0.95, False, "HANDOFF_TO_HUMAN", True

        # Not interested
        if any(w in lower for w in ["not interested", "stop", "unsubscribe", "remove me", "don't message", "no thanks", "no thank you"]):
            return "NOT_INTERESTED", 0.95, False, "CLOSE_OR_ARCHIVE", False

        # Schedule call
        if any(w in lower for w in ["book a call", "schedule", "calendar", "google meet", "zoom", "call tomorrow", "time slot"]):
            return "SCHEDULE_CALL", 0.90, False, "SEND_CALENDLY_OR_MEET_LINK", False

        # Price objection
        if any(w in lower for w in ["too expensive", "can't afford", "costly", "cheaper", "out of budget", "discount", "price high"]):
            return "OBJECTION_PRICE", 0.85, True, "HANDLE_PRICE_OBJECTION", False

        # Already have website
        if any(w in lower for w in ["already have a website", "already have site", "have a web designer", "built one myself", "already got one"]):
            return "OBJECTION_ALREADY_HAVE_SITE", 0.90, True, "POLITE_ACKNOWLEDGMENT_OFFER_AI_OR_REDESIGN", False

        # Not now
        if any(w in lower for w in ["not right now", "maybe later", "busy right now", "next month", "after holidays", "check back"]):
            return "OBJECTION_NOT_NOW", 0.85, True, "SCHEDULE_FUTURE_FOLLOWUP", False

        # Pricing inquiry
        if any(w in lower for w in ["how much", "price", "pricing", "cost", "rates", "package", "fee", "$", "quote"]):
            return "ASKING_PRICING", 0.92, False, "SEND_PRICING_DETAILS", False

        # Portfolio inquiry
        if any(w in lower for w in ["portfolio", "examples", "samples", "previous work", "case studies", "show me your work", "demo"]):
            return "ASKING_PORTFOLIO", 0.90, False, "SEND_PORTFOLIO_LINK", False

        # Services inquiry
        if any(w in lower for w in ["what do you do", "services", "what do you offer", "can you do", "features"]):
            return "ASKING_SERVICES", 0.88, False, "SEND_SERVICES_OVERVIEW", False

        # Interest
        if any(w in lower for w in ["interested", "yes", "sure", "tell me more", "sounds good", "send details", "ok", "okay", "send mockup"]):
            return "INTERESTED", 0.85, False, "PROPOSE_MEET_OR_MOCKUP", False

        return "NEUTRAL_QUERY", 0.60, False, "CONTINUE_CONVERSATION", False

    async def analyze_inbound_message(
        self,
        customer_message: str,
        lead_dict: Dict[str, Any],
        recent_history: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """
        Analyzes customer message with AI or rule-based fallback.
        Generates contextual reply, intent, objection tag, and action recommendation.
        """
        # Default rule-based baseline
        intent, conf, is_obj, action, handoff = self.classify_intent_rule_based(customer_message)
        suggested_reply = FALLBACK_REPLIES.get(intent, FALLBACK_REPLIES["OTHER"])

        api_key, provider_type = resolve_ai_credentials()
        if not api_key:
            return {
                "detected_intent": intent,
                "confidence": conf,
                "is_objection": is_obj,
                "suggested_reply": suggested_reply,
                "recommended_sales_action": action,
                "requires_human_handoff": handoff
            }

        # Format prompt for live LLM
        prompt = (
            f"You are the senior sales assistant for HAR Web Solutions, founded by Hafiz Ahmad Raza.\n"
            f"Company Services: High-converting business websites starting at $80 (all plans exclude hosting so client owns server), "
            f"sub-350ms AI Chatbots, AI voice receptionists, and lead generation workflows.\n"
            f"Lead: {lead_dict.get('business_name')} in {lead_dict.get('city')}, {lead_dict.get('country_name')}.\n"
            f"Customer Inbound WhatsApp Message: \"{customer_message}\"\n\n"
            f"MULTILINGUAL INSTRUCTION: Automatically detect the language of the customer's message (e.g. English, Urdu, Arabic, Spanish, French, German, Hindi, etc.) and generate suggested_reply in that EXACT SAME language!\n\n"
            f"Classify intent into one of: {', '.join(INTENT_CLASSES)}.\n"
            f"Determine if it is an objection (true/false).\n"
            f"Provide a natural, respectful, professional WhatsApp reply (under 60 words, friendly tone, no aggressive selling).\n"
            f"Recommend next sales action.\n"
            f"Flag if human handoff is strictly needed (true/false).\n\n"
            f"Respond STRICTLY in JSON with keys:\n"
            f'{{"detected_intent": "...", "confidence": 0.95, "is_objection": false, "suggested_reply": "...", "recommended_sales_action": "...", "requires_human_handoff": false}}'
        )

        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                if provider_type in ["groq", "openai", "openrouter"]:
                    endpoint = (
                        "https://api.groq.com/openai/v1/chat/completions" if provider_type == "groq"
                        else "https://openrouter.ai/api/v1/chat/completions" if provider_type == "openrouter"
                        else "https://api.openai.com/v1/chat/completions"
                    )
                    model = settings.AI_MODEL
                    res = await client.post(
                        endpoint,
                        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                        json={
                            "model": model,
                            "messages": [{"role": "user", "content": prompt}],
                            "temperature": 0.3
                        }
                    )
                    if res.status_code == 200:
                        content = res.json()["choices"][0]["message"]["content"]
                        # Extract JSON block
                        m = re.search(r"\{.*\}", content, re.DOTALL)
                        if m:
                            parsed = json.loads(m.group(0))
                            return {
                                "detected_intent": parsed.get("detected_intent", intent),
                                "confidence": float(parsed.get("confidence", 0.9)),
                                "is_objection": bool(parsed.get("is_objection", is_obj)),
                                "suggested_reply": parsed.get("suggested_reply", suggested_reply),
                                "recommended_sales_action": parsed.get("recommended_sales_action", action),
                                "requires_human_handoff": bool(parsed.get("requires_human_handoff", handoff))
                            }
        except Exception as e:
            logger.warning(f"Live AI analysis failed ({e}), falling back to heuristic engine.")

        return {
            "detected_intent": intent,
            "confidence": conf,
            "is_objection": is_obj,
            "suggested_reply": suggested_reply,
            "recommended_sales_action": action,
            "requires_human_handoff": handoff
        }

    async def record_inbound_and_generate_reply(
        self,
        db: AsyncSession,
        lead_id: int,
        customer_message_text: str
    ) -> Dict[str, Any]:
        """
        Processes inbound customer message:
        1. Logs inbound WhatsAppMessage.
        2. Analyzes customer intent & objections.
        3. Generates recommended response and 1-click wa.me dispatch link.
        4. Updates WhatsAppConversation status.
        """
        lead_query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact)).where(WhatsAppLead.id == lead_id)
        lead = await db.scalar(lead_query)
        if not lead:
            raise ValueError(f"Lead #{lead_id} not found.")

        contact_id = lead.contact.id if lead.contact else 0
        phone_e164 = lead.contact.phone_e164 if lead.contact else ""
        now = utcnow()

        # 1. Log Inbound Message
        inbound_msg = WhatsAppMessage(
            lead_id=lead.id,
            contact_id=contact_id,
            direction="INBOUND",
            message_type="CUSTOMER_REPLY",
            content=customer_message_text.strip(),
            provider_used="manual_entry",
            status="RECEIVED",
            created_at=now
        )
        db.add(inbound_msg)

        # 2. Analyze intent
        analysis = await self.analyze_inbound_message(
            customer_message=customer_message_text,
            lead_dict={
                "business_name": lead.business_name,
                "city": lead.city,
                "country_name": lead.country_name,
                "category_name": lead.category_name
            },
            recent_history=[]
        )

        # 3. Update Conversation record
        conv = await db.scalar(select(WhatsAppConversation).where(WhatsAppConversation.lead_id == lead.id))
        conv_status = "HUMAN_HANDOFF" if analysis["requires_human_handoff"] else "ACTIVE"
        if not conv:
            conv = WhatsAppConversation(
                lead_id=lead.id,
                contact_id=contact_id,
                status=conv_status,
                last_customer_intent=analysis["detected_intent"],
                intent_confidence=analysis["confidence"],
                last_message_at=now,
                total_messages=1,
                created_at=now,
                updated_at=now
            )
            db.add(conv)
        else:
            conv.status = conv_status
            conv.last_customer_intent = analysis["detected_intent"]
            conv.intent_confidence = analysis["confidence"]
            conv.last_message_at = now
            conv.total_messages = (conv.total_messages or 0) + 1
            conv.updated_at = now

        # 4. Generate 1-click wa.me link for proposed reply
        reply_wa_link = direct_wame_provider.generate_chat_link(phone_e164, analysis["suggested_reply"]) if phone_e164 else ""

        # 5. Activity log
        log = WhatsAppActivityLog(
            lead_id=lead.id,
            action_type="INBOUND_MESSAGE_PROCESSED",
            description=f"Inbound message processed. Intent: {analysis['detected_intent']} (Confidence: {analysis['confidence']:.2f})",
            created_at=now
        )
        db.add(log)

        await db.commit()

        return {
            "lead_id": lead.id,
            "business_name": lead.business_name,
            "phone_e164": phone_e164,
            "inbound_message": customer_message_text,
            "detected_intent": analysis["detected_intent"],
            "confidence": analysis["confidence"],
            "is_objection": analysis["is_objection"],
            "suggested_reply": analysis["suggested_reply"],
            "recommended_sales_action": analysis["recommended_sales_action"],
            "requires_human_handoff": analysis["requires_human_handoff"],
            "reply_wa_link": reply_wa_link
        }

    async def list_thread(
        self,
        db: AsyncSession,
        lead_id: int
    ) -> Dict[str, Any]:
        """Fetches complete chronological conversation thread for a lead."""
        lead_query = select(WhatsAppLead).options(selectinload(WhatsAppLead.contact)).where(WhatsAppLead.id == lead_id)
        lead = await db.scalar(lead_query)
        if not lead:
            raise ValueError(f"Lead #{lead_id} not found.")

        conv = await db.scalar(select(WhatsAppConversation).where(WhatsAppConversation.lead_id == lead_id))
        msg_query = select(WhatsAppMessage).where(WhatsAppMessage.lead_id == lead_id).order_by(WhatsAppMessage.created_at.asc())
        messages = (await db.scalars(msg_query)).all()

        return {
            "id": conv.id if conv else 0,
            "lead_id": lead.id,
            "contact_id": lead.contact.id if lead.contact else 0,
            "business_name": lead.business_name,
            "phone_e164": lead.contact.phone_e164 if lead.contact else "",
            "status": conv.status if conv else "NEW",
            "last_customer_intent": conv.last_customer_intent if conv else None,
            "intent_confidence": conv.intent_confidence if conv else 0.0,
            "notes": conv.notes if conv else None,
            "last_message_at": conv.last_message_at if conv else None,
            "total_messages": len(messages),
            "messages": [
                {
                    "id": m.id,
                    "direction": m.direction,
                    "message_type": m.message_type,
                    "content": m.content,
                    "provider_used": m.provider_used,
                    "status": m.status,
                    "created_at": m.created_at
                }
                for m in messages
            ]
        }

conversation_agent = ConversationAgent()
