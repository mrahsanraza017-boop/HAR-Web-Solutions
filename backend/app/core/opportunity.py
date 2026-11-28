import json
from typing import Dict, Any, List
from app.core.constants import get_niche_by_id

async def generate_opportunity_dossier(
    business_name: str,
    category_id: str,
    category_name: str,
    city: str,
    country_name: str,
    rating: float,
    review_count: int,
    website_status: str,
    facebook_url: str | None = None,
    instagram_url: str | None = None,
    gemini_api_key: str | None = None
) -> Dict[str, Any]:
    """
    Generate an in-depth AI Website Opportunity Dossier tailored to the prospect.
    Uses Gemini API if key is available, or high-fidelity domain knowledge engine.
    """
    niche_info = get_niche_by_id(category_id)
    features = niche_info["must_have_features"] if niche_info else [
        "Online Contact & Inquiry Form",
        "Mobile-Responsive Design",
        "Service & Pricing Overview",
        "Customer Testimonials Showcase",
        "Google Maps & Direction Guide",
        "Click-to-Call Phone & WhatsApp Action"
    ]
    archetype = niche_info["website_archetype"] if niche_info else "Local Professional Services Portal"

    # Try Gemini API if key provided
    if gemini_api_key:
        try:
            from google import genai
            client = genai.Client(api_key=gemini_api_key)
            prompt = f"""
            Analyze website development opportunity for this business:
            - Business Name: {business_name}
            - Category: {category_name}
            - Location: {city}, {country_name}
            - Google Rating: {rating} ({review_count} reviews)
            - Current Online Status: {website_status}
            - Social Media: Facebook={bool(facebook_url)}, Instagram={bool(instagram_url)}

            Return ONLY valid JSON matching this schema:
            {{
                "why_needs_website": "detailed paragraph explaining urgency",
                "problems_faced_without_website": ["problem 1", "problem 2", "problem 3", "problem 4"],
                "website_archetype": "{archetype}",
                "recommended_features": ["feature 1", "feature 2", "feature 3", "feature 4", "feature 5"],
                "projected_business_benefits": ["benefit 1", "benefit 2", "benefit 3"],
                "why_worth_contacting": "persuasive reason for sales outreach",
                "suggested_pitch_angle": "recommended cold call/email opening angle"
            }}
            """
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
            )
            text = response.text.strip()
            if text.startswith("```json"):
                text = text[7:]
            if text.endswith("```"):
                text = text[:-3]
            data = json.loads(text.strip())
            return data
        except Exception:
            # Fall back smoothly to specialized deterministic engine
            pass

    # Built-in High-Fidelity Domain Knowledge Engine
    is_social_only = (website_status == "SOCIAL_MEDIA_ONLY")
    social_text = "relying solely on social media channels" if is_social_only else "lacking an independent digital presence"

    why_needs = (
        f"{business_name} is an active, established {category_name.lower()} in {city}, {country_name} with "
        f"a {rating}★ rating ({review_count} public reviews), yet is {social_text}. In high-intent niches like "
        f"{category_name.lower()}, over 80% of high-value residential and commercial customers search on Google "
        f"and demand an official, secure website before booking services. Without a custom branded website, "
        f"{business_name} is forfeiting thousands in recurring service contracts directly to local competitors with search-optimized domains."
    )

    problems = [
        f"Invisible to organic high-intent local Google searches for '{category_name.lower()} in {city}' (zero SEO domain footprint).",
        f"Zero ownership of client relationships—vulnerable to algorithmic reach drops and platform bans on social channels.",
        f"Loss of premium customer trust: high-paying clients perceive businesses without official domains as temporary or uncredentialed.",
        f"No automated lead capture, online quoting, or after-hours appointment scheduling, causing high-friction phone tag."
    ]

    benefits = [
        f"Capture high-ticket inbound customer leads directly from Google search in the greater {city} area.",
        f"Automate customer intake, quotes, and booking 24/7 without extra administrative overhead.",
        f"Dramatically improve brand credibility, justifying 15-30% higher service pricing through polished presentation.",
        f"Rank above competitor directories on Google Search with dedicated local landing pages."
    ]

    why_worth_contacting = (
        f"Strong candidate: {business_name} has proven service traction ({review_count} verified reviews, {rating}★ rating) "
        f"and active local operations in {city}, meaning they have immediate cash flow to invest in an ROI-positive web presence "
        f"and clear pain points regarding customer acquisition."
    )

    pitch_angle = (
        f"Highlight their excellent {rating}★ reputation in {city} and present a ready-made interactive demo showing "
        f"how an official {archetype.lower()} with {features[0].lower()} and local SEO will turn their existing customer goodwill into 15-25 new inbound clients every month."
    )

    return {
        "why_needs_website": why_needs,
        "problems_faced_without_website": problems,
        "website_archetype": archetype,
        "recommended_features": features,
        "projected_business_benefits": benefits,
        "why_worth_contacting": why_worth_contacting,
        "suggested_pitch_angle": pitch_angle
    }

