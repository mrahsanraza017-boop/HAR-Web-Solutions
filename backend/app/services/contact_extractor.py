import re
from typing import Dict, Any, Optional
from urllib.parse import urlparse

# Strict email regex to capture standard business email addresses
EMAIL_REGEX = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')
PHONE_REGEX = re.compile(r'(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,5}')

# Image / binary extensions to avoid false email matches like image@2x.png
INVALID_EMAIL_EXTS = ('.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.css', '.js', '.ico')

def extract_clean_email(text: str) -> Optional[str]:
    """Find and validate a real business email in text, excluding asset noise"""
    if not text:
        return None
    matches = EMAIL_REGEX.findall(text)
    for m in matches:
        m_lower = m.lower()
        if any(m_lower.endswith(ext) for ext in INVALID_EMAIL_EXTS):
            continue
        # Exclude common placeholder / system domains
        if any(d in m_lower for d in ["example.com", "domain.com", "test.com", "sentry.io", "wixpress.com", "wordpress.org"]):
            continue
        return m_lower
    return None

def extract_social_links(urls_or_text: list[str] | str) -> Dict[str, Optional[str]]:
    """Identify official Facebook, Instagram, LinkedIn profiles from candidate URLs or text"""
    socials: Dict[str, Optional[str]] = {
        "facebook_url": None,
        "instagram_url": None,
        "linkedin_url": None
    }
    candidates = []
    if isinstance(urls_or_text, str):
        candidates = re.findall(r'https?://[^\s<>"]+', urls_or_text)
    elif isinstance(urls_or_text, list):
        candidates = urls_or_text

    for url in candidates:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        path = parsed.path.lower()
        
        # Check facebook
        if ("facebook.com" in domain or "fb.com" in domain) and not socials["facebook_url"]:
            # filter out sharer / login / help links
            if not any(x in path for x in ["/sharer", "/share.php", "/login", "/help", "/policies"]):
                socials["facebook_url"] = url
                
        # Check instagram
        elif "instagram.com" in domain and not socials["instagram_url"]:
            if not any(x in path for x in ["/p/", "/explore/", "/accounts/", "/legal/"]):
                socials["instagram_url"] = url
                
        # Check linkedin
        elif "linkedin.com" in domain and not socials["linkedin_url"]:
            if "/company/" in path or "/in/" in path:
                socials["linkedin_url"] = url

    return socials

def sanitize_phone(phone_str: Optional[str]) -> Optional[str]:
    """Format and clean a public phone number"""
    if not phone_str:
        return None
    cleaned = phone_str.strip()
    # Ensure minimum digits
    digits = re.sub(r'\D', '', cleaned)
    if len(digits) < 7 or len(digits) > 16:
        return None
    return cleaned

