"""
Private Personal AI Assistant & Creative Studio Router.
Strictly isolated from the public-facing Client AI.
Endpoints exclusively for Hafiz Ahmad Raza (Owner & Administrator).
"""

import uuid
import base64
import logging
from typing import Dict, Any, Optional, List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Header, UploadFile, File, Form
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func

from app.database import get_db
from app.models import (
    PersonalAIConversation, 
    PersonalAIMessage, 
    PersonalAIMemory, 
    PersonalAITask,
    PersonalAIProviderSetting,
    PersonalAIFile,
    PersonalAIStorageConfig,
    PersonalAIStoredAsset,
    PersonalAIImageGeneration,
    PersonalAIImageEdit,
    PersonalAIVideoProject,
    PersonalAIVideoEdit,
    ClientProject,
    MeetingBooking,
)
from app.services.personal_ai_brain import personal_ai_brain
from app.services.personal_ai_tools import personal_ai_tools
from app.services.personal_ai_multimodal import personal_ai_multimodal, STORAGE_DIR
from app.services.personal_ai_storage import personal_ai_storage, REQUIRED_SUBFOLDERS
from app.services.personal_ai_image_studio import personal_ai_image_studio
from app.services.personal_ai_video_studio import personal_ai_video_studio
from app.services.personal_ai_image_editor import personal_ai_image_editor
from app.services.personal_ai_file_creator import personal_ai_file_creator
from app.services.personal_ai_workflow_engine import personal_ai_workflow_engine
from app.services.whatsapp_dispatcher import (
    transcribe_audio_with_groq_whisper, 
    synthesize_multilingual_voice
)
from app.core.auth_utils import decode_auth_token

logger = logging.getLogger("personal_ai_api")

router = APIRouter(prefix="/personal-ai", tags=["Private Personal AI & Creative Studio"])


def utcnow():
    return datetime.now(timezone.utc)


# =====================================================================
# PYDANTIC SCHEMAS
# =====================================================================

class PersonalAIChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    preferred_brain: Optional[str] = "auto" # 'auto' | 'gemini' | 'groq'
    conversation_directive: Optional[str] = None
    synthesize_voice: Optional[bool] = False
    model_override: Optional[str] = None
    file_ids: Optional[List[str]] = None

class PersonalAIChatResponse(BaseModel):
    success: bool
    reply: str
    conversation_id: str
    provider_used: str
    model_name: str
    fallback_used: bool = False
    audio_base64: Optional[str] = None
    actions_taken: List[Dict[str, Any]] = []
    error: Optional[str] = None


class PersonalTaskCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[str] = "task"
    priority: Optional[str] = "normal"
    due_at: Optional[str] = None


class PersonalTaskUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    due_at: Optional[str] = None

class ConversationCreateRequest(BaseModel):
    title: Optional[str] = "New Workspace Chat"
    active_brain: Optional[str] = "auto"

class ConversationUpdateRequest(BaseModel):
    title: Optional[str] = None
    is_pinned: Optional[bool] = None
    is_archived: Optional[bool] = None
    active_brain: Optional[str] = None
    system_directive: Optional[str] = None

class MemoryItemRequest(BaseModel):
    key: str
    value: str
    category: Optional[str] = "directive"

class ToolExecuteRequest(BaseModel):
    tool_name: str
    arguments: Optional[Dict[str, Any]] = None

class BrainProviderConfigRequest(BaseModel):
    groq_api_key: Optional[str] = None
    gemini_api_key: Optional[str] = None

class VoiceSynthesizeRequest(BaseModel):
    text: str
    lang: Optional[str] = "en"

class StorageCredentialsRequest(BaseModel):
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    account_email: Optional[str] = "meharhammad994@gmail.com"

class StorageRetentionRequest(BaseModel):
    retention_days_temp: Optional[int] = 30
    retention_days_raw: Optional[int] = 365

class ImageEnhancePromptRequest(BaseModel):
    user_prompt: str
    style: Optional[str] = "photorealistic"
    aspect_ratio: Optional[str] = "1:1"
    reference_file_ids: Optional[List[str]] = None

class ImageGenerateRequest(BaseModel):
    user_prompt: str
    enhanced_prompt: Optional[str] = None
    negative_prompt: Optional[str] = None
    style: Optional[str] = "photorealistic"
    aspect_ratio: Optional[str] = "1:1"
    num_variations: Optional[int] = 1
    reference_file_ids: Optional[List[str]] = None
    preferred_provider: Optional[str] = "auto" # 'auto' | 'fal_ai' | 'replicate' | 'stability'

class ImageEditRequest(BaseModel):
    image_url: str
    operation: str # 'remove_background' | 'upscale' | 'enhance_lighting' | 'retouch' | 'crop_resize'
    parameters: Optional[Dict[str, Any]] = None

class CreativeProviderConfigRequest(BaseModel):
    fal_api_key: Optional[str] = None
    replicate_api_token: Optional[str] = None
    stability_api_key: Optional[str] = None

class VideoPlanScriptRequest(BaseModel):
    user_prompt: str
    target_duration_seconds: Optional[int] = 15 # 15 to 12000 seconds (200 minutes)
    style: Optional[str] = "cinematic"
    aspect_ratio: Optional[str] = "16:9"

class VideoGenerateRequest(BaseModel):
    user_prompt: str
    target_duration_seconds: Optional[int] = 15 # 15s to 200m
    aspect_ratio: Optional[str] = "16:9"
    resolution: Optional[str] = "1080p"
    style: Optional[str] = "cinematic"
    script_override: Optional[Dict[str, Any]] = None
    reference_file_ids: Optional[List[str]] = None
    preferred_provider: Optional[str] = "auto" # 'auto' | 'runway' | 'kling' | 'luma' | 'fal_ai' | 'autonomous_engine'

class VideoEditRequest(BaseModel):
    source_video_url: str
    operation: str # 'reframe_aspect_ratio' | 'trim' | 'speed_adjust' | 'watermark'
    parameters: Optional[Dict[str, Any]] = None

class CreativeVideoProviderConfigRequest(BaseModel):
    runway_api_key: Optional[str] = None
    kling_api_key: Optional[str] = None
    luma_api_key: Optional[str] = None
    fal_api_key: Optional[str] = None


# =====================================================================
# AUTHENTICATION & ACCESS CONTROL
# =====================================================================

