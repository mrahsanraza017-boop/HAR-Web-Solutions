from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime

class EvidenceItem(BaseModel):
    id: Optional[int] = None
    evidence_type: str
    query_used: Optional[str] = None
    source_url: Optional[str] = None
    finding: str
    verification_result: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class OpportunityDossier(BaseModel):
    why_needs_website: str
    problems_faced_without_website: List[str]
    website_archetype: str
    recommended_features: List[str]
    projected_business_benefits: List[str]
    why_worth_contacting: str
    suggested_pitch_angle: str

class BusinessBase(BaseModel):
    name: str
    category_id: str
    category_name: str
    address: Optional[str] = None
    city: str
    country_code: str
    country_name: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    phone_e164: Optional[str] = None
    phone_valid: bool = False
    phone_line_type: str = "UNKNOWN"
    phone_carrier: Optional[str] = None
    phone_source_url: Optional[str] = None
    email: Optional[str] = None
    email_source_url: Optional[str] = None
    google_maps_url: Optional[str] = None
    website_url: Optional[str] = None
    facebook_url: Optional[str] = None
    instagram_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    rating: float = 0.0
    review_count: int = 0
    operating_status: str = "OPERATIONAL"
    business_hours: Optional[str] = None
    website_status: str = "UNCERTAIN"
    verification_strictness: str = "strict"
    is_verified: bool = False
    lead_score: int = 0
    qualification_tier: str = "LOW_PRIORITY"
    is_qualified: bool = False
    whatsapp_status: str = "UNVERIFIED"
    whatsapp_verified_at: Optional[datetime] = None
    whatsapp_last_contacted_at: Optional[datetime] = None
    whatsapp_message_history: Optional[str] = None
    whatsapp_error: Optional[str] = None

class BusinessCreate(BusinessBase):
    place_id: Optional[str] = None
    score_breakdown: Optional[Dict[str, int]] = None
    opportunity_summary: Optional[str] = None
    opportunity_dossier: Optional[Dict[str, Any]] = None

class BusinessResponse(BusinessBase):
    id: int
    place_id: Optional[str] = None
    score_breakdown: Optional[str] = None
    opportunity_summary: Optional[str] = None
    opportunity_dossier: Optional[str] = None
    verification_timestamp: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    evidence: List[EvidenceItem] = []

    model_config = ConfigDict(from_attributes=True)

class ResearchJobConfig(BaseModel):
    mode: str = "UNLIMITED"  # UNLIMITED or TARGETED
    target_countries: List[str] = ["US", "UK", "AU", "DE", "UAE"]
    target_categories: List[str] = ["roofing", "plumbing", "dental", "solar", "construction", "cleaning", "hvac", "real_estate", "landscaping", "auto_repair", "beauty_clinic", "interior_design"]
    target_cities: Optional[Dict[str, List[str]]] = None  # Country -> cities mapping or empty for default
    total_target: int = 0  # 0 = unlimited
    min_score: int = 40
    min_rating: float = 0.0
    min_reviews: int = 0
    strictness: str = "strict"
    include_social_only: bool = True

class ResearchJobStatus(BaseModel):
    id: Optional[int] = None
    status: str
    mode: str
    target_countries: List[str]
    target_categories: List[str]
    discovered_count: int
    verified_no_website_count: int
    social_only_count: int
    website_found_count: int
    uncertain_count: int
    duplicates_skipped_count: int
    current_country: Optional[str] = None
    current_city: Optional[str] = None
    current_category: Optional[str] = None
    current_activity: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    error_message: Optional[str] = None

class DashboardStats(BaseModel):
    total_discovered: int
    verified_no_website: int
    social_only: int
    with_website: int
    uncertain: int
    high_priority_count: int
    good_prospect_count: int
    moderate_count: int
    low_priority_count: int
    duplicates_skipped: int
    countries_breakdown: Dict[str, Dict[str, Any]]
    niches_breakdown: Dict[str, Dict[str, Any]]
    qualification_rate: float
    is_agent_running: bool
    current_agent_status: str

