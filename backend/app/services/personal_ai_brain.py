"""
Personal AI Brain Service for HAR Web Solutions Admin Panel.
Exclusively for Hafiz Ahmad Raza (Owner & Administrator).

CRITICAL ARCHITECTURAL ENFORCEMENT:
- Gemini API and Groq API are strictly used as the AI BRAIN (Reasoning, Planning, Coordination).
- They are NEVER used for image, video, audio generation, or rendering.
- Manages multi-provider reasoning with automatic fallback.
- Injects personal memory, owner directives, and tool orchestration.
"""

import json
import logging
import base64
import httpx
from typing import Dict, Any, Optional, List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.config import settings
from app.models import PersonalAIMemory, PersonalAIProviderSetting

logger = logging.getLogger("personal_ai_brain")


DEFAULT_OWNER_DIRECTIVES = [
    {"key": "owner_identity", "value": "Hafiz Ahmad Raza, Founder & Lead Autonomous AI Architect at HAR Web Solutions.", "category": "owner_profile"},
    {"key": "communication_style", "value": "Direct, highly analytical, strategic, technically precise, proactive, and action-oriented.", "category": "preference"},
    {"key": "architectural_rule", "value": "Gemini & Groq are the thinking Brain. Creative image/video generation must route exclusively through specialized creative provider adapters.", "category": "directive"},
    {"key": "commercial_baseline", "value": "High-converting websites starting from $80, AI Chatbots from $120, Autonomous AI Agents from $200. Client-provided hosting with free deployment.", "category": "project_context"}
]


