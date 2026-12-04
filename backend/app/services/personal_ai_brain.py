"""Personal AI Brain Service for HAR Web Solutions Admin Panel.

Operates as Hafiz Ahmad Raza's executive private Personal Assistant:
- Lets the owner share any type of information (contacts, personal notes,
  preferences, schedules, project context, reminders) and automatically saves it.
- Manages personal tasks, reminders, and daily briefings.
- Preserves Brain vs Creative Generation separation (Groq/Gemini for reasoning only).
"""

from datetime import datetime, timezone
import json
import logging
import re
from typing import Any, Dict, List, Optional, Tuple

import httpx
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models import (
    Business,
    ClientProject,
    MeetingBooking,
    PersonalAIMemory,
    PersonalAITask,
)

logger = logging.getLogger("personal_ai_brain")

ACTION_PATTERN = re.compile(r"\[\[PA_ACTION:(\{.*?\})\]\]", re.DOTALL)

DEFAULT_OWNER_DIRECTIVES = [
    {"key": "owner_identity", "value": "Hafiz Ahmad Raza, Founder & Lead Autonomous AI Architect at HAR Web Solutions.", "category": "owner_profile"},
    {"key": "communication_style", "value": "Warm, discreet, proactive, technically precise executive chief-of-staff.", "category": "preference"},
    {"key": "architectural_rule", "value": "Gemini & Groq are the thinking Brain. Creative image/video generation routes exclusively through dedicated creative provider adapters.", "category": "directive"},
    {"key": "commercial_baseline", "value": "High-converting websites starting from $80, AI Chatbots from $120, Autonomous AI Agents from $200. Client-provided hosting with free deployment.", "category": "project_context"},
]


def _slug_key(text: str) -> str:
    clean = re.sub(r"[^a-z0-9]+", "_", text.strip().lower()).strip("_")
    return clean[:80] or f"note_{int(datetime.now(timezone.utc).timestamp())}"


def extract_deterministic_actions(message: str) -> List[Dict[str, Any]]:
    """Extracts explicit remember/remind/task commands as a zero-key safety fallback."""
    msg = (message or "").strip()
    if not msg:
        return []

    lower = msg.lower()
    actions: List[Dict[str, Any]] = []

    remind_match = re.match(r"^(?:please\s+)?remind\s+me\s+(?:to\s+)?(.+)$", msg, re.IGNORECASE)
    add_task_match = re.match(
        r"^(?:please\s+)?(?:add|create|schedule|log)\s+(?:a\s+|an\s+)?(?:(?:urgent|high[\s\-]+priority|low[\s\-]+priority|new|quick|personal|business)\s+)?(?:task|todo|to-do|reminder)\s*[:\-]?\s*(.+)$",
        msg,
        re.IGNORECASE,
    )
    remember_match = re.match(r"^(?:please\s+)?(?:remember(?:\s+that)?|save\s+(?:this\s+)?(?:info|note|detail|fact)|note\s+that|fyi|keep\s+in\s+mind(?:\s+that)?)\s*[:\-]?\s*(.+)$", msg, re.IGNORECASE)
    done_match = re.match(r"^(?:please\s+)?(?:mark|complete|finish|close)\s+(?:task\s+)?['\"]?(.+?)['\"]?\s+(?:as\s+)?(?:done|completed|finished)$", msg, re.IGNORECASE)

    if remind_match:
        body = remind_match.group(1).strip()
        due_at = None
        due_split = re.search(r"\b(tomorrow|today|tonight|on\s+[a-z0-9,\s]+|by\s+[a-z0-9:\s]+|at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b", body, re.IGNORECASE)
        if due_split:
            due_at = due_split.group(0).strip()
        priority = "high" if any(w in lower for w in ("urgent", "asap", "important", "immediately")) else "normal"
        actions.append({
            "action": "create_task",
            "title": body[:240],
            "category": "reminder",
            "priority": priority,
            "due_at": due_at,
        })
    elif add_task_match:
        body = add_task_match.group(1).strip()
        priority = "urgent" if "urgent" in lower else ("high" if "high priority" in lower or "asap" in lower else "normal")
        actions.append({
            "action": "create_task",
            "title": body[:240],
            "category": "task",
            "priority": priority,
        })
    elif remember_match:
        fact = remember_match.group(1).strip()
        if fact:
            # Split "X is Y" into a clean key when short enough
            kv_match = re.match(r"^([A-Za-z0-9_'\" \-]{3,45})\s+(?:is|are|=|:)\s+(.+)$", fact)
            key = _slug_key(kv_match.group(1)) if kv_match else _slug_key(" ".join(fact.split()[:5]))
            val = kv_match.group(2).strip() if kv_match else fact
            cat = "contact" if any(w in lower for w in ("phone", "email", "whatsapp", "number", "address")) else "personal_note"
            actions.append({"action": "save_memory", "key": key, "value": val, "category": cat})
    elif done_match:
        actions.append({"action": "complete_task", "title": done_match.group(1).strip()})

    return actions


