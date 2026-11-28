import re
import json
import logging
from typing import Dict, Any, Optional, Tuple
import httpx

from app.config import settings

logger = logging.getLogger("ai_message_generator")

PITCH_STYLE_PROMPTS = {
    "consultative": (
        "Tone: Consultative & Strategic.\n"
        "Position as a senior digital systems architect offering high-ROI advice. "
        "Point out that while their local reputation is strong, lacking an official website means "
        "high-intent local Google search buyers cannot verify their packages or book consultations online."
    ),
    "professional": (
        "Tone: Polished & Direct Corporate.\n"
        "Focus on commercial credibility, clean responsive design, and enterprise-grade performance. "
        "Highlight that HAR Web Solutions engineers websites starting from $80 (with all plans excluding hosting "
        "so the client retains 100% server ownership)."
    ),
    "friendly": (
        "Tone: Warm, Neighborly & Conversational.\n"
        "Use friendly emojis (👋, 🚀, 💻, ✨). Praise their work in the community. "
        "Offer a completely free, zero-obligation website mockup preview."
    ),
    "concise": (
        "Tone: Short, Impactful & Respectful of Busy Business Owners.\n"
        "Strictly 2 short paragraphs (under 80 words total). "
        "Clear value proposition and a quick 1-sentence question to view a free preview."
    )
}

FALLBACK_TEMPLATES = {
    "consultative": (
        "Hi {business_name} team! 👋\n\n"
        "I noticed your business has a great local reputation in {city}, but you don't have an official website listed on Google Maps.\n\n"
        "Without an official site, customers looking for {category_name} in {city} cannot easily view your service offerings or request quotes online. {opportunity_summary}\n\n"
        "At HAR Web Solutions, led by founder Hafiz Ahmad Raza, we build high-converting websites starting from only $80 (all plans exclude hosting so you keep 100% server ownership).\n\n"
        "Would you be open to seeing a free quick preview of what your new website could look like? Let me know!"
    ),
    "professional": (
        "Dear {business_name} Team,\n\n"
        "We reviewed your Google Maps profile in {city} and noted that you currently operate without an official online website.\n\n"
        "An official digital presence establishes credibility and captures direct inbound quote requests for your {category_name} services. {opportunity_summary}\n\n"
        "HAR Web Solutions delivers conversion-focused websites starting from $80, with modular AI chatbots and CRM booking integration.\n\n"
        "May we share a complimentary preview concept with your management team this week?"
    ),
    "friendly": (
        "Hey {business_name}! 👋✨\n\n"
        "Hope your week is going great! We came across your profile in {city} and love the work you do in {category_name}.\n\n"
        "We noticed you don't have a website up yet on Google. {opportunity_summary}\n\n"
        "At HAR Web Solutions, we engineer high-converting websites starting from $80 (excluding hosting). We'd love to put together a free, no-pressure design mockup for {business_name} so you can see how great an official site could look.\n\n"
        "Would it be okay if we shared that mockup with you here?"
    ),
    "concise": (
        "Hi {business_name} team! 👋\n\n"
        "We noticed your business in {city} is missing an official website on Google Maps. {opportunity_summary}\n\n"
        "At HAR Web Solutions, we build clean, high-converting websites starting from $80 (excluding hosting). Would you like to see a free 2-minute design preview for {business_name}?"
    )
}

def resolve_ai_credentials(override_key: Optional[str] = None) -> Tuple[Optional[str], str]:
    """Identifies API key type and endpoint (Groq, OpenAI, OpenRouter, Gemini)."""
    raw = (override_key or settings.AI_API_KEY or "").strip().strip("'\"` \t\r\n").strip()
    if not raw:
        return None, "none"
    if raw.startswith("AIzaSy"):
        return raw, "gemini"
    elif raw.startswith("sk-or-"):
        return raw, "openrouter"
    elif raw.startswith("sk-"):
        return raw, "openai"
    elif raw.startswith("gsk_"):
        return raw, "groq"
    else:
        # Default OpenAI/Groq compatible token
        return raw, "groq"

