import pytest
from app.services.verification import (
    is_social_domain,
    is_directory_domain,
    clean_url,
    WebsiteVerificationEngine,
    _tokenize_business,
)

def test_social_domain_detection():
    assert is_social_domain("https://www.facebook.com/apexroofinghouston") is True
    assert is_social_domain("https://instagram.com/dentalcare_uk") is True
    assert is_social_domain("https://linkedin.com/company/solartech") is True
    assert is_social_domain("https://x.com/localplumber") is True
    assert is_social_domain("https://fb.com/localroofer") is True
    # Regression tests: domains ending in *x.com or *fb.com must NEVER match x.com/fb.com
    assert is_social_domain("https://www.customroofingtexas.com") is False
    assert is_social_domain("https://www.premiumautomotivetx.com/") is False
    assert is_social_domain("https://sunshineroofingtx.com/") is False
    assert is_social_domain("https://www.yesautofix.com/") is False
    assert is_social_domain("https://solarmatrix.com") is False
    assert is_social_domain("https://abcfb.com") is False

def test_directory_domain_detection():
    assert is_directory_domain("https://www.yelp.com/biz/smith-plumbing") is True
    assert is_directory_domain("https://www.yellowpages.com/houston-tx/mip/apex-roofing") is True
    assert is_directory_domain("https://www.gelbeseiten.de/branchen/dachdecker") is True
    assert is_directory_domain("https://www.checkatrade.com/trades/plumberlondon") is True
    assert is_directory_domain("https://independent-clinic.de") is False
    assert is_directory_domain("https://bellangi.com") is False

def test_business_tokenization_and_domain_matching():
    tokens = _tokenize_business("Aztec Contractor's Roofing & Construction", "Houston")
    assert "aztec" in tokens["brand"]
    assert "contractors" in tokens["all"]
    verifier = WebsiteVerificationEngine()
    assert verifier._result_matches_business(
        "Aztec Contractor's Roofing & Construction",
        "Houston",
        "https://aztec-contractors.com",
        "Aztec Contractors | Houston Roofing",
        ""
    ) is True
    # Regression: single-word brand Clearbit matching requires brand + niche/city match
    assert verifier._clearbit_matches_business("Tyloz", "Dubai", "Cleaning Companies", "TYLOZ CLEANING", "tylozcleaning.com") is True
    assert verifier._clearbit_matches_business("Apex Plumbing", "Chicago", "Plumbing Companies", "Apex Software Inc", "apex.com") is False

def test_clean_url():
    assert clean_url("example.com") == "https://example.com"
    assert clean_url("http://example.com") == "http://example.com"
    assert clean_url("   https://domain.com/path  ") == "https://domain.com/path"

