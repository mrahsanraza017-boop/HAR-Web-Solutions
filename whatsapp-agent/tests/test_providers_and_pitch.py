import asyncio
import pytest
from app.providers.direct_wame_provider import DirectWaMeProvider
from app.providers.meta_cloud_provider import MetaWhatsAppCloudProvider
from app.services.ai_message_generator import AIMessageGenerator

def test_direct_wame_provider():
    provider = DirectWaMeProvider()
    clean = provider.clean_phone_digits("+1 (555) 234-5678")
    assert clean == "15552345678"

    link = provider.generate_chat_link("+44 7400 123456", "Hello from HAR Web Solutions! 👋")
    assert link.startswith("https://wa.me/447400123456?text=")
    assert "HAR" in link

    async def _test_send():
        res = await provider.send_message("+15552345678", "Testing Pitch")
        assert res["success"] is True
        assert res["status"] == "PENDING_MANUAL_SEND"
        assert res["auto_transmitted"] is False
        assert "wa_link" in res

    asyncio.run(_test_send())

def test_meta_cloud_provider_disabled_default():
    provider = MetaWhatsAppCloudProvider()
    
    async def _test_meta():
        status = await provider.check_status()
        assert status["is_active"] is False
        assert status["is_healthy"] is False

        res = await provider.send_message("+15552345678", "Should fail")
        assert res["success"] is False
        assert "disabled" in res["error"].lower()

    asyncio.run(_test_meta())

def test_ai_message_generator_fallback_styles():
    generator = AIMessageGenerator()
    lead_dict = {
        "business_name": "Apex Dental Clinic",
        "city": "Austin",
        "category_name": "Dentist",
        "country_name": "United States",
        "opportunity_summary": "Missing official website.",
        "lead_score": 85
    }

    styles = ["consultative", "professional", "friendly", "concise"]
    for s in styles:
        pitch = generator.generate_fallback_pitch(lead_dict, s)
        assert "Apex Dental Clinic" in pitch
        assert "Austin" in pitch
        assert "$80" in pitch
        assert "HAR Web Solutions" in pitch or "HAR" in pitch

def test_ai_message_generator_pitch():
    generator = AIMessageGenerator()
    lead_dict = {
        "business_name": "Zenith Plumbing",
        "city": "Denver",
        "category_name": "Plumber",
        "country_name": "United States",
        "opportunity_summary": "High review count but zero online booking website.",
        "lead_score": 90
    }

    async def _test_gen():
        success, pitch, tokens = await generator.generate_pitch(lead_dict, pitch_style="friendly")
        assert success is True
        assert len(pitch) > 30
        assert "Zenith Plumbing" in pitch

    asyncio.run(_test_gen())