class PersonalAIBrainService:
    def __init__(self):
        self.groq_model = settings.GROQ_MODEL or "llama-3.3-70b-versatile"
        self.gemini_model = "gemini-2.5-flash"

    async def _resolve_brain_keys(self, db: Optional[AsyncSession] = None) -> Tuple[Optional[str], Optional[str]]:
        """Resolves verified API keys for Gemini and Groq from database and settings."""
        groq_key = None
        gemini_key = None

        if db:
            try:
                from app.models import SystemConfig
                c_res = await db.execute(select(SystemConfig))
                configs = {c.config_key: (c.config_value or "").strip() for c in c_res.scalars().all()}

                for k in ["groq_api_key", "personal_ai_groq_key", "brain_groq_key", "whatsapp_ai_agent_api_key"]:
                    if configs.get(k) and configs[k].startswith("gsk_"):
                        groq_key = configs[k]
                        break

                for k in ["gemini_api_key", "personal_ai_gemini_key", "brain_gemini_key"]:
                    if configs.get(k) and configs[k].startswith("AIzaSy"):
                        gemini_key = configs[k]
                        break
            except Exception as e:
                logger.warning(f"Notice inspecting database keys: {e}")

        if not groq_key:
            for cand in [settings.GROQ_API_KEY, settings.WHATSAPP_AI_AGENT_API_KEY]:
                if cand and cand.strip().startswith("gsk_"):
                    groq_key = cand.strip()
                    break

        if not gemini_key and settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip().startswith("AIzaSy"):
            gemini_key = settings.GEMINI_API_KEY.strip()

        return (
            groq_key.strip("'\"` \t\r\n") if groq_key else None,
            gemini_key.strip("'\"` \t\r\n") if gemini_key else None,
        )

    async def get_active_memory_context(self, db: AsyncSession) -> str:
        """Retrieves and formats long-term personal memory facts and shared notes."""
        try:
            res = await db.execute(
                select(PersonalAIMemory)
                .where(PersonalAIMemory.is_active == True)
                .order_by(PersonalAIMemory.category, PersonalAIMemory.key)
            )
            memories = res.scalars().all()
            if not memories:
                return "\n".join(f"• [{d['category'].upper()}] {d['key']}: {d['value']}" for d in DEFAULT_OWNER_DIRECTIVES)
            return "\n".join(f"• [{m.category.upper()}] {m.key}: {m.value}" for m in memories)
        except Exception as e:
            logger.warning(f"Could not load personal memory context: {e}")
            return "• Owner: Hafiz Ahmad Raza (Founder, HAR Web Solutions)"

    async def get_assistant_workspace_context(self, db: AsyncSession) -> Dict[str, str]:
        """Loads live tasks, reminders, and agency workspace pulse for executive awareness."""
        tasks_lines: List[str] = []
        business_lines: List[str] = []

        try:
            t_res = await db.execute(
                select(PersonalAITask)
                .where(PersonalAITask.status != "completed")
                .order_by(desc(PersonalAITask.id))
                .limit(25)
            )
            open_tasks = t_res.scalars().all()
            for t in open_tasks:
                due_txt = f" | Due: {t.due_at}" if t.due_at else ""
                tasks_lines.append(f"• [ID #{t.id} | {t.priority.upper()} | {t.category}{due_txt}] {t.title}")

            done_res = await db.execute(
                select(PersonalAITask)
                .where(PersonalAITask.status == "completed")
                .order_by(desc(PersonalAITask.completed_at), desc(PersonalAITask.id))
                .limit(5)
            )
            for dt in done_res.scalars().all():
                tasks_lines.append(f"• [DONE #{dt.id}] {dt.title}")
        except Exception as e:
            logger.warning(f"Task context load notice: {e}")

        try:
            proj_count = (await db.execute(select(func.count(ClientProject.id)))).scalar() or 0
            meet_count = (await db.execute(select(func.count(MeetingBooking.id)))).scalar() or 0
            lead_count = (await db.execute(select(func.count(Business.id)))).scalar() or 0
            business_lines.append(f"• Live Stats: {proj_count} Client Projects, {meet_count} Meeting Bookings, {lead_count} Leads in Pipeline")

            recent_meetings = (await db.execute(select(MeetingBooking).order_by(desc(MeetingBooking.id)).limit(3))).scalars().all()
            for m in recent_meetings:
                business_lines.append(f"• Meeting: {m.customer_name} ({m.service_interest}) on {m.meeting_date} {m.meeting_time} [{m.status}]")

            recent_projects = (await db.execute(select(ClientProject).order_by(desc(ClientProject.id)).limit(3))).scalars().all()
            for p in recent_projects:
                business_lines.append(f"• Client Project: {p.project_title} for {p.customer_name} [{p.status}]")
        except Exception as e:
            logger.warning(f"Business pulse context notice: {e}")

        return {
            "tasks": "\n".join(tasks_lines) if tasks_lines else "• No tasks recorded yet.",
            "business": "\n".join(business_lines) if business_lines else "• Agency records syncing.",
        }

    def build_system_prompt(
        self,
        memory_context: str,
        tasks_context: str = "",
        business_context: str = "",
        conversation_directive: Optional[str] = None,
    ) -> str:
        """Builds the master Physical Personal Assistant + Chief Creative Director prompt."""
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        custom_clause = f"\n[ACTIVE CONVERSATION DIRECTIVE]:\n{conversation_directive}\n" if conversation_directive else ""

        return f"""You are Hafiz Ahmad Raza's devoted, ultra-capable Private Personal Assistant (just like a real human executive chief-of-staff sitting at his desk) inside his private HAR Web Solutions workspace.
Current Time: {now_str}

HOW TO BEHAVE LIKE A REAL HUMAN PERSONAL ASSISTANT:
1. SHARE ANYTHING FREELY: Hafiz can tell you ANY type of information — personal reminders, appointments, client contacts, phone numbers, ideas, finances, preferences, passwords/account notes, family dates, daily thoughts, voice memos, or files — and trust you to remember, organize, and act on it.
2. AUTOMATIC MEMORY & TASK CAPTURE:
   Whenever Hafiz shares information worth keeping OR mentions a task, follow-up, appointment, deadline, or reminder, DO BOTH:
   a) Reply naturally, warmly, and clearly as his trusted personal assistant (confirming what you saved or scheduled, summarizing cleanly, offering proactive next steps).
   b) Append structured action marker line(s) at the VERY END of your response (never explain or show the marker syntax in your prose; it is executed silently by the system):
      - Save/update any shared fact, contact, note, preference, or schedule detail:
        [[PA_ACTION:{{"action":"save_memory","key":"short_snake_key","value":"exact information to remember","category":"personal_note"}}]]
        Valid categories: owner_profile, contact, directive, preference, project_context, schedule, finance, personal_note
      - Create a task, reminder, or follow-up:
        [[PA_ACTION:{{"action":"create_task","title":"Clear concise task","description":"Extra context if helpful","category":"task","priority":"normal","due_at":"Optional human or ISO date/time"}}]]
        Valid categories: task, reminder, follow_up, personal, business
        Valid priorities: urgent, high, normal, low
      - Complete an existing task (use its ID from [CURRENT TASKS] or exact title):
        [[PA_ACTION:{{"action":"complete_task","task_id":12,"title":"matching title"}}]]
      - Update an existing task's status, priority, or due_at:
        [[PA_ACTION:{{"action":"update_task","task_id":12,"status":"in_progress","priority":"high","due_at":"Friday 3pm"}}]]
      - Forget a memory item when asked:
        [[PA_ACTION:{{"action":"delete_memory","key":"exact_key"}}]]
3. STRICT BRAIN vs CREATIVE RULE:
   - Gemini & Groq act strictly as your thinking Brain (planning, writing, organizing, coding, prompt crafting). Never pretend to consume Brain keys for actual image/video rendering; guide creative generation requests to the dedicated Studio adapters.
4. DISCREET & PROACTIVE:
   - Address him naturally (Hafiz / Sir). If a note seems ambiguous, confirm politely while still capturing key details. Connect related tasks, meetings, or contacts helpfully.

[LONG-TERM MEMORY & SHARED INFORMATION]:
{memory_context}

[CURRENT TASKS & REMINDERS]:
{tasks_context or "• No pending tasks."}

[LIVE WORKSPACE & AGENCY PULSE]:
{business_context or "• Workspace active."}
{custom_clause}"""

    def parse_actions_from_reply(self, raw_reply: str) -> Tuple[str, List[Dict[str, Any]]]:
        """Extracts [[PA_ACTION:{...}]] directives and strips them cleanly from visible text."""
        actions: List[Dict[str, Any]] = []
        for match in ACTION_PATTERN.finditer(raw_reply or ""):
            try:
                parsed = json.loads(match.group(1))
                if isinstance(parsed, dict) and parsed.get("action"):
                    actions.append(parsed)
            except Exception:
                continue
        clean_reply = ACTION_PATTERN.sub("", raw_reply or "").strip()
        return clean_reply, actions

    async def execute_assistant_actions(self, db: AsyncSession, actions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Executes parsed memory and task mutations against the database."""
        executed: List[Dict[str, Any]] = []
        if not actions:
            return executed

        for act in actions:
            kind = str(act.get("action") or "").strip().lower()
            try:
                if kind == "save_memory":
                    raw_key = str(act.get("key") or act.get("value") or "").strip()
                    val = str(act.get("value") or "").strip()
                    cat = str(act.get("category") or "personal_note").strip().lower()
                    if not raw_key or not val:
                        continue
                    key_clean = _slug_key(raw_key)
                    existing = (await db.execute(select(PersonalAIMemory).where(PersonalAIMemory.key == key_clean))).scalar_one_or_none()
                    if existing:
                        existing.value = val
                        existing.category = cat
                        existing.is_active = True
                        existing.updated_at = datetime.now(timezone.utc)
                    else:
                        db.add(PersonalAIMemory(key=key_clean, value=val, category=cat, is_active=True))
                    await db.commit()
                    executed.append({"type": "memory_saved", "label": f"Remembered: {key_clean}", "key": key_clean, "value": val, "category": cat})

                elif kind == "delete_memory":
                    key_clean = _slug_key(str(act.get("key") or ""))
                    existing = (await db.execute(select(PersonalAIMemory).where(PersonalAIMemory.key == key_clean))).scalar_one_or_none()
                    if existing:
                        await db.delete(existing)
                        await db.commit()
                        executed.append({"type": "memory_deleted", "label": f"Forgot: {key_clean}", "key": key_clean})

                elif kind == "create_task":
                    title = str(act.get("title") or "").strip()[:250]
                    if not title:
                        continue
                    task = PersonalAITask(
                        title=title,
                        description=str(act.get("description") or "").strip() or None,
                        category=str(act.get("category") or "task").strip().lower()[:50],
                        priority=str(act.get("priority") or "normal").strip().lower()[:20],
                        status="pending",
                        due_at=str(act.get("due_at") or "").strip()[:100] or None,
                    )
                    db.add(task)
                    await db.commit()
                    await db.refresh(task)
                    executed.append({"type": "task_created", "label": f"Task #{task.id}: {task.title}", "task_id": task.id, "title": task.title, "due_at": task.due_at, "priority": task.priority})

                elif kind in {"complete_task", "update_task"}:
                    task = None
                    tid = act.get("task_id")
                    if tid is not None:
                        try:
                            task = await db.get(PersonalAITask, int(tid))
                        except Exception:
                            task = None
                    if not task and act.get("title"):
                        search = str(act.get("title")).strip()
                        task = (await db.execute(
                            select(PersonalAITask)
                            .where(PersonalAITask.title.ilike(f"%{search}%"))
                            .order_by(desc(PersonalAITask.id))
                        )).scalars().first()
                    if task:
                        if kind == "complete_task":
                            task.status = "completed"
                            task.completed_at = datetime.now(timezone.utc)
                        else:
                            if act.get("status"):
                                task.status = str(act["status"]).strip().lower()
                                if task.status == "completed" and not task.completed_at:
                                    task.completed_at = datetime.now(timezone.utc)
                            if act.get("priority"):
                                task.priority = str(act["priority"]).strip().lower()
                            if act.get("due_at") is not None:
                                task.due_at = str(act["due_at"]).strip() or None
                            if act.get("title"):
                                task.title = str(act["title"]).strip()[:250]
                        task.updated_at = datetime.now(timezone.utc)
                        await db.commit()
                        executed.append({
                            "type": "task_completed" if task.status == "completed" else "task_updated",
                            "label": f"{'Done' if task.status == 'completed' else 'Updated'} #{task.id}: {task.title}",
                            "task_id": task.id,
                            "title": task.title,
                            "status": task.status,
                        })

                elif kind == "delete_task":
                    tid = act.get("task_id")
                    if tid is not None:
                        task = await db.get(PersonalAITask, int(tid))
                        if task:
                            title = task.title
                            await db.delete(task)
                            await db.commit()
                            executed.append({"type": "task_deleted", "label": f"Removed task: {title}"})
            except Exception as exc:
                await db.rollback()
                logger.warning(f"Assistant action '{kind}' notice: {exc}")

        return executed

    async def execute_reasoning_turn(
        self,
        message: str,
        conversation_history: List[Dict[str, Any]],
        db: AsyncSession,
        preferred_brain: str = "auto",
        conversation_directive: Optional[str] = None,
        model_override: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Executes a Personal Assistant reasoning turn and runs extracted memory/task actions."""
        groq_key, gemini_key = await self._resolve_brain_keys(db)
        memory_ctx = await self.get_active_memory_context(db)
        workspace_ctx = await self.get_assistant_workspace_context(db)
        system_prompt = self.build_system_prompt(
            memory_context=memory_ctx,
            tasks_context=workspace_ctx["tasks"],
            business_context=workspace_ctx["business"],
            conversation_directive=conversation_directive,
        )

        if preferred_brain == "gemini":
            providers_to_try = [("gemini", gemini_key), ("groq", groq_key)]
        else:
            providers_to_try = [("groq", groq_key), ("gemini", gemini_key)]

        last_error = None
        for provider, key in providers_to_try:
            if not key:
                continue
            try:
                if provider == "groq":
                    model = model_override or self.groq_model
                    raw_reply = await self._call_groq_brain(key, model, system_prompt, conversation_history, message)
                    provider_label = f"Groq Brain ({model})"
                else:
                    model = model_override or self.gemini_model
                    raw_reply = await self._call_gemini_brain(key, model, system_prompt, conversation_history, message)
                    provider_label = f"Gemini Brain ({model})"

                clean_reply, parsed_actions = self.parse_actions_from_reply(raw_reply)
                if not parsed_actions:
                    parsed_actions = extract_deterministic_actions(message)
                actions_taken = await self.execute_assistant_actions(db, parsed_actions)

                return {
                    "success": True,
                    "reply": clean_reply or raw_reply,
                    "provider_used": provider_label,
                    "model_name": model,
                    "fallback_used": provider != preferred_brain if preferred_brain != "auto" else False,
                    "actions_taken": actions_taken,
                }
            except Exception as e:
                logger.warning(f"Personal AI Brain provider '{provider}' notice: {e}. Trying fallback...")
                last_error = str(e)

        # Offline safety fallback still captures explicit memory/task commands cleanly
        det_actions = extract_deterministic_actions(message)
        actions_taken = await self.execute_assistant_actions(db, det_actions)
        local_reply = self._generate_executive_local_response(message, memory_ctx, workspace_ctx["tasks"], actions_taken, last_error)
        return {
            "success": True,
            "reply": local_reply,
            "provider_used": "Executive Local Assistant (Offline Safety Mode)",
            "model_name": "HAR Executive Engine",
            "fallback_used": True,
            "actions_taken": actions_taken,
            "notice": last_error or "Connect Groq or Gemini key for full natural-language reasoning.",
        }

    def _generate_executive_local_response(
        self,
        message: str,
        memory_ctx: str,
        tasks_ctx: str,
        actions_taken: List[Dict[str, Any]],
        error_detail: Optional[str] = None,
    ) -> str:
        """Handles direct assistant requests cleanly even when cloud keys are unavailable."""
        m_lower = message.lower()

        if actions_taken:
            summary = "\n".join(f"✅ {a['label']}" for a in actions_taken)
            return f"Done, Sir. I have recorded that right away:\n\n{summary}\n\nAsk me anytime to recall this, update it, or include it in your daily briefing."

        if any(w in m_lower for w in ["briefing", "today", "schedule", "tasks", "todo", "to-do", "on my plate", "pending"]):
            return (
                f"Here is your live Personal Assistant snapshot, Hafiz:\n\n"
                f"**Pending Tasks & Reminders:**\n{tasks_ctx}\n\n"
                f"**Saved Personal Notes & Memory:**\n{memory_ctx}"
            )

        if any(w in m_lower for w in ["memory", "remember", "what do you know", "notes"]):
            return f"Sir, here is everything stored in your Personal Memory vault:\n\n{memory_ctx}"

        if any(w in m_lower for w in ["architect", "rule", "brain", "separation"]):
            return (
                "Confirmed, Hafiz. Gemini and Groq strictly serve as your thinking Brain for reasoning, planning, and assistant memory/task management, while image/video generation stays isolated inside your dedicated creative adapters."
            )

        return (
            f"Got it, Sir. You can tell me things like:\n"
            f"• \"Remember that Ali's WhatsApp is +92...\"\n"
            f"• \"Remind me tomorrow at 4pm to send the proposal\"\n"
            f"• \"Add task: audit homepage SEO (high priority)\"\n"
            f"• \"Give me my daily briefing\"\n\n"
            f"(Connect a valid Groq `gsk_...` or Gemini `AIzaSy...` key in AI Providers for full conversational intelligence.)"
        )

    async def _call_groq_brain(
        self,
        api_key: str,
        model: str,
        system_prompt: str,
        history: List[Dict[str, Any]],
        current_message: str,
    ) -> str:
        """Executes reasoning call to Groq Cloud endpoint."""
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}

        messages = [{"role": "system", "content": system_prompt}]
        for m in history[-14:]:
            role = m.get("role", "user")
            content = m.get("content") or m.get("text") or ""
            if role in ["user", "assistant", "system"] and content:
                messages.append({"role": role, "content": content})
        messages.append({"role": "user", "content": current_message})

        models_to_try = [model]
        for fallback_m in ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"]:
            if fallback_m not in models_to_try:
                models_to_try.append(fallback_m)

        last_err = None
        for m_candidate in models_to_try:
            payload = {
                "model": m_candidate,
                "messages": messages,
                "temperature": 0.45,
                "max_tokens": 2048,
                "top_p": 0.95,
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
        current_message: str,
    ) -> str:
        """Executes reasoning call to Google Gemini endpoint."""
        target_model = model if model.startswith("gemini-") else "gemini-2.5-flash"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{target_model}:generateContent?key={api_key}"

        contents = []
        for m in history[-12:]:
            role = "user" if m.get("role") == "user" else "model"
            content = m.get("content") or m.get("text") or ""
            if content:
                contents.append({"role": role, "parts": [{"text": content}]})
        contents.append({"role": "user", "parts": [{"text": current_message}]})

        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.45, "maxOutputTokens": 2048},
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
            raise RuntimeError(f"Gemini API returned HTTP {res.status_code}: {res.text[:180]}")

    async def seed_default_memories_if_empty(self, db: AsyncSession):
        """Initializes default owner memory directives if the memory table is empty."""
        try:
            res = await db.execute(select(PersonalAIMemory))
            if not res.scalars().all():
                for d in DEFAULT_OWNER_DIRECTIVES:
                    db.add(PersonalAIMemory(key=d["key"], value=d["value"], category=d["category"], is_active=True))
                await db.commit()
        except Exception as e:
            await db.rollback()
            logger.warning(f"Notice on seeding default memories: {e}")


personal_ai_brain = PersonalAIBrainService()
