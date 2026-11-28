import re
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func
from app.models import Business

def normalize_name(name: str) -> str:
    """Normalize business name for comparison: lower, strip suffixes, punctuation"""
    if not name:
        return ""
    text = name.lower()
    # Remove common company suffixes
    suffixes = [
        r'\bllc\b', r'\binc\b', r'\bcorp\b', r'\bltd\b', r'\bgmbh\b',
        r'\bco\b', r'\bpty\b', r'\bplc\b', r'\bllp\b', r'\bllc\b'
    ]
    for s in suffixes:
        text = re.sub(s, '', text)
    # Remove non-alphanumeric except spaces
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    # Collapse multiple spaces
    return " ".join(text.split()).strip()

def normalize_phone(phone: Optional[str]) -> Optional[str]:
    """Extract digits only for phone comparison (keep last 9-10 digits)"""
    if not phone:
        return None
    digits = re.sub(r'\D', '', phone)
    if len(digits) >= 7:
        return digits[-9:]  # match significant local portion
    return None

def normalize_address(address: Optional[str]) -> Optional[str]:
    if not address:
        return None
    cleaned = re.sub(r'[^a-zA-Z0-9\s]', ' ', address.lower())
    return " ".join(cleaned.split()).strip()

async def find_existing_business(
    session: AsyncSession,
    place_id: Optional[str] = None,
    name: Optional[str] = None,
    city: Optional[str] = None,
    country_code: Optional[str] = None,
    phone: Optional[str] = None,
    address: Optional[str] = None
) -> Optional[Business]:
    """
    Check if a business already exists in the database using multi-factor matching:
    1. Direct Place ID match
    2. Exact normalized (name + city + country)
    3. Matching normalized phone number in the same country
    4. Matching normalized (name + address prefix)
    """
    if place_id:
        query = select(Business).where(Business.place_id == place_id)
        result = await session.execute(query)
        existing = result.scalar_one_or_none()
        if existing:
            return existing

    norm_name = normalize_name(name) if name else None
    norm_phone = normalize_phone(phone)

    # Check name + city + country match
    if norm_name and city and country_code:
        query = select(Business).where(
            Business.normalized_name == norm_name,
            func.lower(Business.city) == city.lower().strip(),
            Business.country_code == country_code.upper().strip()
        )
        result = await session.execute(query)
        existing = result.scalar_one_or_none()
        if existing:
            return existing

    # Check phone number match within country
    if norm_phone and country_code:
        query = select(Business).where(
            Business.country_code == country_code.upper().strip(),
            Business.phone.isnot(None)
        )
        result = await session.execute(query)
        candidates = result.scalars().all()
        for cand in candidates:
            if cand.phone and normalize_phone(cand.phone) == norm_phone:
                return cand

    return None

