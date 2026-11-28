import re
import logging
from typing import Dict, Any, Optional
import phonenumbers
from phonenumbers import PhoneNumberType, PhoneNumberFormat, carrier

logger = logging.getLogger("phone_normalizer")

# Mapping phonenumbers line type enum to canonical string
LINE_TYPE_MAP = {
    PhoneNumberType.MOBILE: "MOBILE",
    PhoneNumberType.FIXED_LINE: "FIXED_LINE",
    PhoneNumberType.FIXED_LINE_OR_MOBILE: "FIXED_LINE_OR_MOBILE",
    PhoneNumberType.TOLL_FREE: "TOLL_FREE",
    PhoneNumberType.PREMIUM_RATE: "PREMIUM_RATE",
    PhoneNumberType.SHARED_COST: "SHARED_COST",
    PhoneNumberType.VOIP: "VOIP",
    PhoneNumberType.PERSONAL_NUMBER: "PERSONAL_NUMBER",
    PhoneNumberType.PAGER: "PAGER",
    PhoneNumberType.UAN: "UAN",
    PhoneNumberType.VOICEMAIL: "VOICEMAIL",
    PhoneNumberType.UNKNOWN: "UNKNOWN",
}

# Country code alias normalization to ISO 3166-1 alpha-2
COUNTRY_ISO_MAP = {
    "UK": "GB",
    "UAE": "AE",
    "USA": "US",
    "AUSTRALIA": "AU",
    "GERMANY": "DE",
    "CANADA": "CA",
    "PAKISTAN": "PK"
}

def normalize_country_iso(raw_country: Optional[str]) -> str:
    """Standardizes 2-letter ISO country code."""
    if not raw_country:
        return "US"
    code = raw_country.strip().upper()
    return COUNTRY_ISO_MAP.get(code, code if len(code) == 2 else "US")

def normalize_and_validate_phone(
    raw_phone: Optional[str],
    default_country: str = "US"
) -> Dict[str, Any]:
    """
    Normalizes a raw phone number into standard international E.164 format.
    Never assumes WhatsApp registration without provider confirmation.
    
    Returns:
        {
            "is_valid": bool,
            "raw_phone": str,
            "phone_e164": Optional[str],
            "country_iso": str,
            "line_type": str,      # MOBILE, FIXED_LINE, VOIP, UNKNOWN
            "carrier_name": Optional[str],
            "is_whatsapp_capable": bool,
            "rejection_reason": Optional[str]
        }
    """
    if not raw_phone:
        return {
            "is_valid": False,
            "raw_phone": "",
            "phone_e164": None,
            "country_iso": normalize_country_iso(default_country),
            "line_type": "UNKNOWN",
            "carrier_name": None,
            "is_whatsapp_capable": False,
            "rejection_reason": "No phone number provided"
        }

    raw_clean = raw_phone.strip()
    iso_code = normalize_country_iso(default_country)

    try:
        # 1. Attempt parsing with provided default country
        num_obj = phonenumbers.parse(raw_clean, iso_code)
        is_possible = phonenumbers.is_possible_number(num_obj)
        is_valid = phonenumbers.is_valid_number(num_obj)

        # 2. Fallback: if user provided international +prefix, parse without default country
        if not is_valid and raw_clean.startswith("+"):
            num_obj = phonenumbers.parse(raw_clean, None)
            is_valid = phonenumbers.is_valid_number(num_obj)
            is_possible = phonenumbers.is_possible_number(num_obj)

        if not is_valid:
            return {
                "is_valid": False,
                "raw_phone": raw_clean,
                "phone_e164": None,
                "country_iso": iso_code,
                "line_type": "UNKNOWN",
                "carrier_name": None,
                "is_whatsapp_capable": False,
                "rejection_reason": "Failed international phone number validation" if is_possible else "Invalid length or prefix for country"
            }

        # Format to strict E.164 (e.g., +13055550199)
        e164 = phonenumbers.format_number(num_obj, PhoneNumberFormat.E164)
        
        # Detect line type
        type_enum = phonenumbers.number_type(num_obj)
        line_type = LINE_TYPE_MAP.get(type_enum, "UNKNOWN")
        
        # Detect carrier if available
        carrier_name = carrier.name_for_number(num_obj, "en") or None
        
        # Identify detected country from parsed object
        region_code = phonenumbers.region_code_for_number(num_obj) or iso_code
        if region_code in ["GG", "JE", "IM"] and iso_code == "GB":
            region_code = "GB"

        # Landlines in US/UK/etc. cannot receive WhatsApp unless converted via landline WhatsApp Business
        # Mobile, VoIP and Unknown with valid E.164 are eligible for outreach
        is_capable = line_type in ["MOBILE", "FIXED_LINE_OR_MOBILE", "VOIP", "UNKNOWN"]

        return {
            "is_valid": True,
            "raw_phone": raw_clean,
            "phone_e164": e164,
            "country_iso": region_code.upper(),
            "line_type": line_type,
            "carrier_name": carrier_name,
            "is_whatsapp_capable": is_capable,
            "rejection_reason": None if is_capable else f"Line type is {line_type}; mobile line preferred for instant messaging"
        }

    except phonenumbers.NumberParseException as e:
        return {
            "is_valid": False,
            "raw_phone": raw_clean,
            "phone_e164": None,
            "country_iso": iso_code,
            "line_type": "UNKNOWN",
            "carrier_name": None,
            "is_whatsapp_capable": False,
            "rejection_reason": f"Number parse error: {str(e)}"
        }
    except Exception as e:
        return {
            "is_valid": False,
            "raw_phone": raw_clean,
            "phone_e164": None,
            "country_iso": iso_code,
            "line_type": "UNKNOWN",
            "carrier_name": None,
            "is_whatsapp_capable": False,
            "rejection_reason": f"Unexpected validation error: {str(e)}"
        }
