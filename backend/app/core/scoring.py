from typing import Dict, Any, Tuple

def calculate_lead_score(
    website_status: str,
    operating_status: str,
    phone: str | None,
    email: str | None,
    has_social: bool,
    rating: float,
    review_count: int,
    category_id: str,
    has_opportunity: bool = True
) -> Tuple[int, str, bool, Dict[str, int]]:
    """
    Calculate lead qualification score (0-100) based on verified signals.
    Returns:
        (total_score, tier, is_qualified, score_breakdown)
    """
    breakdown = {}
    total = 0

    # 1. No independent website verified (+30) or Social Media Only (+25)
    if website_status == "NO_WEBSITE":
        breakdown["no_independent_website"] = 30
        total += 30
    elif website_status == "SOCIAL_MEDIA_ONLY":
        breakdown["social_media_only"] = 25
        total += 25
    elif website_status == "UNCERTAIN":
        breakdown["uncertain_website"] = 5
        total += 5
    else:  # WEBSITE_FOUND
        breakdown["existing_website"] = 0

    # 2. Active business listing (+10)
    if operating_status in ["OPERATIONAL", "ACTIVE"]:
        breakdown["active_business_listing"] = 10
        total += 10
    else:
        breakdown["active_business_listing"] = 0

    # 3. Public business phone (+10)
    if phone and len(phone.strip()) >= 7:
        breakdown["public_business_phone"] = 10
        total += 10
    else:
        breakdown["public_business_phone"] = 0

    # 4. Public business email (+10)
    if email and "@" in email and "." in email:
        breakdown["public_business_email"] = 10
        total += 10
    else:
        breakdown["public_business_email"] = 0

    # 5. Active social media presence (+10)
    if has_social:
        breakdown["active_social_presence"] = 10
        total += 10
    else:
        breakdown["active_social_presence"] = 0

    # 6. Genuine customer reviews (+10)
    if review_count >= 3 and rating >= 3.0:
        breakdown["genuine_customer_reviews"] = 10
        total += 10
    elif review_count >= 1:
        breakdown["genuine_customer_reviews"] = 5
        total += 5
    else:
        breakdown["genuine_customer_reviews"] = 0

    # 7. Strong customer-facing service offering (+10)
    high_value_niches = {
        "roofing", "plumbing", "dental", "solar", "construction",
        "hvac", "real_estate", "landscaping", "auto_repair",
        "beauty_clinic", "interior_design", "cleaning"
    }
    if category_id in high_value_niches:
        breakdown["strong_service_offering"] = 10
        total += 10
    else:
        breakdown["strong_service_offering"] = 5
        total += 5

    # 8. Competitors have professional websites (+5)
    # In these primary niches, over 90% of established competitors run active websites
    if category_id in high_value_niches:
        breakdown["competitor_market_pressure"] = 5
        total += 5
    else:
        breakdown["competitor_market_pressure"] = 0

    # 9. Clear website opportunity identified (+5)
    if has_opportunity and website_status in ["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]:
        breakdown["clear_website_opportunity"] = 5
        total += 5
    else:
        breakdown["clear_website_opportunity"] = 0

    # Clamp total score between 0 and 100
    total = max(0, min(100, total))

    # Lead classifications:
    # 80–100: HIGH PRIORITY
    # 60–79: GOOD PROSPECT
    # 40–59: MODERATE PROSPECT
    # Below 40: LOW PRIORITY
    if total >= 80:
        tier = "HIGH_PRIORITY"
    elif total >= 60:
        tier = "GOOD_PROSPECT"
    elif total >= 40:
        tier = "MODERATE_PROSPECT"
    else:
        tier = "LOW_PRIORITY"

    # Qualification criteria: Only businesses without independent websites qualify for prospect list
    is_qualified = (website_status in ["NO_WEBSITE", "SOCIAL_MEDIA_ONLY"]) and (total >= 40)

    return total, tier, is_qualified, breakdown

