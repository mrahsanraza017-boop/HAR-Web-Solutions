import time
import asyncio
import pytest
from app.database import get_db, init_db
from app.services.sync_service import sync_service
from app.services.conversation_agent import conversation_agent

def test_conversation_agent_intent_classification():
    # Test heuristic intent classifications
    intent, conf, is_obj, action, handoff = conversation_agent.classify_intent_rule_based(
        "How much does a starter business website cost?"
    )
    assert intent == "ASKING_PRICING"
    assert is_obj is False
    assert action == "SEND_PRICING_DETAILS"

    intent, conf, is_obj, action, handoff = conversation_agent.classify_intent_rule_based(
        "We already have a web designer who built our website last year."
    )
    assert intent == "OBJECTION_ALREADY_HAVE_SITE"
    assert is_obj is True

    intent, conf, is_obj, action, handoff = conversation_agent.classify_intent_rule_based(
        "I need to speak with a real person or manager right now."
    )
    assert handoff is True

    intent, conf, is_obj, action, handoff = conversation_agent.classify_intent_rule_based(
        "Do you have some portfolio examples of previous websites you built?"
    )
    assert intent == "ASKING_PORTFOLIO"

def test_conversation_inbound_processing_and_thread():
    async def _test():
        await init_db()
        unique_prospect_id = int(time.time() * 1000) % 10000000 + 6000
        suffix = f"{unique_prospect_id % 900000 + 100000:06d}"
        unique_phone = f"+447400{suffix}"

        lead_data = {
            "source_prospect_id": unique_prospect_id,
            "business_name": f"Bright Smile Dental #{unique_prospect_id}",
            "category_name": "Dentist",
            "city": "Manchester",
            "country_code": "GB",
            "country_name": "United Kingdom",
            "phone": unique_phone,
            "website_url": None,
            "lead_score": 85,
            "opportunity_summary": "Active local clinic missing custom booking page."
        }

        async for db in get_db():
            # 1. Import lead
            res = await sync_service.import_manual_lead(db, lead_data)
            assert res["success"] is True
            lead_id = res["lead_id"]

            # 2. Process customer reply
            inbound_text = "Hi, how much do you charge for a business website?"
            result = await conversation_agent.record_inbound_and_generate_reply(
                db, lead_id=lead_id, customer_message_text=inbound_text
            )

            assert result["lead_id"] == lead_id
            assert result["detected_intent"] == "ASKING_PRICING"
            assert "$80" in result["suggested_reply"]
            assert result["reply_wa_link"].startswith("https://wa.me/")
            assert "447400" in result["reply_wa_link"]

            # 3. Verify conversation thread contains the message
            thread = await conversation_agent.list_thread(db, lead_id=lead_id)
            assert thread["total_messages"] >= 1
            assert thread["messages"][0]["content"] == inbound_text
            assert thread["messages"][0]["direction"] == "INBOUND"
            break

    asyncio.run(_test())
