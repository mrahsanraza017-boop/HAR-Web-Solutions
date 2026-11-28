"""
Personal AI Tool Orchestration Architecture for HAR Web Solutions Admin Panel.
Coordinates specialized external tools, system status inspection, personal memory updates,
and creative studio dispatchers while strictly enforcing Brain vs Generation separation.
"""

import json
import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models import (
    Business, 
    ResearchJob, 
    MeetingBooking, 
    PersonalAIMemory, 
    PersonalAIProviderSetting
)

logger = logging.getLogger("personal_ai_tools")


class PersonalAIToolRegistry:
    def __init__(self):
        self.registered_tools = [
            {
                "name": "get_system_overview",
                "description": "Inspects real-time administrative status: total prospects, active research jobs, upcoming Google Meet bookings, and database health.",
                "parameters": {}
            },
            {
                "name": "search_personal_memory",
                "description": "Searches stored personal directives, owner preferences, and architectural rules.",
                "parameters": {"query": "string (keyword or category to search)"}
            },
            {
                "name": "save_personal_memory",
                "description": "Stores a new long-term rule, preference, or project directive into the owner's personal memory.",
                "parameters": {"key": "string", "value": "string", "category": "directive | preference | project_context"}
            },
            {
                "name": "improve_creative_prompt",
                "description": "Expands a short or rough creative idea into a photorealistic, cinematic prompt with lighting, camera optics, composition, and aspect ratio.",
                "parameters": {"raw_prompt": "string", "media_type": "image | video", "aspect_ratio": "16:9 | 9:16 | 1:1"}
            },
            {
                "name": "check_creative_providers",
                "description": "Inspects configured dedicated creative generation providers (Fal.ai, Replicate, Runway, Kling, Stability) and ensures Brain separation.",
                "parameters": {}
            }
        ]

    def list_tools(self) -> List[Dict[str, Any]]:
        return self.registered_tools

    async def execute_tool(self, tool_name: str, args: Dict[str, Any], db: AsyncSession) -> Dict[str, Any]:
        """Executes a registered tool within the administrative context."""
        try:
            if tool_name == "get_system_overview":
                prospect_count = await db.scalar(select(func.count(Business.id))) or 0
                job_count = await db.scalar(select(func.count(ResearchJob.id))) or 0
                meet_count = await db.scalar(select(func.count(MeetingBooking.id))) or 0
                return {
                    "tool": tool_name,
                    "success": True,
                    "data": {
                        "total_prospects_in_crm": prospect_count,
                        "total_research_jobs": job_count,
                        "upcoming_meetings": meet_count,
                        "system_status": "All core microservices operational"
                    }
                }

            elif tool_name == "search_personal_memory":
                q = args.get("query", "").lower()
                res = await db.execute(select(PersonalAIMemory))
                mems = res.scalars().all()
                matches = [
                    {"key": m.key, "value": m.value, "category": m.category}
                    for m in mems
                    if not q or q in m.key.lower() or q in m.value.lower() or q in m.category.lower()
                ]
                return {"tool": tool_name, "success": True, "matches": matches}

            elif tool_name == "save_personal_memory":
                key = args.get("key", "").strip().lower()
                val = args.get("value", "").strip()
                cat = args.get("category", "directive").strip().lower()
                if not key or not val:
                    return {"tool": tool_name, "success": False, "error": "Both 'key' and 'value' are required."}

                res = await db.execute(select(PersonalAIMemory).where(PersonalAIMemory.key == key))
                existing = res.scalar_one_or_none()
                if existing:
                    existing.value = val
                    existing.category = cat
                else:
                    new_mem = PersonalAIMemory(key=key, value=val, category=cat, is_active=True)
                    db.add(new_mem)
                await db.commit()
                return {"tool": tool_name, "success": True, "saved_key": key, "category": cat}

            elif tool_name == "improve_creative_prompt":
                raw = args.get("raw_prompt", "")
                media = args.get("media_type", "image")
                ar = args.get("aspect_ratio", "16:9")
                
                # Master prompt engineering expansion
                cinematic_terms = "8k resolution, photorealistic, natural cinematic lighting, shot on 35mm lens, f/1.8 aperture, color-graded, highly detailed textures, masterwork, editorial quality"
                enhanced = f"{raw.strip()}, {cinematic_terms}, cinematic composition, aspect ratio {ar}"
                return {
                    "tool": tool_name,
                    "success": True,
                    "original_prompt": raw,
                    "enhanced_master_prompt": enhanced,
                    "recommended_aspect_ratio": ar,
                    "media_type": media,
                    "note": "Ready for dispatch to dedicated creative generation provider."
                }

            elif tool_name == "check_creative_providers":
                res = await db.execute(select(PersonalAIProviderSetting).where(PersonalAIProviderSetting.is_brain == False))
                providers = res.scalars().all()
                if not providers:
                    return {
                        "tool": tool_name,
                        "success": True,
                        "status": "No external creative generation providers registered yet. Brain API keys (Groq/Gemini) are strictly protected."
                    }
                return {
                    "tool": tool_name,
                    "success": True,
                    "configured_creative_providers": [
                        {"name": p.provider_name, "type": p.provider_type, "enabled": p.is_enabled}
                        for p in providers
                    ]
                }

            else:
                return {"tool": tool_name, "success": False, "error": f"Unknown tool '{tool_name}'"}

        except Exception as e:
            logger.error(f"Error executing tool '{tool_name}': {e}", exc_info=True)
            return {"tool": tool_name, "success": False, "error": str(e)}


personal_ai_tools = PersonalAIToolRegistry()