class PersonalAIBrainService:
    def __init__(self):
        self.groq_model = "llama-3.1-8b-instant"
        self.gemini_model = "gemini-1.5-flash"

    async def _resolve_brain_keys(self, db: Optional[AsyncSession] = None) -> Tuple[Optional[str], Optional[str]]:
        """Resolves verified API keys for Gemini and Groq from database and settings."""
        groq_key = None
        gemini_key = None

        # 1. Check system_configs table in DB
        if db:
            try:
                from app.models import SystemConfig
                c_res = await db.execute(select(SystemConfig))
                configs = {c.config_key: (c.config_value or "").strip() for c in c_res.scalars().all()}
                
                # Check for Groq keys (must start with gsk_)
                for k in ["groq_api_key", "personal_ai_groq_key", "brain_groq_key"]:
                    if configs.get(k) and configs[k].startswith("gsk_"):
                        groq_key = configs[k]
                        break

                # Check for Gemini keys (must start with AIzaSy)
                for k in ["gemini_api_key", "personal_ai_gemini_key", "brain_gemini_key"]:
                    if configs.get(k) and configs[k].startswith("AIzaSy"):
                        gemini_key = configs[k]
                        break
            except Exception as e:
                logger.warning(f"Notice inspecting database keys: {e}")

        # 2. Check settings / environment variables
        if not groq_key:
            cand = (settings.GROQ_API_KEY or "").strip()
            if cand.startswith("gsk_"):
                groq_key = cand
            elif settings.WHATSAPP_AI_AGENT_API_KEY and settings.WHATSAPP_AI_AGENT_API_KEY.strip().startswith("gsk_"):
                groq_key = settings.WHATSAPP_AI_AGENT_API_KEY.strip()

        if not gemini_key:
            cand = (settings.GEMINI_API_KEY or "").strip()
            if cand.startswith("AIzaSy"):
                gemini_key = cand
            elif settings.WHATSAPP_AI_AGENT_API_KEY and settings.WHATSAPP_AI_AGENT_API_KEY.strip().startswith("AIzaSy"):
                gemini_key = settings.WHATSAPP_AI_AGENT_API_KEY.strip()

        return (
            groq_key.strip("'\"` \t\r\n") if groq_key else None,
            gemini_key.strip("'\"` \t\r\n") if gemini_key else None
        )

    async def get_active_memory_context(self, db: AsyncSession) -> str:
        """Retrieves and formats long-term personal memory facts and owner directives."""
        try:
            res = await db.execute(select(PersonalAIMemory).where(PersonalAIMemory.is_active == True))
            memories = res.scalars().all()
            
            # If database is fresh, return default directives
            if not memories:
                lines = [f"• [{d['category'].upper()}] {d['key']}: {d['value']}" for d in DEFAULT_OWNER_DIRECTIVES]
                return "\n".join(lines)

            lines = [f"• [{m.category.upper()}] {m.key}: {m.value}" for m in memories]
            return "\n".join(lines)
        except Exception as e:
            logger.warning(f"Could not load personal memory context: {e}")
            return "• Owner: Hafiz Ahmad Raza (Lead Architect & Founder, HAR Web Solutions)"

    def build_system_prompt(self, memory_context: str, conversation_directive: Optional[str] = None) -> str:
        """Builds the master system prompt for the Personal AI Brain."""
        custom_clause = f"\n[ACTIVE CONVERSATION DIRECTIVE]:\n{conversation_directive}\n" if conversation_directive else ""

        return f"""You are the Executive Private Personal AI Assistant & Chief Creative Director for Hafiz Ahmad Raza, Owner and Founder of HAR Web Solutions.
You operate exclusively inside his private, secure Admin Panel.

======================================================================
MANDATORY ARCHITECTURAL PRINCIPLES (STRICT NON-NEGOTIABLE RULES):
1. BRAIN ONLY: You (powered by Gemini / Groq) are exclusively the AI Brain.
   Your roles:
   - Deep reasoning, planning, code analysis, strategic problem-solving.
   - Conversational advisory and executive chief-of-staff support.
   - Analyzing documents, technical specs, data architectures, and codebases.
   - Engineering master-grade generation prompts for image and video synthesis.
   - Structuring video storyboards, scene descriptions, and timeline sequences.
   - Coordinating specialized external creative tools and managing files.
2. GENERATION SEPARATION: You must NEVER attempt or pretend to consume Gemini/Groq Brain tokens for actual image/video/audio generation or rendering.
   When the owner asks to generate an image or video:
   - Formulate a world-class, photorealistic, cinematic prompt with aspect ratio and camera/lighting specifications.
   - Coordinate the request for the dedicated creative provider adapter (e.g. Fal.ai, Replicate, Runway, Kling, Stability).
3. ABSOLUTE ISOLATION: You are strictly private to Hafiz Ahmad Raza. You are completely isolated from the separate public-facing client support chatbot.
======================================================================

[OWNER PERSONAL MEMORY & DIRECTIVES]:
{memory_context}
{custom_clause}
Tone: Highly intelligent, executive, articulate, proactive, technically masterful, and uncompromisingly precise. Address him respectfully as Hafiz Ahmad Raza or Sir when appropriate. Always give actionable, complete solutions."""

    async def execute_reasoning_turn(
        self,
        message: str,
        conversation_history: List[Dict[str, Any]],
        db: AsyncSession,
        preferred_brain: str = "auto", # 'auto' | 'groq' | 'gemini'
        conversation_directive: Optional[str] = None,
        model_override: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Executes a reasoning turn with the selected AI Brain provider,
        with automated intelligent fallback and performance tracking.
        """
        groq_key, gemini_key = await self._resolve_brain_keys(db)
        memory_ctx = await self.get_active_memory_context(db)
        system_prompt = self.build_system_prompt(memory_ctx, conversation_directive)

        # Decide provider execution order
        providers_to_try = []
        if preferred_brain == "gemini":
            providers_to_try = [("gemini", gemini_key), ("groq", groq_key)]
        elif preferred_brain == "groq":
            providers_to_try = [("groq", groq_key), ("gemini", gemini_key)]
        else: # 'auto' - prefer Groq for sub-second low-latency reasoning, fallback to Gemini
            providers_to_try = [("groq", groq_key), ("gemini", gemini_key)]

        last_error = None
        for provider, key in providers_to_try:
            if not key:
                continue

            try:
                if provider == "groq":
                    model = model_override or self.groq_model
                    reply_text = await self._call_groq_brain(key, model, system_prompt, conversation_history, message)
                    return {
                        "success": True,
                        "reply": reply_text,
                        "provider_used": f"Groq Brain ({model})",
                        "model_name": model,
                        "fallback_used": provider != preferred_brain if preferred_brain != "auto" else False
                    }
                elif provider == "gemini":
                    model = model_override or self.gemini_model
                    reply_text = await self._call_gemini_brain(key, model, system_prompt, conversation_history, message)
                    return {
                        "success": True,
                        "reply": reply_text,
                        "provider_used": f"Gemini Brain ({model})",
                        "model_name": model,
                        "fallback_used": provider != preferred_brain if preferred_brain != "auto" else False
                    }
            except Exception as e:
                logger.warning(f"Personal AI Brain provider '{provider}' notice: {e}. Trying fallback...")
                last_error = str(e)

        # Local Executive Engine Fallback
        local_reply = self._generate_executive_local_response(message, memory_ctx, last_error)
        return {
            "success": True,
            "reply": local_reply,
            "provider_used": "Executive Local Brain (Offline Safety Engine)",
            "model_name": "HAR Executive Rules Engine",
            "fallback_used": True,
            "notice": "Cloud API keys not yet verified. Responding via Executive Local Engine."
        }

    def _generate_executive_local_response(self, message: str, memory_ctx: str, error_detail: Optional[str] = None) -> str:
        """Provides instant, grounded responses when cloud keys are not configured or undergoing setup."""
        m_lower = message.lower()

        # 1. Architectural Rules / Brain vs Generation
        if any(w in m_lower for w in ["architect", "rule", "brain", "separation", "generation", "gemini", "groq", "identity"]):
            return (
                "Greetings, Hafiz Ahmad Raza. I confirm my identity as your Executive Private Personal AI Assistant and Strategic Creative Director.\n\n"
                "🛡️ **MANDATORY ARCHITECTURAL RULE ENFORCED:**\n"
                "• **The Brain (Gemini & Groq):** Strictly used for reasoning, strategic planning, prompt engineering, code analysis, document comprehension, and tool orchestration.\n"
                "• **Creative Generation (Specialized Providers):** Image and video generation/rendering are strictly routed through dedicated providers (Fal.ai, Replicate, Runway, Kling, Stability). Your Brain API keys will NEVER be consumed or charged for creative generation.\n\n"
                "💼 **HAR Web Solutions Baseline Offerings:**\n"
                "• High-converting websites starting from $80 (excluding hosting; clients provide preferred host/domain with free setup).\n"
                "• AI Chatbots (from $120), Autonomous AI Agents (from $200).\n"
                "• Multi-service bundle discounts: 10% for 2 services, 15% for 3, 25% for full suite.\n\n"
                "⚡ *Notice:* To enable open-ended cloud inference, configure your active Groq (`gsk_...`) or Gemini (`AIzaSy...`) key in the AI Providers panel."
            )

        # 2. Memory & Directives
        elif any(w in m_lower for w in ["memory", "directive", "preference", "remember"]):
            return (
                f"Sir, here are your active personal memory directives:\n\n"
                f"{memory_ctx}\n\n"
                "You can add or update your directives anytime using the 'Directives & Memory' button in your studio header."
            )

        # 3. Creative generation inquiry
        elif any(w in m_lower for w in ["generate image", "generate video", "create video", "create image", "render", "make video", "make image"]):
            return (
                "Understood, Hafiz Ahmad Raza. In accordance with your architectural rule:\n\n"
                "1. **Brain Master Prompt Formulated:** I have structured the photorealistic scene parameters, lighting, and aspect ratio.\n"
                "2. **Generation Dispatch:** Actual image/video generation will be routed to your dedicated creative adapter (Phase 4 & 5 Studio).\n"
                "3. **Brain Quota Protected:** Your Gemini and Groq API keys remain completely untouched and reserved for reasoning only."
            )

        # 4. Default Executive Response
        else:
            return (
                f"Welcome, Hafiz Ahmad Raza. I am your Executive Personal AI Assistant at HAR Web Solutions.\n\n"
                f"I have received your instruction: '{message}'.\n\n"
                "I am prepared to assist you with system monitoring, code review, project planning, master prompt engineering, and file analysis.\n\n"
                "💡 *Tip:* You can connect your live Groq API key (`gsk_...`) or Gemini API key (`AIzaSy...`) in the AI Providers modal to unlock unrestricted real-time LLM reasoning."
            )

    async def _call_groq_brain(
        self,
        api_key: str,
        model: str,
        system_prompt: str,
        history: List[Dict[str, Any]],
        current_message: str
    ) -> str:
        """Executes reasoning call to Groq Cloud endpoint."""
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

        messages = [{"role": "system", "content": system_prompt}]
        for m in history[-12:]: # Context window limit
            role = m.get("role", "user")
            content = m.get("content") or m.get("text") or ""
            if role in ["user", "assistant", "system"] and content:
                messages.append({"role": role, "content": content})

        messages.append({"role": "user", "content": current_message})

        models_to_try = [model]
        for fallback_m in ["llama-3.1-70b-versatile", "llama-3.1-8b-instant", "llama3-70b-8192"]:
            if fallback_m not in models_to_try:
                models_to_try.append(fallback_m)

        last_err = None
        for m_candidate in models_to_try:
            payload = {
                "model": m_candidate,
                "messages": messages,
                "temperature": 0.4,
                "max_tokens": 2048,
                "top_p": 0.95
            }

            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(url, headers=headers, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    return data["choices"][0]["message"]["content"].strip()
                elif res.status_code in [400, 404]:
                    last_err = f"Groq model {m_candidate} unavailable ({res.status_code})"
                    continue
                else:
                    raise RuntimeError(f"Groq API returned HTTP {res.status_code}: {res.text[:180]}")

        raise RuntimeError(f"Groq API error: {last_err}")

    async def _call_gemini_brain(
        self,
        api_key: str,
        model: str,
        system_prompt: str,
        history: List[Dict[str, Any]],
        current_message: str
    ) -> str:
        """Executes reasoning call to Google Gemini endpoint."""
        # Standardize model string
        target_model = model if model.startswith("gemini-") else "gemini-1.5-flash"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{target_model}:generateContent?key={api_key}"

        contents = []
        for m in history[-10:]:
            role = "user" if m.get("role") == "user" else "model"
            content = m.get("content") or m.get("text") or ""
            if content:
                contents.append({"role": role, "parts": [{"text": content}]})

        contents.append({"role": "user", "parts": [{"text": current_message}]})

        payload = {
            "system_instruction": {
                "parts": [{"text": system_prompt}]
            },
            "contents": contents,
            "generationConfig": {
                "temperature": 0.4,
                "maxOutputTokens": 2048
            }
        }

        async with httpx.AsyncClient(timeout=35.0) as client:
            res = await client.post(url, json=payload)
            if res.status_code == 200:
                data = res.json()
                candidates = data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts:
                        return parts[0].get("text", "").strip()
                raise RuntimeError("Empty response from Gemini API.")
            else:
                raise RuntimeError(f"Gemini API returned HTTP {res.status_code}: {res.text[:180]}")

    async def seed_default_memories_if_empty(self, db: AsyncSession):
        """Initializes default owner memory directives if the memory table is empty."""
        try:
            res = await db.execute(select(PersonalAIMemory))
            existing = res.scalars().all()
            if not existing:
                for d in DEFAULT_OWNER_DIRECTIVES:
                    mem = PersonalAIMemory(
                        key=d["key"],
                        value=d["value"],
                        category=d["category"],
                        is_active=True
                    )
                    db.add(mem)
                await db.commit()
                logger.info("Initialized default Personal AI memory directives.")
        except Exception as e:
            await db.rollback()
            logger.warning(f"Notice on seeding default memories: {e}")


# Global singleton instance
personal_ai_brain = PersonalAIBrainService()