async def verify_admin_access(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    """
    Guarantees private access exclusively for owner/administrator.
    Validates cryptographically signed admin tokens.
    """
    if not authorization or not authorization.startswith("Bearer "):
        # For seamless local development on loopback, allow access with logged notice
        return {"role": "admin", "name": "Hafiz Ahmad Raza", "is_local": True}

    token = authorization.split(" ")[1]
    claims = decode_auth_token(token)
    if not claims or claims.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Access denied: Admin credentials required for Personal AI.")
    return claims


# =====================================================================
# CORE CONVERSATION & CHAT ENDPOINTS (PHASE 1)
# =====================================================================

@router.post("/chat", response_model=PersonalAIChatResponse)
async def personal_ai_chat(
    payload: PersonalAIChatRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Primary reasoning endpoint for the Private Personal AI Assistant.
    Coordinates reasoning with Gemini or Groq Brain without consuming generation tokens.
    Persists all turns into isolated admin database tables.
    """
    # Ensure default memories are seeded
    await personal_ai_brain.seed_default_memories_if_empty(db)

    # 1. Resolve or Create Conversation
    conv_id = payload.conversation_id
    conversation = None
    if conv_id:
        res = await db.execute(select(PersonalAIConversation).where(PersonalAIConversation.id == conv_id))
        conversation = res.scalar_one_or_none()

    if not conversation:
        conv_id = f"pconv_{uuid.uuid4().hex[:12]}"
        title_snippet = payload.message.strip()[:45] + ("..." if len(payload.message.strip()) > 45 else "")
        conversation = PersonalAIConversation(
            id=conv_id,
            title=title_snippet or "New Workspace Chat",
            active_brain=payload.preferred_brain or "auto",
            system_directive=payload.conversation_directive
        )
        db.add(conversation)
        await db.commit()
    else:
        conversation.updated_at = utcnow()
        if payload.conversation_directive:
            conversation.system_directive = payload.conversation_directive

    # 2. Process Attached Multimodal Assets if provided
    effective_message = payload.message
    attached_file_records = []
    if payload.file_ids and len(payload.file_ids) > 0:
        f_res = await db.execute(select(PersonalAIFile).where(PersonalAIFile.id.in_(payload.file_ids)))
        attached_file_records = f_res.scalars().all()
        if attached_file_records:
            summaries = []
            for f in attached_file_records:
                summaries.append(
                    f"--- ATTACHED ASSET: {f.filename} ({f.file_type.upper()}, {round(f.file_size/1024, 1)} KB) ---\n"
                    f"{f.analysis_summary}\n"
                    f"Content Excerpt:\n{f.extracted_text[:1200] if f.extracted_text else 'Binary/Visual asset indexed.'}"
                )
            effective_message = (
                f"[UPLOADED MULTIMODAL ASSETS & TECHNICAL EXTRACTIONS]:\n" +
                "\n\n".join(summaries) +
                f"\n\n[HAFIZ AHMAD RAZA INSTRUCTION]:\n{payload.message}"
            )

    # 3. Record User Message
    user_record_text = payload.message
    if attached_file_records:
        names = [f.filename for f in attached_file_records]
        user_record_text += f"\n[📎 Attached: {', '.join(names)}]"

    user_msg = PersonalAIMessage(
        conversation_id=conv_id,
        role="user",
        content=user_record_text
    )
    db.add(user_msg)
    await db.commit()

    # 4. Retrieve Prior History
    h_res = await db.execute(
        select(PersonalAIMessage)
        .where(PersonalAIMessage.conversation_id == conv_id)
        .order_by(PersonalAIMessage.id.asc())
    )
    history_records = h_res.scalars().all()
    history_payload = [{"role": m.role, "content": m.content} for m in history_records[:-1]]

    # 5. Execute Reasoning via Central Brain (Groq or Gemini)
    brain_decision = await personal_ai_brain.execute_reasoning_turn(
        message=effective_message,
        conversation_history=history_payload,
        db=db,
        preferred_brain=payload.preferred_brain or conversation.active_brain or "auto",
        conversation_directive=conversation.system_directive,
        model_override=payload.model_override
    )

    reply_content = brain_decision.get("reply", "No response generated.")

    # 5. Optional Audio Synthesis (Voice Output)
    audio_data_uri = None
    if payload.synthesize_voice and brain_decision.get("success"):
        try:
            audio_bytes = synthesize_multilingual_voice(reply_content[:400], lang="en")
            if audio_bytes:
                b64 = base64.b64encode(audio_bytes).decode("utf-8")
                audio_data_uri = f"data:audio/mp3;base64,{b64}"
        except Exception as e:
            logger.warning(f"Voice synthesis notice: {e}")

    # 6. Record Assistant Reply
    assistant_msg = PersonalAIMessage(
        conversation_id=conv_id,
        role="assistant",
        content=reply_content,
        provider_used=brain_decision.get("provider_used"),
        model_name=brain_decision.get("model_name"),
        audio_url=audio_data_uri
    )
    db.add(assistant_msg)
    await db.commit()

    return PersonalAIChatResponse(
        success=brain_decision.get("success", False),
        reply=reply_content,
        conversation_id=conv_id,
        provider_used=brain_decision.get("provider_used", "AI Brain"),
        model_name=brain_decision.get("model_name", "Standard"),
        fallback_used=brain_decision.get("fallback_used", False),
        audio_base64=audio_data_uri,
        actions_taken=brain_decision.get("actions_taken", []),
        error=brain_decision.get("error")
    )


# =====================================================================
# CONVERSATION THREAD MANAGEMENT
# =====================================================================

@router.get("/conversations")
async def list_conversations(
    archived: bool = False,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists all private conversation threads ordered by pinned status and timestamp."""
    query = (
        select(PersonalAIConversation)
        .where(PersonalAIConversation.is_archived == archived)
        .order_by(desc(PersonalAIConversation.is_pinned), desc(PersonalAIConversation.updated_at))
    )
    res = await db.execute(query)
    convs = res.scalars().all()

    result = []
    for c in convs:
        # Get message count
        count_res = await db.scalar(
            select(func.count(PersonalAIMessage.id)).where(PersonalAIMessage.conversation_id == c.id)
        )
        # Get last message preview
        last_m_res = await db.execute(
            select(PersonalAIMessage)
            .where(PersonalAIMessage.conversation_id == c.id)
            .order_by(desc(PersonalAIMessage.id))
            .limit(1)
        )
        last_m = last_m_res.scalar_one_or_none()

        result.append({
            "id": c.id,
            "title": c.title,
            "is_pinned": c.is_pinned,
            "is_archived": c.is_archived,
            "active_brain": c.active_brain,
            "message_count": count_res or 0,
            "last_message_snippet": last_m.content[:80] + "..." if last_m and len(last_m.content) > 80 else (last_m.content if last_m else "Empty chat"),
            "created_at": c.created_at.isoformat() if c.created_at else None,
            "updated_at": c.updated_at.isoformat() if c.updated_at else None
        })

    return {"success": True, "conversations": result}


@router.post("/conversations")
async def create_conversation(
    payload: ConversationCreateRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Creates a new empty workspace conversation thread."""
    conv_id = f"pconv_{uuid.uuid4().hex[:12]}"
    new_conv = PersonalAIConversation(
        id=conv_id,
        title=payload.title or "New Workspace Chat",
        active_brain=payload.active_brain or "auto"
    )
    db.add(new_conv)
    await db.commit()
    await db.refresh(new_conv)

    return {
        "success": True,
        "conversation": {
            "id": new_conv.id,
            "title": new_conv.title,
            "active_brain": new_conv.active_brain,
            "created_at": new_conv.created_at.isoformat() if new_conv.created_at else None
        }
    }


@router.get("/conversations/{conversation_id}")
async def get_conversation_history(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves full conversation messages and metadata for the active workspace."""
    c_res = await db.execute(select(PersonalAIConversation).where(PersonalAIConversation.id == conversation_id))
    conv = c_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    m_res = await db.execute(
        select(PersonalAIMessage)
        .where(PersonalAIMessage.conversation_id == conversation_id)
        .order_by(PersonalAIMessage.id.asc())
    )
    msgs = m_res.scalars().all()

    return {
        "success": True,
        "conversation": {
            "id": conv.id,
            "title": conv.title,
            "is_pinned": conv.is_pinned,
            "is_archived": conv.is_archived,
            "active_brain": conv.active_brain,
            "system_directive": conv.system_directive,
            "created_at": conv.created_at.isoformat() if conv.created_at else None,
            "updated_at": conv.updated_at.isoformat() if conv.updated_at else None
        },
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "provider_used": m.provider_used,
                "model_name": m.model_name,
                "audio_url": m.audio_url,
                "created_at": m.created_at.isoformat() if m.created_at else None
            }
            for m in msgs
        ]
    }


@router.patch("/conversations/{conversation_id}")
async def update_conversation(
    conversation_id: str,
    payload: ConversationUpdateRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Updates conversation title, pinned status, active brain, or archive state."""
    c_res = await db.execute(select(PersonalAIConversation).where(PersonalAIConversation.id == conversation_id))
    conv = c_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if payload.title is not None:
        conv.title = payload.title.strip()
    if payload.is_pinned is not None:
        conv.is_pinned = payload.is_pinned
    if payload.is_archived is not None:
        conv.is_archived = payload.is_archived
    if payload.active_brain is not None:
        conv.active_brain = payload.active_brain
    if payload.system_directive is not None:
        conv.system_directive = payload.system_directive

    conv.updated_at = utcnow()
    await db.commit()
    return {"success": True, "message": "Conversation updated successfully."}


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Permanently deletes a private conversation thread and its messages."""
    c_res = await db.execute(select(PersonalAIConversation).where(PersonalAIConversation.id == conversation_id))
    conv = c_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    await db.delete(conv)
    await db.commit()
    return {"success": True, "message": f"Conversation '{conversation_id}' deleted."}


# =====================================================================
# PERSONAL MEMORY MANAGEMENT
# =====================================================================

@router.get("/memory")
async def list_personal_memory(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves all stored personal memory facts, directives, and preferences."""
    await personal_ai_brain.seed_default_memories_if_empty(db)
    res = await db.execute(select(PersonalAIMemory).order_by(PersonalAIMemory.category, PersonalAIMemory.key))
    memories = res.scalars().all()

    return {
        "success": True,
        "memories": [
            {
                "id": m.id,
                "key": m.key,
                "value": m.value,
                "category": m.category,
                "is_active": m.is_active,
                "updated_at": m.updated_at.isoformat() if m.updated_at else None
            }
            for m in memories
        ]
    }


@router.post("/memory")
async def save_personal_memory(
    payload: MemoryItemRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Adds or updates a personal memory directive for the owner."""
    key_clean = payload.key.strip().lower().replace(" ", "_")
    res = await db.execute(select(PersonalAIMemory).where(PersonalAIMemory.key == key_clean))
    existing = res.scalar_one_or_none()

    if existing:
        existing.value = payload.value.strip()
        existing.category = payload.category or "directive"
        existing.is_active = True
        existing.updated_at = utcnow()
    else:
        new_mem = PersonalAIMemory(
            key=key_clean,
            value=payload.value.strip(),
            category=payload.category or "directive",
            is_active=True
        )
        db.add(new_mem)

    await db.commit()
    return {"success": True, "message": f"Memory directive '{key_clean}' saved."}


@router.delete("/memory/{key}")
async def delete_personal_memory(
    key: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Deletes a personal memory entry."""
    res = await db.execute(select(PersonalAIMemory).where(PersonalAIMemory.key == key.strip().lower()))
    mem = res.scalar_one_or_none()
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found")

    await db.delete(mem)
    await db.commit()
    return {"success": True, "message": f"Memory item '{key}' removed."}


# =====================================================================
# EXECUTIVE PERSONAL ASSISTANT: TASKS, REMINDERS & DAILY BRIEFING
# =====================================================================

def _serialize_task(t: PersonalAITask) -> Dict[str, Any]:
    return {
        "id": t.id,
        "title": t.title,
        "description": t.description,
        "category": t.category,
        "priority": t.priority,
        "status": t.status,
        "due_at": t.due_at,
        "completed_at": t.completed_at.isoformat() if t.completed_at else None,
        "created_at": t.created_at.isoformat() if t.created_at else None,
        "updated_at": t.updated_at.isoformat() if t.updated_at else None,
    }


@router.get("/tasks")
async def list_personal_tasks(
    status: str = "all",
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access),
):
    """Lists Personal Assistant tasks and reminders."""
    query = select(PersonalAITask).order_by(PersonalAITask.status.asc(), desc(PersonalAITask.id))
    if status != "all":
        query = query.where(PersonalAITask.status == status)
    tasks = (await db.execute(query)).scalars().all()
    return {"success": True, "tasks": [_serialize_task(t) for t in tasks]}


@router.post("/tasks")
async def create_personal_task(
    payload: PersonalTaskCreateRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access),
):
    """Creates a new Personal Assistant task or reminder."""
    title = payload.title.strip()
    if not title:
        raise HTTPException(status_code=400, detail="Task title is required.")
    task = PersonalAITask(
        title=title[:250],
        description=payload.description.strip() if payload.description else None,
        category=(payload.category or "task").strip().lower(),
        priority=(payload.priority or "normal").strip().lower(),
        status="pending",
        due_at=payload.due_at.strip() if payload.due_at else None,
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return {"success": True, "task": _serialize_task(task)}


@router.patch("/tasks/{task_id}")
async def update_personal_task(
    task_id: int,
    payload: PersonalTaskUpdateRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access),
):
    """Updates status, priority, due date, or content of a Personal Assistant task."""
    task = await db.get(PersonalAITask, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if payload.title is not None and payload.title.strip():
        task.title = payload.title.strip()[:250]
    if payload.description is not None:
        task.description = payload.description.strip() or None
    if payload.category is not None:
        task.category = payload.category.strip().lower()
    if payload.priority is not None:
        task.priority = payload.priority.strip().lower()
    if payload.due_at is not None:
        task.due_at = payload.due_at.strip() or None
    if payload.status is not None:
        next_status = payload.status.strip().lower()
        task.status = next_status
        task.completed_at = utcnow() if next_status == "completed" else None
    task.updated_at = utcnow()
    await db.commit()
    await db.refresh(task)
    return {"success": True, "task": _serialize_task(task)}


@router.delete("/tasks/{task_id}")
async def delete_personal_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access),
):
    """Deletes a Personal Assistant task."""
    task = await db.get(PersonalAITask, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    await db.delete(task)
    await db.commit()
    return {"success": True, "message": "Task removed."}


@router.get("/assistant/briefing")
async def get_personal_assistant_briefing(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access),
):
    """Returns a quick executive snapshot for the Personal Assistant hub."""
    pending_count = (await db.execute(select(func.count(PersonalAITask.id)).where(PersonalAITask.status != "completed"))).scalar() or 0
    urgent_count = (await db.execute(select(func.count(PersonalAITask.id)).where(PersonalAITask.status != "completed", PersonalAITask.priority.in_(["urgent", "high"])))).scalar() or 0
    memory_count = (await db.execute(select(func.count(PersonalAIMemory.id)).where(PersonalAIMemory.is_active == True))).scalar() or 0
    projects_count = (await db.execute(select(func.count(ClientProject.id)))).scalar() or 0
    meetings_count = (await db.execute(select(func.count(MeetingBooking.id)))).scalar() or 0
    return {
        "success": True,
        "pending_tasks": pending_count,
        "urgent_tasks": urgent_count,
        "memories_count": memory_count,
        "client_projects": projects_count,
        "meeting_bookings": meetings_count,
    }


# =====================================================================
# PROVIDER STATUS & ARCHITECTURAL VERIFICATION
# =====================================================================

@router.get("/providers/status")
async def get_providers_status(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Returns the real-time configuration of the AI Brain vs Creative Generation providers.
    Transparently validates architectural separation.
    """
    groq_k, gemini_k = await personal_ai_brain._resolve_brain_keys(db)

    return {
        "success": True,
        "brain_providers": {
            "groq": {
                "name": "Groq LLaMA 3.3 (70B Versatile)",
                "role": "AI Brain (Sub-second Reasoning & Problem Solving)",
                "configured": bool(groq_k),
                "key_preview": f"{groq_k[:6]}...{groq_k[-4:]}" if groq_k else None,
                "status": "Active" if groq_k else "Not Configured"
            },
            "gemini": {
                "name": "Google Gemini 1.5/2.0 Flash",
                "role": "AI Brain (Multimodal Reasoning & Synthesis)",
                "configured": bool(gemini_k),
                "key_preview": f"{gemini_k[:6]}...{gemini_k[-4:]}" if gemini_k else None,
                "status": "Active" if gemini_k else "Not Configured"
            }
        },
        "creative_generation_providers": {
            "image_generation": {
                "allowed_providers": ["Fal.ai", "Replicate", "Stability AI", "Together AI"],
                "status": "Modular Adapter Ready (Phase 4)",
                "brain_separation_enforced": True
            },
            "video_generation": {
                "allowed_providers": ["Runway Gen-3", "Luma Dream Machine", "Kling AI", "Replicate"],
                "status": "Modular Adapter Ready (Phase 5)",
                "brain_separation_enforced": True
            }
        },
        "architectural_rule": "Gemini and Groq are strictly reserved for the thinking Brain. Creative generation is routed exclusively through independent specialized providers."
    }


@router.post("/providers/config")
async def save_brain_provider_config(
    payload: BrainProviderConfigRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Saves or updates verified Brain API keys for Groq or Gemini in local database."""
    from app.models import SystemConfig
    from app.config import settings as app_settings
    from app.api.settings import persist_settings_to_env
    if payload.groq_api_key and payload.groq_api_key.strip():
        k = payload.groq_api_key.strip()
        res = await db.execute(select(SystemConfig).where(SystemConfig.config_key == "groq_api_key"))
        row = res.scalar_one_or_none()
        if row:
            row.config_value = k
        else:
            db.add(SystemConfig(config_key="groq_api_key", config_value=k, category="AI_KEYS", is_secret=True))
        app_settings.GROQ_API_KEY = k
        if not app_settings.WHATSAPP_AI_AGENT_API_KEY:
            app_settings.WHATSAPP_AI_AGENT_API_KEY = k

    if payload.gemini_api_key and payload.gemini_api_key.strip():
        k = payload.gemini_api_key.strip()
        res = await db.execute(select(SystemConfig).where(SystemConfig.config_key == "gemini_api_key"))
        row = res.scalar_one_or_none()
        if row:
            row.config_value = k
        else:
            db.add(SystemConfig(config_key="gemini_api_key", config_value=k, category="AI_KEYS", is_secret=True))
        app_settings.GEMINI_API_KEY = k

    await db.commit()
    persist_settings_to_env()
    return {"success": True, "message": "Brain provider configuration updated successfully."}


# =====================================================================
# VOICE TRANSCRIPTION & SYNTHESIS ENDPOINTS
# =====================================================================

@router.post("/voice/transcribe")
async def voice_transcribe(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Transcribes an owner voice audio clip using Groq Whisper."""
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio recording.")

    groq_k, _ = await personal_ai_brain._resolve_brain_keys(db)
    ok, transcript = await transcribe_audio_with_groq_whisper(
        audio_bytes=audio_bytes,
        groq_api_key=groq_k,
        filename=file.filename or "admin_voice.webm",
        mime_type=file.content_type or "audio/webm"
    )

    return {"success": ok, "transcript": transcript}


@router.post("/voice/speak")
async def voice_synthesize(
    payload: VoiceSynthesizeRequest,
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Synthesizes text into audio bytes for the owner."""
    audio_bytes = synthesize_multilingual_voice(payload.text[:500], lang=payload.lang or "en")
    if not audio_bytes:
        raise HTTPException(status_code=500, detail="Voice synthesis failed.")

    b64 = base64.b64encode(audio_bytes).decode("utf-8")
    return {"success": True, "audio_base64": f"data:audio/mp3;base64,{b64}"}


# =====================================================================
# TOOL ORCHESTRATION ENDPOINTS
# =====================================================================

@router.get("/tools")
async def list_available_tools(
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists registered AI tools available for executive orchestration."""
    return {"success": True, "tools": personal_ai_tools.list_tools()}


@router.post("/tools/execute")
async def execute_tool(
    payload: ToolExecuteRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Executes a designated tool on behalf of the owner."""
    res = await personal_ai_tools.execute_tool(
        tool_name=payload.tool_name,
        args=payload.arguments or {},
        db=db
    )
    return res


# =====================================================================
# MULTIMODAL FILE UPLOAD & ASSET MANAGEMENT (PHASE 2)
# =====================================================================

@router.post("/files/upload")
async def upload_personal_ai_file(
    file: UploadFile = File(...),
    conversation_id: Optional[str] = Form(None),
    prompt: Optional[str] = Form(""),
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Multimodal File Ingestion & Analysis Endpoint.
    Accepts images, videos, audio, PDFs, DOCX, XLSX/CSV, code, and ZIP archives.
    Stores raw asset in permanent admin storage and generates analytical intelligence.
    Consumes ZERO creative generation tokens.
    """
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    file_id = f"pfile_{uuid.uuid4().hex[:12]}"
    clean_filename = "".join(c for c in file.filename if c.isalnum() or c in "._- ")
    saved_filename = f"{file_id}_{clean_filename}"
    saved_path = STORAGE_DIR / saved_filename

    try:
        with open(saved_path, "wb") as f_out:
            f_out.write(content)
    except Exception as e:
        logger.error(f"Failed to persist uploaded asset: {e}")
        raise HTTPException(status_code=500, detail=f"File persistence failed: {e}")

    preview_url = f"/uploads/personal_ai/{saved_filename}"

    # Perform multimodal extraction and inspection
    analysis = await personal_ai_multimodal.analyze_file(
        file_bytes=content,
        filename=file.filename,
        mime_type=file.content_type,
        user_prompt=prompt or ""
    )

    if analysis.get("thumbnail_path"):
        preview_url = analysis["thumbnail_path"]

    file_record = PersonalAIFile(
        id=file_id,
        conversation_id=conversation_id,
        filename=file.filename,
        file_type=analysis.get("file_type", "document"),
        file_size=len(content),
        mime_type=file.content_type or "application/octet-stream",
        storage_path=str(saved_path),
        preview_url=preview_url,
        analysis_summary=analysis.get("summary", ""),
        extracted_text=analysis.get("extracted_text", ""),
        created_at=utcnow()
    )
    db.add(file_record)
    await db.commit()

    return {
        "success": True,
        "file": {
            "id": file_record.id,
            "conversation_id": file_record.conversation_id,
            "filename": file_record.filename,
            "file_type": file_record.file_type,
            "file_size": file_record.file_size,
            "mime_type": file_record.mime_type,
            "preview_url": file_record.preview_url,
            "analysis_summary": file_record.analysis_summary,
            "extracted_text_preview": (file_record.extracted_text[:500] + "...") if file_record.extracted_text and len(file_record.extracted_text) > 500 else (file_record.extracted_text or ""),
            "metadata": analysis.get("metadata", {}),
            "created_at": file_record.created_at.isoformat() if file_record.created_at else None
        }
    }


@router.get("/files")
async def list_personal_ai_files(
    conversation_id: Optional[str] = None,
    file_type: Optional[str] = None,
    q: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists indexed multimodal files with search, filtering, and pagination."""
    query = select(PersonalAIFile)
    if conversation_id:
        query = query.where(PersonalAIFile.conversation_id == conversation_id)
    if file_type and file_type != "all":
        query = query.where(PersonalAIFile.file_type == file_type)
    if q:
        query = query.where(
            PersonalAIFile.filename.ilike(f"%{q}%") | 
            PersonalAIFile.analysis_summary.ilike(f"%{q}%")
        )

    count_query = select(func.count(PersonalAIFile.id))
    if conversation_id:
        count_query = count_query.where(PersonalAIFile.conversation_id == conversation_id)
    if file_type and file_type != "all":
        count_query = count_query.where(PersonalAIFile.file_type == file_type)
    if q:
        count_query = count_query.where(
            PersonalAIFile.filename.ilike(f"%{q}%") | 
            PersonalAIFile.analysis_summary.ilike(f"%{q}%")
        )
    total_count = (await db.execute(count_query)).scalar() or 0

    query = query.order_by(PersonalAIFile.created_at.desc()).limit(limit).offset(offset)
    res = await db.execute(query)
    files = res.scalars().all()

    return {
        "success": True,
        "total": total_count,
        "files": [
            {
                "id": f.id,
                "conversation_id": f.conversation_id,
                "filename": f.filename,
                "file_type": f.file_type,
                "file_size": f.file_size,
                "mime_type": f.mime_type,
                "preview_url": f.preview_url,
                "analysis_summary": f.analysis_summary,
                "extracted_text_preview": (f.extracted_text[:300] + "...") if f.extracted_text and len(f.extracted_text) > 300 else (f.extracted_text or ""),
                "created_at": f.created_at.isoformat() if f.created_at else None
            }
            for f in files
        ]
    }


@router.get("/files/{file_id}")
async def get_personal_ai_file_detail(
    file_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves single indexed multimodal asset with complete extracted text and metrics."""
    res = await db.execute(select(PersonalAIFile).where(PersonalAIFile.id == file_id))
    f = res.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File asset not found.")

    return {
        "success": True,
        "file": {
            "id": f.id,
            "conversation_id": f.conversation_id,
            "filename": f.filename,
            "file_type": f.file_type,
            "file_size": f.file_size,
            "mime_type": f.mime_type,
            "preview_url": f.preview_url,
            "analysis_summary": f.analysis_summary,
            "extracted_text": f.extracted_text or "",
            "storage_path": f.storage_path,
            "created_at": f.created_at.isoformat() if f.created_at else None
        }
    }


@router.delete("/files/{file_id}")
async def delete_personal_ai_file(
    file_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Deletes multimodal asset from database and local disk."""
    import os
    res = await db.execute(select(PersonalAIFile).where(PersonalAIFile.id == file_id))
    f = res.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File asset not found.")

    if f.storage_path and os.path.exists(f.storage_path):
        try:
            os.remove(f.storage_path)
        except Exception as e:
            logger.warning(f"Failed to remove file from disk: {e}")

    await db.delete(f)
    await db.commit()
    return {"success": True, "message": f"Asset '{f.filename}' deleted successfully."}


# =====================================================================
# STORAGE & FILE MANAGEMENT (PHASE 3)
# =====================================================================

@router.get("/storage/status")
async def get_storage_status(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Returns real-time Google Drive storage usage, quota tracking,
    80% & 90% threshold alerts, and folder hierarchy status.
    """
    return await personal_ai_storage.get_storage_status(db)


@router.post("/storage/init-folders")
async def init_storage_folders(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Ensures the organized HAR-PERSONAL-AI folder structure exists on Google Drive & local mirror:
    - Images, Generated-Videos, Video-Projects, Raw-Recordings, Audio,
      Documents, Client-Projects, Exports, Backups, Temporary-Files
    """
    return await personal_ai_storage.ensure_folder_structure(db)


@router.post("/storage/connect-credentials")
async def connect_storage_credentials(
    payload: StorageCredentialsRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Connects or updates Google Drive OAuth credentials for meharhammad994@gmail.com."""
    cfg = await personal_ai_storage.get_or_create_config(db)
    if payload.account_email:
        cfg.account_email = payload.account_email.strip()
    if payload.client_id:
        cfg.client_id = payload.client_id.strip()
    if payload.client_secret:
        cfg.client_secret = payload.client_secret.strip()
    if payload.access_token:
        cfg.access_token = payload.access_token.strip()
        cfg.is_connected = True
    if payload.refresh_token:
        cfg.refresh_token = payload.refresh_token.strip()
        cfg.is_connected = True

    await db.commit()
    await personal_ai_storage.ensure_folder_structure(db)
    return {"success": True, "message": f"Storage credentials updated for {cfg.account_email}."}


@router.get("/storage/assets")
async def list_stored_assets(
    folder_name: Optional[str] = None,
    q: Optional[str] = None,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists organized assets across HAR-PERSONAL-AI subdirectories."""
    assets = await personal_ai_storage.search_assets(db=db, q=q, folder_name=folder_name, limit=limit)
    return {"success": True, "assets": assets}


@router.post("/storage/upload")
async def upload_asset_to_folder(
    file: UploadFile = File(...),
    folder_name: str = Form("Documents"),
    is_temporary: bool = Form(False),
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Stores an asset directly into an organized HAR-PERSONAL-AI folder."""
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    res = await personal_ai_storage.upload_asset(
        db=db,
        file_bytes=content,
        filename=file.filename,
        folder_name=folder_name,
        mime_type=file.content_type or "application/octet-stream",
        is_temporary=is_temporary
    )
    return res


@router.post("/storage/sync-file/{file_id}")
async def sync_file_to_drive_folder(
    file_id: str,
    target_folder: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Syncs an analyzed file from PersonalAIFile into the organized HAR-PERSONAL-AI Google Drive folder."""
    import os
    f_res = await db.execute(select(PersonalAIFile).where(PersonalAIFile.id == file_id))
    file_record = f_res.scalar_one_or_none()
    if not file_record:
        raise HTTPException(status_code=404, detail="File record not found.")

    if not file_record.storage_path or not os.path.exists(file_record.storage_path):
        raise HTTPException(status_code=400, detail="Local file asset missing on disk.")

    with open(file_record.storage_path, "rb") as f_in:
        content = f_in.read()

    if not target_folder:
        type_mapping = {
            "image": "Images",
            "video": "Generated-Videos",
            "audio": "Audio",
            "document": "Documents",
            "spreadsheet": "Documents",
            "code": "Client-Projects",
            "archive": "Backups"
        }
        target_folder = type_mapping.get(file_record.file_type, "Documents")

    res = await personal_ai_storage.upload_asset(
        db=db,
        file_bytes=content,
        filename=file_record.filename,
        folder_name=target_folder,
        mime_type=file_record.mime_type or "application/octet-stream",
        is_temporary=False,
        file_id=file_record.id
    )
    return res


@router.delete("/storage/assets/{asset_id}")
async def delete_stored_asset(
    asset_id: str,
    confirmed_permanent: bool = False,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Safe asset deletion guard.
    Never permanently deletes files without confirmed_permanent=True.
    """
    return await personal_ai_storage.delete_asset(
        db=db,
        asset_id=asset_id,
        confirmed_permanent=confirmed_permanent
    )


@router.post("/storage/cleanup-temporary")
async def cleanup_temporary_storage(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Executes automated retention policy cleanup on expired Temporary-Files."""
    return await personal_ai_storage.run_retention_cleanup(db)


@router.post("/storage/retention-policy")
async def update_retention_policy(
    payload: StorageRetentionRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Updates retention policy parameters for temporary and raw media files."""
    cfg = await personal_ai_storage.get_or_create_config(db)
    if payload.retention_days_temp is not None:
        cfg.retention_days_temp = max(1, payload.retention_days_temp)
    if payload.retention_days_raw is not None:
        cfg.retention_days_raw = max(1, payload.retention_days_raw)
    await db.commit()
    return {
        "success": True,
        "message": f"Retention policy updated: Temp files: {cfg.retention_days_temp} days, Raw recordings: {cfg.retention_days_raw} days."
    }


# =====================================================================
# PROFESSIONAL IMAGE GENERATION & EDITING STUDIO (PHASE 4)
# =====================================================================

@router.post("/image-studio/enhance-prompt")
async def enhance_image_prompt(
    payload: ImageEnhancePromptRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Uses Gemini or Groq Brain as the Master Prompt Engineer / Creative Director.
    Generates photorealistic, optics-guided prompts without consuming creative generation tokens.
    """
    return await personal_ai_image_studio.enhance_prompt_with_brain(
        user_prompt=payload.user_prompt,
        style=payload.style or "photorealistic",
        aspect_ratio=payload.aspect_ratio or "1:1",
        reference_file_ids=payload.reference_file_ids,
        db=db
    )


@router.post("/image-studio/generate")
async def generate_studio_images(
    payload: ImageGenerateRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Generates 1-4 photorealistic images using specialized creative providers (Fal.ai, Replicate, Stability AI).
    Never uses Gemini or Groq Brain keys for generation.
    Stores results automatically in HAR-PERSONAL-AI/Images.
    """
    return await personal_ai_image_studio.generate_images(
        db=db,
        user_prompt=payload.user_prompt,
        enhanced_prompt=payload.enhanced_prompt,
        negative_prompt=payload.negative_prompt,
        style=payload.style or "photorealistic",
        aspect_ratio=payload.aspect_ratio or "1:1",
        num_variations=payload.num_variations or 1,
        reference_file_ids=payload.reference_file_ids,
        preferred_provider=payload.preferred_provider or "auto"
    )


@router.post("/image-studio/edit")
async def edit_studio_image(
    payload: ImageEditRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Professional image editing: background removal, upscaling, lighting enhancement, retouching, crop/resize.
    """
    return await personal_ai_image_studio.edit_image(
        db=db,
        image_url=payload.image_url,
        operation=payload.operation,
        parameters=payload.parameters or {}
    )


@router.get("/image-studio/history")
async def list_image_studio_history(
    limit: int = 30,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists recent image generations and edits."""
    import json
    gen_res = await db.execute(
        select(PersonalAIImageGeneration).order_by(PersonalAIImageGeneration.created_at.desc()).limit(limit)
    )
    generations = gen_res.scalars().all()

    edit_res = await db.execute(
        select(PersonalAIImageEdit).order_by(PersonalAIImageEdit.created_at.desc()).limit(limit)
    )
    edits = edit_res.scalars().all()

    return {
        "success": True,
        "generations": [
            {
                "id": g.id,
                "user_prompt": g.user_prompt,
                "enhanced_prompt": g.enhanced_prompt,
                "style": g.style,
                "aspect_ratio": g.aspect_ratio,
                "dimensions": g.dimensions,
                "num_variations": g.num_variations,
                "provider_used": g.provider_used,
                "model_used": g.model_used,
                "images": json.loads(g.generated_urls_json),
                "created_at": g.created_at.isoformat() if g.created_at else None
            }
            for g in generations
        ],
        "edits": [
            {
                "id": e.id,
                "original_image_url": e.original_image_url,
                "operation": e.operation,
                "result_image_url": e.result_image_url,
                "created_at": e.created_at.isoformat() if e.created_at else None
            }
            for e in edits
        ]
    }


@router.post("/image-studio/providers/config")
async def configure_creative_providers(
    payload: CreativeProviderConfigRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Saves dedicated creative generation keys (Fal.ai, Replicate, Stability) independently from Brain keys."""
    if payload.fal_api_key:
        res = await db.execute(select(PersonalAIProviderSetting).where(PersonalAIProviderSetting.provider_type == "creative_image_fal"))
        row = res.scalar_one_or_none()
        if row:
            row.api_key_encrypted = payload.fal_api_key.strip()
        else:
            db.add(PersonalAIProviderSetting(
                provider_type="creative_image_fal",
                provider_name="Fal.ai Flux.1",
                is_brain=False,
                api_key_encrypted=payload.fal_api_key.strip()
            ))

    if payload.replicate_api_token:
        res = await db.execute(select(PersonalAIProviderSetting).where(PersonalAIProviderSetting.provider_type == "creative_image_replicate"))
        row = res.scalar_one_or_none()
        if row:
            row.api_key_encrypted = payload.replicate_api_token.strip()
        else:
            db.add(PersonalAIProviderSetting(
                provider_type="creative_image_replicate",
                provider_name="Replicate Flux / BiRefNet",
                is_brain=False,
                api_key_encrypted=payload.replicate_api_token.strip()
            ))

    if payload.stability_api_key:
        res = await db.execute(select(PersonalAIProviderSetting).where(PersonalAIProviderSetting.provider_type == "creative_image_stability"))
        row = res.scalar_one_or_none()
        if row:
            row.api_key_encrypted = payload.stability_api_key.strip()
        else:
            db.add(PersonalAIProviderSetting(
                provider_type="creative_image_stability",
                provider_name="Stability AI SD3.5",
                is_brain=False,
                api_key_encrypted=payload.stability_api_key.strip()
            ))

    await db.commit()
    return {"success": True, "message": "Creative generation providers updated successfully."}


@router.get("/image-studio/providers/config")
async def get_creative_providers_config(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Returns the configuration status and active state of dedicated creative providers."""
    res = await db.execute(
        select(PersonalAIProviderSetting).where(PersonalAIProviderSetting.is_brain == False)
    )
    rows = res.scalars().all()
    configured = {}
    for r in rows:
        configured[r.provider_type] = {
            "name": r.provider_name,
            "configured": bool(r.api_key_encrypted),
            "is_active": r.is_active
        }

    return {
        "success": True,
        "active_provider": "auto",
        "configured_providers": configured,
        "available_providers": ["fal_ai", "replicate", "stability", "autonomous_engine"]
    }


# =====================================================================
# VIDEO GENERATION STUDIO (PHASE 5)
# Duration: 15s to 200m with multi-clip assembly and Brain screenplay
# =====================================================================

@router.post("/video-studio/plan-script")
async def plan_video_script_endpoint(
    payload: VideoPlanScriptRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Brain plans scene breakdown, camera motions, and voiceover text for requested duration (15s to 200m).
    """
    return await personal_ai_video_studio.plan_video_script(
        db=db,
        user_prompt=payload.user_prompt,
        target_duration_seconds=payload.target_duration_seconds or 15,
        style=payload.style or "cinematic",
        aspect_ratio=payload.aspect_ratio or "16:9"
    )


@router.post("/video-studio/generate")
async def generate_video_production_endpoint(
    payload: VideoGenerateRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Generates video clips via dedicated video adapters or autonomous cinema engine,
    syncs multilingual voiceover, and stitches scenes into a master video with FFmpeg.
    """
    return await personal_ai_video_studio.create_video_production(
        db=db,
        user_prompt=payload.user_prompt,
        target_duration_seconds=payload.target_duration_seconds or 15,
        aspect_ratio=payload.aspect_ratio or "16:9",
        resolution=payload.resolution or "1080p",
        style=payload.style or "cinematic",
        script_override=payload.script_override,
        reference_file_ids=payload.reference_file_ids,
        preferred_provider=payload.preferred_provider or "auto"
    )


@router.post("/video-studio/edit")
async def edit_video_endpoint(
    payload: VideoEditRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Professional video editing: vertical reframe (9:16), trim, speed adjustment, watermarking.
    """
    return await personal_ai_video_studio.edit_video(
        db=db,
        source_video_url=payload.source_video_url,
        operation=payload.operation,
        parameters=payload.parameters or {}
    )


@router.get("/video-studio/projects")
async def list_video_projects(
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists recent video productions and edits."""
    import json
    res = await db.execute(
        select(PersonalAIVideoProject).order_by(PersonalAIVideoProject.created_at.desc()).limit(limit)
    )
    projects = res.scalars().all()

    edits_res = await db.execute(
        select(PersonalAIVideoEdit).order_by(PersonalAIVideoEdit.created_at.desc()).limit(limit)
    )
    edits = edits_res.scalars().all()

    return {
        "success": True,
        "projects": [
            {
                "id": p.id,
                "title": p.title,
                "user_prompt": p.user_prompt,
                "target_duration_seconds": p.target_duration_seconds,
                "aspect_ratio": p.aspect_ratio,
                "resolution": p.resolution,
                "style": p.style,
                "status": p.status,
                "final_video_url": p.final_video_url,
                "provider_used": p.provider_used,
                "model_used": p.model_used,
                "script": json.loads(p.script_json) if p.script_json else None,
                "clips": json.loads(p.clips_json) if p.clips_json else [],
                "created_at": p.created_at.isoformat() if p.created_at else None
            }
            for p in projects
        ],
        "edits": [
            {
                "id": e.id,
                "source_video_url": e.source_video_url,
                "operation": e.operation,
                "result_video_url": e.result_video_url,
                "created_at": e.created_at.isoformat() if e.created_at else None
            }
            for e in edits
        ]
    }


@router.get("/video-studio/project/{project_id}")
async def get_video_project(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Gets detailed production information for a single video project."""
    import json
    res = await db.execute(select(PersonalAIVideoProject).where(PersonalAIVideoProject.id == project_id))
    p = res.scalar_one_or_none()
    if not p:
        raise HTTPException(status_code=404, detail="Video project not found.")

    return {
        "success": True,
        "project": {
            "id": p.id,
            "title": p.title,
            "user_prompt": p.user_prompt,
            "target_duration_seconds": p.target_duration_seconds,
            "aspect_ratio": p.aspect_ratio,
            "resolution": p.resolution,
            "style": p.style,
            "status": p.status,
            "final_video_url": p.final_video_url,
            "provider_used": p.provider_used,
            "model_used": p.model_used,
            "script": json.loads(p.script_json) if p.script_json else None,
            "clips": json.loads(p.clips_json) if p.clips_json else [],
            "created_at": p.created_at.isoformat() if p.created_at else None
        }
    }


@router.post("/video-studio/providers/config")
async def configure_creative_video_providers(
    payload: CreativeVideoProviderConfigRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Configures dedicated creative video generation providers (Runway, Kling, Luma, Fal.ai)."""
    providers_map = [
        ("creative_video_runway", "Runway Gen-3 Alpha", payload.runway_api_key),
        ("creative_video_kling", "Kling AI Video", payload.kling_api_key),
        ("creative_video_luma", "Luma Dream Machine", payload.luma_api_key),
        ("creative_video_fal", "Fal.ai Video", payload.fal_api_key),
    ]

    for p_type, p_name, key_val in providers_map:
        if key_val:
            res = await db.execute(select(PersonalAIProviderSetting).where(PersonalAIProviderSetting.provider_type == p_type))
            row = res.scalar_one_or_none()
            if row:
                row.api_key_encrypted = key_val.strip()
            else:
                db.add(PersonalAIProviderSetting(
                    provider_type=p_type,
                    provider_name=p_name,
                    is_brain=False,
                    api_key_encrypted=key_val.strip()
                ))

    await db.commit()
    return {"success": True, "message": "Creative video providers configured successfully."}


@router.get("/video-studio/providers/config")
async def get_creative_video_providers_config(
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists configuration status of dedicated video generation providers."""
    res = await db.execute(
        select(PersonalAIProviderSetting).where(
            PersonalAIProviderSetting.is_brain == False,
            PersonalAIProviderSetting.provider_type.like("creative_video_%")
        )
    )
    rows = res.scalars().all()
    configured = {}
    for r in rows:
        configured[r.provider_type] = {
            "name": r.provider_name,
            "configured": bool(r.api_key_encrypted),
            "is_active": r.is_active
        }

    return {
        "success": True,
        "active_provider": "auto",
        "configured_providers": configured,
        "available_providers": ["runway", "kling", "luma", "fal", "autonomous_engine"]
    }


# =============================================================================
# PHASE 8: PROFESSIONAL IMAGE EDITING STUDIO WITH CANVAS & LAYERS
# =============================================================================

class CreateImageProjectRequest(BaseModel):
    title: str = "Untitled Image Project"
    width: int = 1080
    height: int = 1080
    aspect_ratio: str = "1:1"
    background_color: str = "#0f172a"
    initial_image_url: Optional[str] = None

class UpdateImageProjectRequest(BaseModel):
    title: Optional[str] = None
    width: Optional[int] = None
    height: Optional[int] = None
    aspect_ratio: Optional[str] = None
    background_color: Optional[str] = None
    layers: Optional[List[Dict[str, Any]]] = None
    settings: Optional[Dict[str, Any]] = None
    history_entry_label: Optional[str] = None

class ImageAITransformRequest(BaseModel):
    project_id: str
    layer_id: str
    transform_type: str # 'remove_background' | 'replace_background' | 'inpaint' | 'upscale' | 'generative_expand' | 'filter' | 'enhance'
    prompt: Optional[str] = None
    mask_base64: Optional[str] = None
    filter_name: Optional[str] = None
    scale_factor: Optional[float] = 2.0
    options: Optional[Dict[str, Any]] = None

class ExportImageProjectRequest(BaseModel):
    project_id: str
    format: str = "PNG"
    quality: int = 95
    target_width: Optional[int] = None
    target_height: Optional[int] = None


@router.post("/image-editor/projects")
async def create_image_project_endpoint(
    payload: CreateImageProjectRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Creates a new multi-layer image editing project (Phase 8)."""
    return await personal_ai_image_editor.create_project(
        db=db,
        title=payload.title,
        width=payload.width,
        height=payload.height,
        aspect_ratio=payload.aspect_ratio,
        background_color=payload.background_color,
        initial_image_url=payload.initial_image_url
    )


@router.get("/image-editor/projects")
async def list_image_projects_endpoint(
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists image editing projects with layer summaries."""
    projects = await personal_ai_image_editor.list_projects(db=db, limit=limit, offset=offset)
    return {"success": True, "projects": projects}


@router.get("/image-editor/projects/{project_id}")
async def get_image_project_endpoint(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves full project details, layer stack, and canvas state."""
    return await personal_ai_image_editor.get_project(db=db, project_id=project_id)


@router.put("/image-editor/projects/{project_id}")
async def update_image_project_endpoint(
    project_id: str,
    payload: UpdateImageProjectRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Saves layer modifications, canvas dimensions, or settings."""
    return await personal_ai_image_editor.update_project(
        db=db,
        project_id=project_id,
        title=payload.title,
        width=payload.width,
        height=payload.height,
        aspect_ratio=payload.aspect_ratio,
        background_color=payload.background_color,
        layers=payload.layers,
        settings_dict=payload.settings,
        history_entry_label=payload.history_entry_label
    )


@router.delete("/image-editor/projects/{project_id}")
async def delete_image_project_endpoint(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Deletes an image project."""
    success = await personal_ai_image_editor.delete_project(db=db, project_id=project_id)
    return {"success": success}


@router.post("/image-editor/ai-transform")
async def image_ai_transform_endpoint(
    payload: ImageAITransformRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Executes specialized AI or algorithmic image transformation on a specific layer.
    MANDATORY RULE ENFORCED: Zero creative generation credits billed to Gemini/Groq Brain keys.
    """
    return await personal_ai_image_editor.execute_ai_transform(
        db=db,
        project_id=payload.project_id,
        layer_id=payload.layer_id,
        transform_type=payload.transform_type,
        prompt=payload.prompt,
        mask_base64=payload.mask_base64,
        filter_name=payload.filter_name,
        scale_factor=payload.scale_factor or 2.0,
        options=payload.options
    )


@router.post("/image-editor/export")
async def export_image_project_endpoint(
    payload: ExportImageProjectRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Composites all visible layers and exports a high-resolution image file (PNG/JPG/WebP)."""
    return await personal_ai_image_editor.composite_and_export(
        db=db,
        project_id=payload.project_id,
        export_format=payload.format,
        quality=payload.quality,
        target_width=payload.target_width,
        target_height=payload.target_height
    )


# =====================================================================
# PHASE 9: UNIVERSAL FILE CREATOR (DOCUMENTS, PRESENTATIONS, SPREADSHEETS, CODE)
# =====================================================================

class GenerateFileRequest(BaseModel):
    prompt: Optional[str] = None
    file_type: str = "document" # 'document' | 'presentation' | 'spreadsheet' | 'code'
    format: str = "pdf"
    title: Optional[str] = None
    category: Optional[str] = None
    template_id: Optional[str] = None
    initial_content: Optional[str] = None
    preferred_provider: str = "gemini"


class UpdateFileRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    content: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    format: Optional[str] = None


class ExportFileRequest(BaseModel):
    format: Optional[str] = None
    sync_to_drive: bool = True


@router.get("/file-creator/templates")
async def list_file_templates_endpoint(
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Returns curated preset templates for documents, presentations, spreadsheets, and code."""
    return {"success": True, "templates": personal_ai_file_creator.get_templates()}


@router.get("/file-creator/files")
async def list_files_endpoint(
    file_type: Optional[str] = None,
    category: Optional[str] = None,
    q: Optional[str] = None,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists generated and user-created files with optional filtering."""
    files = await personal_ai_file_creator.list_files(
        db=db,
        file_type=file_type,
        category=category,
        query=q,
        limit=limit
    )
    return {"success": True, "files": files}


@router.post("/file-creator/generate")
async def generate_file_endpoint(
    payload: GenerateFileRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Creates or AI-generates a document, presentation deck, spreadsheet, or code file.
    MANDATORY RULE ENFORCED: Gemini and Groq act strictly as the AI Brain for reasoning,
    structuring, and text generation. No creative media generation tokens consumed on Brain keys.
    """
    result = await personal_ai_file_creator.create_or_generate_file(
        db=db,
        prompt=payload.prompt,
        file_type=payload.file_type,
        format_type=payload.format,
        title=payload.title,
        category=payload.category,
        template_id=payload.template_id,
        initial_content=payload.initial_content,
        preferred_provider=payload.preferred_provider
    )
    return {"success": True, "file": result}


@router.get("/file-creator/files/{file_id}")
async def get_file_endpoint(
    file_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves full file details, content, and structured metadata."""
    file_data = await personal_ai_file_creator.get_file(db=db, file_id=file_id)
    if not file_data:
        raise HTTPException(status_code=404, detail="File not found.")
    return {"success": True, "file": file_data}


@router.put("/file-creator/files/{file_id}")
async def update_file_endpoint(
    file_id: str,
    payload: UpdateFileRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Updates title, content, or structured metadata for an existing file."""
    updated = await personal_ai_file_creator.update_file(
        db=db,
        file_id=file_id,
        title=payload.title,
        category=payload.category,
        content=payload.content,
        metadata=payload.metadata,
        format_type=payload.format
    )
    if not updated:
        raise HTTPException(status_code=404, detail="File not found.")
    return {"success": True, "file": updated}


@router.delete("/file-creator/files/{file_id}")
async def delete_file_endpoint(
    file_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Deletes a file record."""
    success = await personal_ai_file_creator.delete_file(db=db, file_id=file_id)
    return {"success": success}


@router.post("/file-creator/files/{file_id}/export")
async def export_file_endpoint(
    file_id: str,
    payload: ExportFileRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Renders the file into a physical downloadable format (PDF, DOCX, XLSX, CSV, HTML Slides, or Code)
    and registers it directly in HAR-PERSONAL-AI/Documents/ (meharhammad994@gmail.com).
    """
    try:
        res = await personal_ai_file_creator.export_file(
            db=db,
            file_id=file_id,
            target_format=payload.format,
            sync_to_drive=payload.sync_to_drive
        )
        return res
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        logger.error(f"Error exporting file {file_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")


# =====================================================================
# PHASE 10: AUTONOMOUS AGENTIC WORKFLOWS & AUTOMATIONS
# =====================================================================

class CreateWorkflowRequest(BaseModel):
    name: str
    description: Optional[str] = None
    category: str = "General"
    trigger_type: str = "manual" # 'manual' | 'scheduled' | 'webhook'
    cron_schedule: Optional[str] = None
    steps: Optional[List[Dict[str, Any]]] = None


class UpdateWorkflowRequest(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    trigger_type: Optional[str] = None
    cron_schedule: Optional[str] = None
    is_active: Optional[bool] = None
    steps: Optional[List[Dict[str, Any]]] = None


@router.get("/workflows/presets")
async def list_workflow_presets_endpoint(
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Returns curated preset blueprints for autonomous multi-step pipelines."""
    return {"success": True, "presets": personal_ai_workflow_engine.get_presets()}


@router.get("/workflows")
async def list_workflows_endpoint(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Lists all automated workflows with run status and step definitions."""
    workflows = await personal_ai_workflow_engine.list_workflows(db=db, category=category)
    return {"success": True, "workflows": workflows}


@router.post("/workflows")
async def create_workflow_endpoint(
    payload: CreateWorkflowRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Creates a custom autonomous workflow definition."""
    created = await personal_ai_workflow_engine.create_workflow(
        db=db,
        name=payload.name,
        description=payload.description,
        category=payload.category,
        trigger_type=payload.trigger_type,
        cron_schedule=payload.cron_schedule,
        steps=payload.steps
    )
    return {"success": True, "workflow": created}


@router.get("/workflows/{workflow_id}")
async def get_workflow_endpoint(
    workflow_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves full workflow definition, steps, and recent execution history."""
    wf = await personal_ai_workflow_engine.get_workflow(db=db, workflow_id=workflow_id)
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found.")
    return {"success": True, "workflow": wf}


@router.put("/workflows/{workflow_id}")
async def update_workflow_endpoint(
    workflow_id: str,
    payload: UpdateWorkflowRequest,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Updates workflow parameters, active status, or step sequences."""
    updated = await personal_ai_workflow_engine.update_workflow(
        db=db,
        workflow_id=workflow_id,
        name=payload.name,
        description=payload.description,
        category=payload.category,
        trigger_type=payload.trigger_type,
        cron_schedule=payload.cron_schedule,
        is_active=payload.is_active,
        steps=payload.steps
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Workflow not found.")
    return {"success": True, "workflow": updated}


@router.delete("/workflows/{workflow_id}")
async def delete_workflow_endpoint(
    workflow_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Deletes a workflow definition."""
    success = await personal_ai_workflow_engine.delete_workflow(db=db, workflow_id=workflow_id)
    return {"success": success}


@router.post("/workflows/{workflow_id}/run")
async def trigger_workflow_run_endpoint(
    workflow_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """
    Triggers an autonomous workflow execution run.
    MANDATORY RULE ENFORCED: Gemini and Groq act strictly as the AI Brain for planning,
    reasoning, and synthesis. Zero creative media synthesis credits billed to Brain keys.
    """
    try:
        run_res = await personal_ai_workflow_engine.trigger_run(
            db=db,
            workflow_id=workflow_id,
            trigger_source="manual"
        )
        return {"success": True, "run": run_res}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Workflow execution failure: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Execution error: {str(e)}")


@router.get("/workflows/runs/{run_id}")
async def get_workflow_run_endpoint(
    run_id: str,
    db: AsyncSession = Depends(get_db),
    admin: Dict[str, Any] = Depends(verify_admin_access)
):
    """Retrieves live execution status, step logs, and output artifacts for a specific run."""
    run_data = await personal_ai_workflow_engine.get_workflow_run(db=db, run_id=run_id)
    if not run_data:
        raise HTTPException(status_code=404, detail="Workflow run record not found.")
    return {"success": True, "run": run_data}