class SettingsUpdate(BaseModel):
    google_maps_api_key: Optional[str] = None
    gemini_api_key: Optional[str] = None
    google_client_id: Optional[str] = None
    min_score: Optional[int] = None
    include_social_only: Optional[bool] = None
    verification_strictness: Optional[str] = None
    default_delay_seconds: Optional[float] = None
    whatsapp_auto_outreach: Optional[bool] = None
    whatsapp_provider: Optional[str] = None
    whatsapp_phone_number_id: Optional[str] = None
    whatsapp_access_token: Optional[str] = None
    whatsapp_verify_token: Optional[str] = None
    whatsapp_twilio_sid: Optional[str] = None
    whatsapp_twilio_token: Optional[str] = None
    whatsapp_twilio_from: Optional[str] = None
    whatsapp_gateway_url: Optional[str] = None
    whatsapp_gateway_key: Optional[str] = None
    whatsapp_delay_seconds: Optional[float] = None
    whatsapp_custom_template: Optional[str] = None
    groq_api_key: Optional[str] = None
    groq_model: Optional[str] = None
    whatsapp_chatbot_enabled: Optional[bool] = None
    whatsapp_chatbot_persona: Optional[str] = None
    whatsapp_ai_agent_api_key: Optional[str] = None
    owner_availability: Optional[str] = None
    business_name: Optional[str] = None
    business_owner: Optional[str] = None
    owner_titles: Optional[str] = None
    google_meet_default_link: Optional[str] = None
    auth_secret_key: Optional[str] = None
    smtp_host: Optional[str] = None
    smtp_port: Optional[int] = None
    smtp_user: Optional[str] = None
    smtp_password: Optional[str] = None
    smtp_from: Optional[str] = None
    smtp_tls: Optional[bool] = None
    supabase_url: Optional[str] = None
    supabase_publishable_key: Optional[str] = None
    supabase_secret_key: Optional[str] = None
    database_url: Optional[str] = None

class WhatsAppSendRequest(BaseModel):
    message: Optional[str] = None

class WhatsAppCampaignRequest(BaseModel):
    delay_seconds: float = 8.0
    limit: int = 50
    custom_template: Optional[str] = None
    skip_already_sent: bool = True

class GroqChatRequest(BaseModel):
    business_id: Optional[int] = None
    message: Optional[str] = None
    incoming_message: Optional[str] = None
    conversation_history: Optional[List[Dict[str, Any]]] = None
    send_via_whatsapp: bool = False

class GroqPitchRequest(BaseModel):
    business_id: Optional[int] = None
    pitch_style: str = "consultative"

# -------------------------------------------------------------
# HAR Web Solutions: Portfolio Schemas
# -------------------------------------------------------------

class ServicePackageBase(BaseModel):
    service_id: str
    service_name: str
    hosting_category: Optional[str] = None
    plan_name: str
    tagline: Optional[str] = None
    price: float
    billing_type: str = "one_time"
    features: List[str]
    delivery_days: int = 5
    is_popular: bool = False
    badge: Optional[str] = None
    is_active: bool = True

class ServicePackageCreate(ServicePackageBase):
    pass

