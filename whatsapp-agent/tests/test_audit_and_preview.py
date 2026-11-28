import asyncio
import pytest
from app.services.audit_service import website_audit_service

def test_website_audit_service_probe():
    async def _test():
        # Test audit on example.com
        res = await website_audit_service.audit_website("https://example.com")
        assert res["success"] is True
        assert 0 <= res["performance_score"] <= 100
        assert res["load_time_seconds"] >= 0
        assert "Performance:" in res["audit_summary"]
        assert len(res["pitch_hook"]) > 10

    asyncio.run(_test())

def test_preview_url_construction():
    from urllib.parse import quote_plus
    name = "Smile Bright Dental"
    city = "Dallas"
    cat = "Dentist"
    url = f"http://127.0.0.1:8000/preview?business={quote_plus(name)}&city={quote_plus(city)}&category={quote_plus(cat)}"
    assert "Smile+Bright+Dental" in url
    assert "Dallas" in url
    assert "Dentist" in url