class AIMessageGenerator:
    """
    Generates personalized, non-hallucinatory sales pitches using available lead facts.
    """

    def generate_fallback_pitch(self, lead_dict: Dict[str, Any], style: str = "consultative") -> str:
        """Rule-based personalized pitch template with guaranteed field substitution."""
        template = FALLBACK_TEMPLATES.get(style, FALLBACK_TEMPLATES["consultative"])
        name = lead_dict.get("business_name") or "Business Owner"
        city = lead_dict.get("city") or "your area"
        category = lead_dict.get("category_name") or "Local Services"
        opp = lead_dict.get("opportunity_summary")
        opp_text = f"Why it matters: {opp}" if opp else "An official website helps convert Google search traffic into verified clients."

        pitch = template.replace("{business_name}", name)
        pitch = pitch.replace("{city}", city)
        pitch = pitch.replace("{category_name}", category)
        pitch = pitch.replace("{opportunity_summary}", opp_text)
        return pitch.strip()

    async def generate_pitch(
        self,
        lead_dict: Dict[str, Any],
        pitch_style: str = "consultative",
        custom_instructions: Optional[str] = None,
        override_key: Optional[str] = None
    ) -> Tuple[bool, str, int]:
        """
        Generates an AI personalized outreach message grounded strictly in real lead data.
        Returns: (success: bool, pitch_text: str, tokens_used: int)
        """
        style = pitch_style.lower() if pitch_style else "consultative"
        if style not in PITCH_STYLE_PROMPTS:
            style = "consultative"

        key, provider = resolve_ai_credentials(override_key)
        if not key:
            # High-fidelity fallback
            fallback = self.generate_fallback_pitch(lead_dict, style=style)
            return True, fallback, 0

        # Build grounded factual context
        name = lead_dict.get("business_name") or "Local Business"
        city = lead_dict.get("city") or "local area"
        category = lead_dict.get("category_name") or "Business"
        country = lead_dict.get("country_name") or ""
        opp_summary = lead_dict.get("opportunity_summary") or "Currently lacks an official website on Google Maps."
        score = lead_dict.get("lead_score") or 50

        system_prompt = (
            f"You are the senior sales consultant for '{settings.BUSINESS_NAME}', founded by {settings.BUSINESS_OWNER}.\n"
            f"We engineer high-converting websites starting from $80 (all plans exclude hosting so clients retain 100% server control).\n"
            f"Write a personalized, high-converting WhatsApp message to {name} in {city}, {country}.\n\n"
            f"STYLE GUIDELINES:\n{PITCH_STYLE_PROMPTS[style]}\n\n"
            f"STRICT RULES:\n"
            f"1. Never invent fake reviews, fake customer numbers, or pretend to know private business details.\n"
            f"2. Only reference their verified category ({category}), city ({city}), and the fact that they currently lack an official website.\n"
            f"3. Keep the tone human, polite, and low-pressure.\n"
            f"4. End with a friendly, low-friction question offering a free website mockup preview.\n"
            f"5. Output ONLY the WhatsApp message text with appropriate line breaks and tasteful emojis. Do not wrap in quotes or add preamble."
        )

        user_content = (
            f"Business: {name}\n"
            f"Category: {category}\n"
            f"Location: {city}, {country}\n"
            f"Opportunity Context: {opp_summary}\n"
            f"Lead Score: {score}/100"
        )
        if custom_instructions:
            user_content += f"\nAdditional Instructions: {custom_instructions}"

        target_model = settings.AI_MODEL or "llama-3.3-70b-versatile"
        endpoint = "https://api.groq.com/openai/v1/chat/completions"
        if provider == "openai":
            endpoint = "https://api.openai.com/v1/chat/completions"
        elif provider == "openrouter":
            endpoint = "https://openrouter.ai/api/v1/chat/completions"

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    endpoint,
                    headers={
                        "Authorization": f"Bearer {key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": target_model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_content}
                        ],
                        "temperature": settings.AI_TEMPERATURE,
                        "max_tokens": 400
                    }
                )

                if resp.status_code == 200:
                    data = resp.json()
                    pitch = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                    tokens = data.get("usage", {}).get("total_tokens", 0)
                    if pitch:
                        return True, pitch, tokens

                # If external AI returned error, safely fallback
                logger.warning(f"AI API returned {resp.status_code}, using local fallback template.")
                return True, self.generate_fallback_pitch(lead_dict, style=style), 0

        except Exception as e:
            logger.warning(f"AI call exception ({e}), using local fallback template.")
            return True, self.generate_fallback_pitch(lead_dict, style=style), 0

ai_message_generator = AIMessageGenerator()

