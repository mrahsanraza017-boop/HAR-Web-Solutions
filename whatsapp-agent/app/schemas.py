from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- System & Health ---

class HealthResponse(BaseModel):
    status: str = "healthy"
    service: str
    version: str
    port: int
    environment: str
    database_connected: bool
    default_provider: str
    timestamp: datetime

class StatsOverviewResponse(BaseModel):
    total_leads: int
    total_contacts: int
    mobile_contacts: int
    pending_approvals: int
    approved_ready: int
    opened_in_whatsapp: int
    sent_manually: int
    customer_replies: int
    active_conversations: int
    interested_prospects: int
    upcoming_followups: int
    overdue_followups: int

# --- Lead Synchronization ---

class LeadSyncFilter(BaseModel):
    country_code: Optional[str] = None
    city: Optional[str] = None
    category_id: Optional[str] = None
    min_score: Optional[int] = Field(default=40, ge=0, le=100)
    no_website_only: bool = True
    limit: int = Field(default=50, ge=1, le=500)

class LeadSyncResponse(BaseModel):
    success: bool
    imported_count: int
    duplicates_skipped: int
    errors_count: int
    details: List[str]
    synced_at: datetime

# --- Leads & Contacts ---

class ContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_id: int
    raw_phone: str
    phone_e164: str
    country_iso: str
    is_valid_format: bool
    line_type: str
    carrier: Optional[str] = None
    is_whatsapp_capable: bool
    consent_status: str
    created_at: datetime

class LeadDetailResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    source_prospect_id: int
    business_name: str
    category_id: str
    category_name: str
    city: str
    country_code: str
    country_name: str
    website_url: Optional[str] = None
    website_status: str
    lead_score: int
    qualification_tier: str
    opportunity_summary: Optional[str] = None
    opportunity_dossier: Optional[str] = None
    pagespeed_score: Optional[int] = None
    load_time_seconds: Optional[float] = None
    audit_summary: Optional[str] = None
    preview_token: Optional[str] = None
    sync_status: str
    synced_at: datetime
    contact: Optional[ContactResponse] = None

# --- Outreach Queue & Studio ---

class QueueItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_id: int
    contact_id: int
    business_name: str
    city: str
    country_code: str
    category_name: str
    phone_e164: str
    status: str
    priority: int
    pitch_style: str
    generated_pitch: str
    edited_pitch: Optional[str] = None
    effective_pitch: str
    wa_link: Optional[str] = None
    preview_url: Optional[str] = None
    pagespeed_score: Optional[int] = None
    load_time_seconds: Optional[float] = None
    audit_summary: Optional[str] = None
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    opened_at: Optional[datetime] = None
    sent_manually_at: Optional[datetime] = None
    created_at: datetime

class QueueStatusUpdate(BaseModel):
    status: str
    edited_pitch: Optional[str] = None
    notes: Optional[str] = None

class GeneratePitchRequest(BaseModel):
    lead_id: int
    pitch_style: str = "consultative"  # consultative, professional, friendly, concise
    custom_instructions: Optional[str] = None

class GeneratePitchResponse(BaseModel):
    success: bool
    lead_id: int
    pitch_style: str
    generated_pitch: str
    wa_link: str
    tokens_used: int = 0

# --- Conversation Intelligence ---

class InboundMessagePayload(BaseModel):
    lead_id: int
    message_text: str
    received_at: Optional[datetime] = None

class ConversationMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    direction: str
    message_type: str
    content: str
    provider_used: str
    status: str
    created_at: datetime

class ConversationThreadResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_id: int
    contact_id: int
    business_name: str
    phone_e164: str
    status: str
    last_customer_intent: Optional[str] = None
    intent_confidence: float
    notes: Optional[str] = None
    last_message_at: Optional[datetime] = None
    total_messages: int
    messages: List[ConversationMessageOut] = []

class AIReplySuggestion(BaseModel):
    detected_intent: str
    confidence: float
    is_objection: bool
    suggested_reply: str
    recommended_sales_action: str
    requires_human_handoff: bool

# --- Follow-up Management ---

class FollowUpCreate(BaseModel):
    lead_id: int
    scheduled_at: datetime
    follow_up_type: str = "COURTESY_CHECK"
    suggested_message: Optional[str] = None
    notes: Optional[str] = None

class FollowUpResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_id: int
    business_name: str
    phone_e164: str
    scheduled_at: datetime
    follow_up_type: str
    suggested_message: Optional[str] = None
    status: str
    is_overdue: bool
    notes: Optional[str] = None
    created_at: datetime

# --- Agent Settings & Provider Configuration ---

class AgentSettingsOut(BaseModel):
    service_name: str
    version: str
    port: int
    default_provider: str
    auto_import_leads: bool
    auto_generate_pitch: bool
    require_manual_approval: bool
    auto_send_messages: bool
    max_daily_outreach: int
    queue_processing_delay_seconds: float
    enable_followup_reminders: bool
    ai_model: str
    ai_configured: bool
    meta_cloud_api_enabled: bool
    meta_phone_number_id_configured: bool
    meta_verify_token: Optional[str] = None
    meta_webhook_path: str = "/webhooks/whatsapp"

class AgentSettingsUpdate(BaseModel):
    default_provider: Optional[str] = None
    auto_import_leads: Optional[bool] = None
    auto_generate_pitch: Optional[bool] = None
    require_manual_approval: Optional[bool] = None
    auto_send_messages: Optional[bool] = None
    max_daily_outreach: Optional[int] = None
    queue_processing_delay_seconds: Optional[float] = None
    enable_followup_reminders: Optional[bool] = None
    ai_api_key: Optional[str] = None
    ai_model: Optional[str] = None
    meta_cloud_api_enabled: Optional[bool] = None
    meta_phone_number_id: Optional[str] = None
    meta_access_token: Optional[str] = None
    meta_waba_id: Optional[str] = None
    meta_verify_token: Optional[str] = None