class ServicePackageOut(ServicePackageBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class PortfolioProjectBase(BaseModel):
    title: str
    service_id: str
    category_name: str
    client_name: Optional[str] = None
    description: str
    image_url: Optional[str] = None
    demo_url: Optional[str] = None
    video_url: Optional[str] = None
    tech_stack: List[str]
    metrics: Optional[str] = None
    is_featured: bool = True

class PortfolioProjectCreate(PortfolioProjectBase):
    pass

class PortfolioProjectOut(PortfolioProjectBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class ClientReviewBase(BaseModel):
    client_name: str
    client_title: Optional[str] = None
    client_avatar: Optional[str] = None
    service_rendered: str
    rating: int = 5
    review_text: str
    verified_buyer: bool = True
    project_url: Optional[str] = None

class ClientReviewCreate(ClientReviewBase):
    pass

class ClientReviewOut(ClientReviewBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class SocialLinkCreate(BaseModel):
    url: str
    platform_name: Optional[str] = None
    is_active: bool = True
    display_order: int = 0

class SocialLinkOut(BaseModel):
    id: int
    platform_name: str
    platform_key: str
    url: str
    icon_name: str
    is_active: bool
    display_order: int

    model_config = ConfigDict(from_attributes=True)

class CustomerAccountCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    company_name: Optional[str] = None
    referred_from_lead_id: Optional[int] = None
    status: str = "ACTIVE"
    notes: Optional[str] = None

class CustomerAccountOut(CustomerAccountCreate):
    id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class MeetingBookingCreate(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: Optional[str] = None
    service_interest: Optional[str] = None
    meeting_date: str
    meeting_time: str
    notes: Optional[str] = None

class MeetingBookingOut(MeetingBookingCreate):
    id: int
    google_meet_url: Optional[str] = None
    status: str = "CONFIRMED"
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class ClientProjectCreate(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: Optional[str] = None
    company_name: Optional[str] = None
    project_title: Optional[str] = None
    services_selected: List[str] = []
    requirements: str
    logo_url: Optional[str] = None
    attachment_files: Optional[List[Dict[str, Any]]] = None
    external_links: Optional[str] = None
    timeline: Optional[str] = "Standard (1-2 Weeks)"
    budget: Optional[str] = None

class ClientProjectOut(BaseModel):
    id: int
    customer_name: str
    customer_email: str
    customer_phone: Optional[str] = None
    company_name: Optional[str] = None
    project_title: str
    title: Optional[str] = None
    services_selected: List[str] = []
    requirements: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    attachment_files: Optional[List[Dict[str, Any]]] = None
    external_links: Optional[str] = None
    timeline: Optional[str] = None
    budget: Optional[str] = None
    status: str = "Under Review"
    lead_architect: str = "Hafiz Ahmad Raza"
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class BundleCalculationRequest(BaseModel):
    service_ids: List[str]
    hosting_selection: Optional[str] = "hostinger"  # hostinger or third_party

class BundleCalculationResponse(BaseModel):
    service_count: int
    discount_percentage: float
    total_original_price: float
    total_discounted_price: float
    savings_amount: float
    selected_services: List[Dict[str, Any]]

class PageContentOut(BaseModel):
    id: int
    page_key: str
    title: Optional[str] = None
    subtitle: Optional[str] = None
    content: Dict[str, Any]
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class PageContentUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    content: Dict[str, Any]

class ChatMessageOut(BaseModel):
    id: int
    session_id: str
    role: str
    content: str
    is_voice: bool = False
    audio_url: Optional[str] = None
    transcript: Optional[str] = None
    model_used: Optional[str] = None
    detected_language: Optional[str] = "en"
    suggest_meeting: bool = False
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class ChatSessionOut(BaseModel):
    id: int
    session_id: str
    visitor_name: Optional[str] = "Visitor"
    referral_code: Optional[str] = None
    language: Optional[str] = "en"
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    messages: Optional[List[ChatMessageOut]] = None

    model_config = ConfigDict(from_attributes=True)

class ChatAttachment(BaseModel):
    filename: Optional[str] = None
    file_name: Optional[str] = None
    file_type: str = "file"  # "image" | "file"
    mime_type: Optional[str] = None
    data_base64: str
    size_bytes: Optional[int] = None
    file_size: Optional[int] = None

    def get_filename(self) -> str:
        return self.filename or self.file_name or "uploaded_file"

class PortfolioChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    customer_id: Optional[int] = None
    referral_code: Optional[str] = None  # e.g., wa_151
    conversation_history: Optional[List[Dict[str, Any]]] = None
    attachments: Optional[List[ChatAttachment]] = None
    is_call: Optional[bool] = False

class PortfolioChatResponse(BaseModel):
    success: bool
    reply: str
    session_id: Optional[str] = None
    referral_detected: bool = False
    referred_business_name: Optional[str] = None
    suggest_meeting: bool = False
    google_meet_url: Optional[str] = None
    detected_language: Optional[str] = "en"
    attachment_analysis: Optional[List[Dict[str, Any]]] = None

class PortfolioVoiceChatResponse(BaseModel):
    success: bool
    transcript: str
    reply: str
    session_id: Optional[str] = None
    audio_base64: Optional[str] = None
    referral_detected: bool = False
    referred_business_name: Optional[str] = None
    suggest_meeting: bool = False
    google_meet_url: Optional[str] = None
    detected_language: Optional[str] = "en"

class PortfolioVoiceChatRequest(BaseModel):
    audio_base64: str
    session_id: Optional[str] = None
    format: Optional[str] = "webm"
    referral_code: Optional[str] = None
    conversation_history: Optional[List[Dict[str, str]]] = None

class PortfolioSpeechSynthesisRequest(BaseModel):
    text: str
    lang: Optional[str] = "auto"

class PortfolioSpeechSynthesisResponse(BaseModel):
    success: bool
    audio_base64: Optional[str] = None
    detected_language: Optional[str] = "en"
    error: Optional[str] = None

class OwnerAgentChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Dict[str, str]]] = None

class OwnerAgentChatResponse(BaseModel):
    success: bool
    reply: str
    actions_suggested: Optional[List[str]] = None

# ----------------- CUSTOM EMAIL VERIFICATION & AUTH SCHEMAS -----------------

class ClientRegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    company_name: Optional[str] = None

class ClientLoginRequest(BaseModel):
    email: str
    password: str

class ClientUpdateProfileRequest(BaseModel):
    name: str
    email: str
    company_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class ClientSetPasswordRequest(BaseModel):
    new_password: str
    company_name: Optional[str] = None
    phone: Optional[str] = None

class AdminRegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class AdminLoginRequest(BaseModel):
    email: str
    password: str
    device_id: Optional[str] = None
    device_name: Optional[str] = None

class AdminVerifyDeviceRequest(BaseModel):
    email: str
    code: str
    device_id: str
    device_name: Optional[str] = None

class VerifyCodeRequest(BaseModel):
    email: str
    code: str

class ResendCodeRequest(BaseModel):
    email: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    email: str
    code: str
    new_password: str

class AuthUserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str = "client"
    company_name: Optional[str] = None
    phone: Optional[str] = None
    is_verified: bool = True

class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None
    access_token: Optional[str] = None
    email: Optional[str] = None
    name: Optional[str] = None
    picture: Optional[str] = None



