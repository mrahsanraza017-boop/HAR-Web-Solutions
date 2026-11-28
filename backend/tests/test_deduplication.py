import pytest
from app.services.deduplication import normalize_name, normalize_phone

def test_normalize_name():
    assert normalize_name("Apex Roofing LLC") == "apex roofing"
    assert normalize_name("Smith & Sons Plumbing, Inc.") == "smith sons plumbing"
    assert normalize_name("Müller Dachdeckerei GmbH") == "m ller dachdeckerei"
    assert normalize_name("Bright Smile Dental Clinic Ltd.") == "bright smile dental clinic"

def test_normalize_phone():
    assert normalize_phone("+1 (555) 234-5678") == "552345678"
    assert normalize_phone("020 7946 0192") == "079460192"
    assert normalize_phone("123") is None
