import pytest
from app.core.scoring import calculate_lead_score

def test_high_priority_lead_score():
    score, tier, is_qual, breakdown = calculate_lead_score(
        website_status="NO_WEBSITE",
        operating_status="OPERATIONAL",
        phone="+1 555-019-2831",
        email="contact@dentalpros.com",
        has_social=True,
        rating=4.8,
        review_count=42,
        category_id="dental",
        has_opportunity=True
    )
    # Expected breakdown:
    # no_independent_website: 30
    # active_business_listing: 10
    # public_business_phone: 10
    # public_business_email: 10
    # active_social_presence: 10
    # genuine_customer_reviews: 10
    # strong_service_offering: 10
    # competitor_market_pressure: 5
    # clear_website_opportunity: 5
    # Total: 100
    assert score == 100
    assert tier == "HIGH_PRIORITY"
    assert is_qual is True
    assert breakdown["no_independent_website"] == 30

def test_social_only_lead():
    score, tier, is_qual, breakdown = calculate_lead_score(
        website_status="SOCIAL_MEDIA_ONLY",
        operating_status="OPERATIONAL",
        phone="+44 20 7946 0991",
        email=None,
        has_social=True,
        rating=4.2,
        review_count=15,
        category_id="roofing",
        has_opportunity=True
    )
    # 25 (social only) + 10 (active) + 10 (phone) + 0 (email) + 10 (social) + 10 (reviews) + 10 (service) + 5 (market) + 5 (opportunity) = 85
    assert score == 85
    assert tier == "HIGH_PRIORITY"
    assert is_qual is True

def test_existing_website_disqualifies():
    score, tier, is_qual, breakdown = calculate_lead_score(
        website_status="WEBSITE_FOUND",
        operating_status="OPERATIONAL",
        phone="+1 555-123-4567",
        email="info@roofing.com",
        has_social=True,
        rating=4.9,
        review_count=50,
        category_id="roofing",
        has_opportunity=False
    )
    # Should not qualify as prospect since an active website already exists
    assert is_qual is False
    assert breakdown["existing_website"] == 0

