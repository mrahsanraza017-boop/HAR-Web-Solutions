import pytest
from app.services.verification import is_social_domain, is_directory_domain, clean_url

def test_social_domain_detection():
    assert is_social_domain("https://www.facebook.com/apexroofinghouston") is True
    assert is_social_domain("https://instagram.com/dentalcare_uk") is True
    assert is_social_domain("https://linkedin.com/company/solartech") is True
    assert is_social_domain("https://www.customroofingtexas.com") is False

def test_directory_domain_detection():
    assert is_directory_domain("https://www.yelp.com/biz/smith-plumbing") is True
    assert is_directory_domain("https://www.yellowpages.com/houston-tx/mip/apex-roofing") is True
    assert is_directory_domain("https://www.gelbeseiten.de/branchen/dachdecker") is True
    assert is_directory_domain("https://www.checkatrade.com/trades/plumberlondon") is True
    assert is_directory_domain("https://independent-clinic.de") is False

def test_clean_url():
    assert clean_url("example.com") == "https://example.com"
    assert clean_url("http://example.com") == "http://example.com"
    assert clean_url("   https://domain.com/path  ") == "https://domain.com/path"

