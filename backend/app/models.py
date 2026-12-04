from sqlalchemy import Column, Integer, BigInteger, String, Float, Boolean, Text, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class Business(Base):
    __tablename__ = "businesses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    place_id = Column(String(255), unique=True, index=True, nullable=True)
    name = Column(String(255), nullable=False, index=True)
    normalized_name = Column(String(255), nullable=False, index=True)
    category_id = Column(String(100), nullable=False, index=True)
    category_name = Column(String(150), nullable=False)
    
    # Address & Location
    address = Column(String(500), nullable=True)
    city = Column(String(150), nullable=False, index=True)
    country_code = Column(String(10), nullable=False, index=True)
    country_name = Column(String(100), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    
    # Public Contact Details
    phone = Column(String(100), nullable=True, index=True)
    phone_e164 = Column(String(50), nullable=True, index=True)
    phone_valid = Column(Boolean, default=False)
    phone_line_type = Column(String(50), default="UNKNOWN")  # MOBILE, FIXED_LINE, VOIP, UNKNOWN
    phone_carrier = Column(String(100), nullable=True)
    phone_source_url = Column(String(500), nullable=True)
    email = Column(String(255), nullable=True, index=True)
    email_source_url = Column(String(500), nullable=True)

    # WhatsApp Automation & Outreach
    # Values: UNVERIFIED, INVALID_PHONE, LANDLINE_FIXED, WHATSAPP_VERIFIED, MESSAGE_QUEUED, MESSAGE_SENT, MESSAGE_FAILED, OPT_OUT
    whatsapp_status = Column(String(50), default="UNVERIFIED", index=True)
    whatsapp_verified_at = Column(DateTime(timezone=True), nullable=True)
    whatsapp_last_contacted_at = Column(DateTime(timezone=True), nullable=True)
    whatsapp_message_history = Column(Text, nullable=True)  # JSON list of outgoing message logs
    whatsapp_error = Column(String(500), nullable=True)
    
    # Online & Social Presence
    google_maps_url = Column(String(500), nullable=True)
    website_url = Column(String(500), nullable=True)
    facebook_url = Column(String(500), nullable=True)
    instagram_url = Column(String(500), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    other_social_urls = Column(Text, nullable=True)  # JSON list

    # PageSpeed & Mobile Performance Audit
    pagespeed_score = Column(Integer, nullable=True)  # 0 - 100
    load_time_seconds = Column(Float, nullable=True)
    audit_summary = Column(String(500), nullable=True)
    audit_issues = Column(Text, nullable=True)  # JSON list
    preview_token = Column(String(100), nullable=True, index=True)
    
    # Ratings & Operation
    rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    operating_status = Column(String(50), default="OPERATIONAL")
    business_hours = Column(Text, nullable=True)
    
    # Verification & Classification
    # Values: NO_WEBSITE, SOCIAL_MEDIA_ONLY, WEBSITE_FOUND, UNCERTAIN
    website_status = Column(String(50), nullable=False, index=True, default="UNCERTAIN")
    verification_strictness = Column(String(50), default="strict")
    is_verified = Column(Boolean, default=False)
    verification_timestamp = Column(DateTime(timezone=True), nullable=True)
    
    # Lead Qualification (0-100)
    lead_score = Column(Integer, default=0, index=True)
    # Tiers: HIGH_PRIORITY (80-100), GOOD_PROSPECT (60-79), MODERATE_PROSPECT (40-59), LOW_PRIORITY (<40)
    qualification_tier = Column(String(50), default="LOW_PRIORITY", index=True)
    is_qualified = Column(Boolean, default=False, index=True)
    score_breakdown = Column(Text, nullable=True)  # JSON dict
    
    # AI Opportunity Analysis
    opportunity_summary = Column(Text, nullable=True)
    opportunity_dossier = Column(Text, nullable=True)  # Full JSON object
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), default=utcnow, index=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    
    # Relationships
    evidence = relationship("VerificationEvidence", back_populates="business", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_biz_city_country_cat", "country_code", "city", "category_id"),
        Index("idx_biz_qualification", "is_qualified", "lead_score"),
    )

class VerificationEvidence(Base):
    __tablename__ = "verification_evidence"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    evidence_type = Column(String(100), nullable=False)  # e.g., GOOGLE_MAPS_FIELD, SEARCH_ENGINE_LOOKUP, DIRECTORY_FILTER, SOCIAL_PROFILE_INSPECTION
    query_used = Column(String(500), nullable=True)
    source_url = Column(String(1000), nullable=True)
    finding = Column(Text, nullable=False)
    verification_result = Column(String(50), nullable=False)  # CONFIRMED_ABSENT, CONFIRMED_SOCIAL, CONFIRMED_ACTIVE_WEBSITE, UNCERTAIN
    created_at = Column(DateTime(timezone=True), default=utcnow)

    business = relationship("Business", back_populates="evidence")

class ResearchJob(Base):
    __tablename__ = "research_jobs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    status = Column(String(50), default="IDLE", index=True)  # IDLE, RUNNING, PAUSED, STOPPED, COMPLETED, FAILED
    mode = Column(String(50), default="UNLIMITED")  # UNLIMITED, TARGETED
    
    # Search Configuration (stored as JSON)
    target_countries = Column(Text, nullable=False)
    target_categories = Column(Text, nullable=False)
    target_cities = Column(Text, nullable=True)
    min_score = Column(Integer, default=40)
    min_rating = Column(Float, default=0.0)
    min_reviews = Column(Integer, default=0)
    strictness = Column(String(50), default="strict")
    include_social_only = Column(Boolean, default=True)
    
    # Live Progress Metrics
    discovered_count = Column(Integer, default=0)
    verified_no_website_count = Column(Integer, default=0)
    social_only_count = Column(Integer, default=0)
    website_found_count = Column(Integer, default=0)
    uncertain_count = Column(Integer, default=0)
    duplicates_skipped_count = Column(Integer, default=0)
    
    # Current Search Location
    current_country = Column(String(50), nullable=True)
    current_city = Column(String(100), nullable=True)
    current_category = Column(String(100), nullable=True)
    current_activity = Column(String(255), nullable=True)
    
    # Timestamps & Error
    start_time = Column(DateTime(timezone=True), default=utcnow)
    end_time = Column(DateTime(timezone=True), nullable=True)
    error_message = Column(Text, nullable=True)

class ResearchArea(Base):
    __tablename__ = "research_areas"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    country_code = Column(String(10), nullable=False, index=True)
    city = Column(String(150), nullable=False, index=True)
    category_id = Column(String(100), nullable=False, index=True)
    status = Column(String(50), default="PENDING")  # PENDING, IN_PROGRESS, COMPLETED
    results_found = Column(Integer, default=0)
    last_searched_at = Column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("idx_area_unique", "country_code", "city", "category_id", unique=True),
    )

class ResearchLog(Base):
    __tablename__ = "research_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    job_id = Column(Integer, nullable=True, index=True)
    level = Column(String(20), default="INFO")  # INFO, SUCCESS, WARNING, ERROR
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utcnow, index=True)

# -------------------------------------------------------------
# HAR Web Solutions: Portfolio & Commercial Services Ecosystem
# -------------------------------------------------------------

class ServicePackage(Base):
    __tablename__ = "service_packages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    service_id = Column(String(100), nullable=False, index=True)  # web_development, ai_agents, ai_chatbots, ai_calling_agents
    service_name = Column(String(150), nullable=False)
    hosting_category = Column(String(50), nullable=True, index=True)  # hostinger, third_party, null
    plan_name = Column(String(150), nullable=False)
    tagline = Column(String(255), nullable=True)
    price = Column(Float, nullable=False)
    billing_type = Column(String(50), default="one_time")  # one_time, monthly, project
    features = Column(Text, nullable=False)  # JSON list of feature strings
    delivery_days = Column(Integer, default=5)
    is_popular = Column(Boolean, default=False)
    badge = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

class PortfolioProject(Base):
    __tablename__ = "portfolio_projects"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    service_id = Column(String(100), nullable=False, index=True)
    category_name = Column(String(150), nullable=False)
    client_name = Column(String(150), nullable=True)
    description = Column(Text, nullable=False)
    image_url = Column(String(500), nullable=True)
    demo_url = Column(String(500), nullable=True)
    video_url = Column(String(500), nullable=True)  # YouTube / Vimeo / MP4 embed URL
    tech_stack = Column(Text, nullable=False)  # JSON list
    metrics = Column(String(255), nullable=True)
    is_featured = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

class ClientReview(Base):
    __tablename__ = "client_reviews"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    client_name = Column(String(150), nullable=False)
    client_title = Column(String(200), nullable=True)
    client_avatar = Column(String(500), nullable=True)
    service_rendered = Column(String(200), nullable=False)
    rating = Column(Integer, default=5)
    review_text = Column(Text, nullable=False)
    verified_buyer = Column(Boolean, default=True)
    project_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

class SocialLink(Base):
    __tablename__ = "social_links"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    platform_name = Column(String(100), nullable=False)
    platform_key = Column(String(50), nullable=False)  # auto-detected: linkedin, twitter, github, youtube, etc.
    url = Column(String(500), nullable=False)
    icon_name = Column(String(50), default="Globe")
    is_active = Column(Boolean, default=True)
    display_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), default=utcnow)

class CustomerAccount(Base):
    __tablename__ = "customer_accounts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    company_name = Column(String(200), nullable=True)
    referred_from_lead_id = Column(Integer, nullable=True, index=True)
    status = Column(String(50), default="ACTIVE")  # ACTIVE, PROSPECT, VIP
    is_verified = Column(Boolean, default=False)
    verification_code = Column(String(20), nullable=True)
    verification_code_expires_at = Column(DateTime(timezone=True), nullable=True)
    reset_code = Column(String(20), nullable=True)
    reset_code_expires_at = Column(DateTime(timezone=True), nullable=True)
    last_login_at = Column(DateTime(timezone=True), nullable=True)
    avatar_url = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

class ClientProject(Base):
    __tablename__ = "client_projects"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    customer_name = Column(String(150), nullable=False)
    customer_email = Column(String(255), nullable=False, index=True)
    customer_phone = Column(String(50), nullable=True)
    company_name = Column(String(200), nullable=True)
    project_title = Column(String(255), nullable=False)
    services_selected = Column(Text, nullable=False)  # JSON array string e.g. ["Website Development"]
    requirements = Column(Text, nullable=False)       # Detailed requirements description
    logo_url = Column(String(500), nullable=True)     # Logo URL for Web Development service
    attachment_files = Column(Text, nullable=True)    # JSON array string of attached files [{name, url, type, size}]
    external_links = Column(Text, nullable=True)      # Cloud links (Figma, Loom, Drive)
    timeline = Column(String(100), nullable=True)     # Preferred delivery timeframe
    budget = Column(String(100), nullable=True)
    status = Column(String(50), default="Under Review") # Under Review, Active Sprint, In Progress, QA & Review, Completed
    lead_architect = Column(String(150), default="Hafiz Ahmad Raza")
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

class AdminUser(Base):
    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="OWNER")  # OWNER, ADMIN
    is_verified = Column(Boolean, default=False)
    verification_code = Column(String(20), nullable=True)
    verification_code_expires_at = Column(DateTime(timezone=True), nullable=True)
    reset_code = Column(String(20), nullable=True)
    reset_code_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    last_login_at = Column(DateTime(timezone=True), nullable=True)

class AdminTrustedDevice(Base):
    __tablename__ = "admin_trusted_devices"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    admin_id = Column(Integer, ForeignKey("admin_users.id", ondelete="CASCADE"), nullable=False, index=True)
    device_id = Column(String(255), nullable=False, index=True)
    device_name = Column(String(255), nullable=True)
    ip_address = Column(String(100), nullable=True)
    user_agent = Column(Text, nullable=True)
    is_verified = Column(Boolean, default=False)
    verification_code = Column(String(20), nullable=True)
    verification_code_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    last_used_at = Column(DateTime(timezone=True), default=utcnow)

class MeetingBooking(Base):
    __tablename__ = "meeting_bookings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    customer_name = Column(String(150), nullable=False)
    customer_email = Column(String(255), nullable=False)
    customer_phone = Column(String(50), nullable=True)
    service_interest = Column(String(200), nullable=True)
    meeting_date = Column(String(50), nullable=False)
    meeting_time = Column(String(50), nullable=False)
    google_meet_url = Column(String(500), nullable=True)
    status = Column(String(50), default="CONFIRMED")  # CONFIRMED, COMPLETED, CANCELLED
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

class PageContent(Base):
    __tablename__ = "page_contents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    page_key = Column(String(50), unique=True, index=True, nullable=False) # 'home', 'services', 'projects', 'reviews', 'about', 'contact', 'global'
    title = Column(String(255), nullable=True)
    subtitle = Column(String(500), nullable=True)
    content_json = Column(Text, nullable=False) # JSON dict containing all editable fields for this page
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    session_id = Column(String(100), unique=True, index=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("customer_accounts.id"), nullable=True)
    referral_code = Column(String(100), nullable=True)
    lead_id = Column(Integer, ForeignKey("businesses.id"), nullable=True)
    visitor_name = Column(String(150), default="Visitor")
    language = Column(String(20), default="en")
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan", order_by="ChatMessage.id")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    session_id = Column(String(100), ForeignKey("chat_sessions.session_id"), index=True, nullable=False)
    role = Column(String(20), nullable=False) # 'user' or 'assistant'
    content = Column(Text, nullable=False)
    is_voice = Column(Boolean, default=False)
    audio_url = Column(Text, nullable=True)
    transcript = Column(Text, nullable=True)
    model_used = Column(String(100), nullable=True)
    detected_language = Column(String(20), default="en")
    suggest_meeting = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    session = relationship("ChatSession", back_populates="messages")

class SystemConfig(Base):
    __tablename__ = "system_configs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    config_key = Column(String(100), unique=True, index=True, nullable=False)
    config_value = Column(Text, nullable=True)
    category = Column(String(50), default="GENERAL") # 'API_KEYS', 'BUSINESS', 'AI', 'EMAIL'
    is_secret = Column(Boolean, default=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


# =====================================================================
# PRIVATE PERSONAL AI ASSISTANT & CREATIVE STUDIO MODELS (PHASE 1 - 10)
# Strictly Isolated from Public Website Client AI
# =====================================================================

class PersonalAIConversation(Base):
    __tablename__ = "personal_ai_conversations"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'pconv_xxxx'
    title = Column(String(255), default="New Workspace Chat")
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    is_pinned = Column(Boolean, default=False)
    is_archived = Column(Boolean, default=False)
    active_brain = Column(String(50), default="auto") # 'gemini' | 'groq' | 'auto'
    system_directive = Column(Text, nullable=True)

    messages = relationship(
        "PersonalAIMessage", 
        back_populates="conversation", 
        cascade="all, delete-orphan", 
        order_by="PersonalAIMessage.id"
    )


class PersonalAIMessage(Base):
    __tablename__ = "personal_ai_messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    conversation_id = Column(String(100), ForeignKey("personal_ai_conversations.id"), index=True, nullable=False)
    role = Column(String(20), nullable=False) # 'user' | 'assistant' | 'system' | 'tool'
    content = Column(Text, nullable=False)
    provider_used = Column(String(100), nullable=True) # e.g. "Groq (llama-3.3-70b-versatile)"
    model_name = Column(String(100), nullable=True)
    tokens_used = Column(Integer, default=0)
    is_voice = Column(Boolean, default=False)
    audio_url = Column(Text, nullable=True)
    tool_calls = Column(Text, nullable=True) # JSON array of tool decisions/executions
    created_at = Column(DateTime(timezone=True), default=utcnow)

    conversation = relationship("PersonalAIConversation", back_populates="messages")


class PersonalAIMemory(Base):
    __tablename__ = "personal_ai_memory"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    key = Column(String(100), unique=True, index=True, nullable=False)
    value = Column(Text, nullable=False)
    category = Column(String(50), default="directive") # 'directive' | 'preference' | 'project_context' | 'owner_profile'
    is_active = Column(Boolean, default=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIProviderSetting(Base):
    __tablename__ = "personal_ai_provider_settings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    provider_type = Column(String(50), index=True, nullable=False) # 'brain_gemini', 'brain_groq', 'creative_image', 'creative_video', 'creative_audio', 'storage_gdrive'
    provider_name = Column(String(100), nullable=False)
    is_enabled = Column(Boolean, default=True)
    is_brain = Column(Boolean, default=False) # True only for Gemini and Groq
    model_name = Column(String(100), nullable=True)
    api_key_encrypted = Column(Text, nullable=True)
    config_json = Column(Text, nullable=True) # JSON containing additional parameters
    usage_count = Column(Integer, default=0)
    last_used_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIFile(Base):
    __tablename__ = "personal_ai_files"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'pfile_xxxx'
    conversation_id = Column(String(100), nullable=True, index=True)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(50), default="document") # 'image' | 'video' | 'audio' | 'document' | 'spreadsheet' | 'code' | 'archive'
    file_size = Column(Integer, default=0)
    mime_type = Column(String(100), default="application/octet-stream")
    storage_path = Column(Text, nullable=True)
    preview_url = Column(Text, nullable=True)
    analysis_summary = Column(Text, nullable=True)
    extracted_text = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class PersonalAIStorageConfig(Base):
    __tablename__ = "personal_ai_storage_config"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    provider = Column(String(50), default="google_drive") # 'google_drive' | 's3' | 'local'
    account_email = Column(String(255), default="meharhammad994@gmail.com")
    root_folder_id = Column(String(100), nullable=True) # Google Drive Folder ID for HAR-PERSONAL-AI
    folder_mappings_json = Column(Text, nullable=True) # JSON dict of subfolder IDs
    client_id = Column(String(255), nullable=True)
    client_secret = Column(String(255), nullable=True)
    access_token = Column(Text, nullable=True)
    refresh_token = Column(Text, nullable=True)
    token_expiry = Column(DateTime(timezone=True), nullable=True)
    is_connected = Column(Boolean, default=False)
    storage_total_bytes = Column(BigInteger, default=16106127360) # 15 GB default
    storage_used_bytes = Column(BigInteger, default=0)
    retention_days_temp = Column(Integer, default=30) # Retention for Temporary-Files
    retention_days_raw = Column(Integer, default=365) # Retention for Raw-Recordings
    alert_80_notified = Column(Boolean, default=False)
    alert_90_notified = Column(Boolean, default=False)
    last_synced_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIStoredAsset(Base):
    __tablename__ = "personal_ai_stored_assets"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'passet_xxxx'
    file_id = Column(String(100), ForeignKey("personal_ai_files.id"), nullable=True, index=True)
    folder_name = Column(String(100), nullable=False, index=True) # Images, Generated-Videos, etc.
    filename = Column(String(255), nullable=False)
    file_type = Column(String(50), default="document")
    mime_type = Column(String(100), default="application/octet-stream")
    size_bytes = Column(BigInteger, default=0)
    local_path = Column(Text, nullable=True)
    drive_file_id = Column(String(100), nullable=True, index=True)
    drive_web_url = Column(Text, nullable=True)
    drive_download_url = Column(Text, nullable=True)
    is_temporary = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    is_archived = Column(Boolean, default=False)
    retention_expires_at = Column(DateTime(timezone=True), nullable=True)
    metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIImageGeneration(Base):
    __tablename__ = "personal_ai_image_generations"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'pimg_xxxx'
    user_prompt = Column(Text, nullable=False)
    enhanced_prompt = Column(Text, nullable=True)
    negative_prompt = Column(Text, nullable=True)
    style = Column(String(50), default="photorealistic")
    aspect_ratio = Column(String(20), default="1:1")
    dimensions = Column(String(30), default="1024x1024")
    num_variations = Column(Integer, default=1)
    provider_used = Column(String(50), default="creative_engine") # 'fal_ai' | 'replicate' | 'stability_ai' | 'creative_engine'
    model_used = Column(String(100), default="Flux.1-Photoreal")
    reference_file_ids_json = Column(Text, nullable=True) # JSON list of reference image IDs
    generated_urls_json = Column(Text, nullable=False) # JSON list of saved image URLs
    storage_asset_ids_json = Column(Text, nullable=True) # JSON list of stored asset IDs in HAR-PERSONAL-AI/Images
    created_at = Column(DateTime(timezone=True), default=utcnow)


class PersonalAIImageEdit(Base):
    __tablename__ = "personal_ai_image_edits"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'pedit_xxxx'
    original_image_url = Column(Text, nullable=False)
    operation = Column(String(50), nullable=False) # 'remove_background' | 'replace_background' | 'upscale' | 'enhance_lighting' | 'retouch' | 'crop_resize' | 'outpaint'
    parameters_json = Column(Text, nullable=True)
    result_image_url = Column(Text, nullable=False)
    storage_asset_id = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class PersonalAIVideoProject(Base):
    __tablename__ = "personal_ai_video_projects"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'pvid_xxxx'
    title = Column(String(255), default="Untitled Video Project")
    user_prompt = Column(Text, nullable=False)
    project_type = Column(String(50), default="text_to_video") # 'text_to_video' | 'image_to_video' | 'multi_scene_production' | 'video_to_video'
    target_duration_seconds = Column(Integer, default=15) # 15 to 12000 seconds (200 minutes)
    aspect_ratio = Column(String(20), default="16:9") # '16:9' | '9:16' | '1:1' | '4:5' | '21:9'
    resolution = Column(String(20), default="1080p") # '720p' | '1080p' | '4k'
    style = Column(String(50), default="cinematic") # 'cinematic' | 'photorealistic' | 'commercial' | 'documentary' | 'anime'
    status = Column(String(50), default="planning") # 'planning' | 'generating_clips' | 'assembling' | 'completed' | 'failed'
    
    script_json = Column(Text, nullable=True) # JSON list of scenes (visual prompt, voiceover, duration, camera motion)
    clips_json = Column(Text, nullable=True) # JSON list of generated clip URLs
    final_video_url = Column(Text, nullable=True) # Saved path in HAR-PERSONAL-AI/Generated-Videos
    storage_asset_id = Column(String(100), nullable=True) # Links to PersonalAIStoredAsset
    
    provider_used = Column(String(50), default="autonomous_engine") # 'runway' | 'kling' | 'luma' | 'fal_ai' | 'replicate' | 'autonomous_engine'
    model_used = Column(String(100), default="HAR-Cinematic-V2")
    voiceover_url = Column(Text, nullable=True)
    background_music_url = Column(Text, nullable=True)
    subtitles_vtt = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIVideoEdit(Base):
    __tablename__ = "personal_ai_video_edits"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'pvedit_xxxx'
    project_id = Column(String(100), nullable=True, index=True)
    source_video_url = Column(Text, nullable=False)
    operation = Column(String(50), nullable=False) # 'trim' | 'speed_adjust' | 'reframe_aspect_ratio' | 'overlay_subtitles' | 'add_audio_ducking' | 'merge_clips' | 'watermark'
    parameters_json = Column(Text, nullable=True)
    result_video_url = Column(Text, nullable=False)
    storage_asset_id = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class PersonalAIImageProject(Base):
    """
    Phase 8: Professional Canvas & Multi-Layer Image Studio Project.
    Persists canvas dimensions, layer stack (images, text, vector overlays, adjustments),
    active blend modes, AI transformation history, and composite rendering state.
    """
    __tablename__ = "personal_ai_image_projects"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'img_prj_xxxx'
    title = Column(String(255), default="Untitled Image Project")
    width = Column(Integer, default=1080)
    height = Column(Integer, default=1080)
    aspect_ratio = Column(String(20), default="1:1") # '1:1' | '9:16' | '16:9' | '4:5' | 'custom'
    background_color = Column(String(50), default="#0f172a")
    
    # Layer stack JSON: [{ id, name, type, visible, locked, opacity, blend_mode, x, y, width, height, rotation, scale, src_url, text_content, styles, adjustments }]
    layers_json = Column(Text, nullable=False, default="[]")
    
    # Settings & history for undo/redo
    settings_json = Column(Text, nullable=True)
    history_json = Column(Text, nullable=True)
    
    thumbnail_url = Column(Text, nullable=True)
    exported_url = Column(Text, nullable=True)
    storage_asset_id = Column(String(100), nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIGeneratedFile(Base):
    """
    Phase 9: Universal File Creator Project.
    Persists AI-generated and user-edited documents (PDF/DOCX/Markdown),
    presentations (multi-slide decks), spreadsheets (XLSX/CSV financial & lead grids),
    and code scripts (Python, JS, HTML, CSS, SQL).
    """
    __tablename__ = "personal_ai_generated_files"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'doc_xxxx', 'pres_xxxx', 'sheet_xxxx', 'code_xxxx'
    title = Column(String(255), nullable=False, default="Untitled Document")
    file_type = Column(String(50), nullable=False, index=True, default="document") # 'document' | 'presentation' | 'spreadsheet' | 'code'
    format = Column(String(30), nullable=False, default="pdf") # 'pdf', 'docx', 'markdown', 'pptx_slides', 'xlsx', 'csv', 'python', 'javascript', 'html', 'css', 'sql'
    category = Column(String(100), nullable=True, default="General")
    
    # Primary raw content: markdown text, code text, or serialized representation
    content = Column(Text, nullable=False, default="")
    
    # Structured metadata: JSON dict for slides array, spreadsheet columns/rows, styling
    metadata_json = Column(Text, nullable=True, default="{}")
    
    # Export state & storage link
    exported_url = Column(Text, nullable=True)
    export_format = Column(String(30), nullable=True)
    storage_asset_id = Column(String(100), nullable=True)
    
    # AI Brain generation lineage
    ai_prompt = Column(Text, nullable=True)
    ai_model_used = Column(String(100), nullable=True)
    template_id = Column(String(100), nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=utcnow, index=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIWorkflow(Base):
    """
    Phase 10: Autonomous Agentic Workflows & Multi-Step Pipelines.
    Defines trigger rules, scheduled cron, multi-step actions (Brain thinking,
    file generation, image/video production, Drive archiving, WhatsApp notifications).
    """
    __tablename__ = "personal_ai_workflows"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'wf_xxxx'
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(100), default="General") # 'Client Operations' | 'Content Studio' | 'Analytics'
    trigger_type = Column(String(50), default="manual") # 'manual' | 'scheduled' | 'webhook'
    cron_schedule = Column(String(100), nullable=True) # e.g. '0 9 * * 1'
    is_active = Column(Boolean, default=True)
    
    # Ordered step definitions: [{ id, name, action_type, provider, prompt, params, depends_on }]
    steps_json = Column(Text, nullable=False, default="[]")
    
    last_run_at = Column(DateTime(timezone=True), nullable=True)
    last_run_status = Column(String(50), default="IDLE") # 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED'
    total_runs_count = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), default=utcnow, index=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PersonalAIWorkflowRun(Base):
    """
    Phase 10: Execution Log & Real-time Progress Tracking for Workflow Runs.
    Persists live step states, logs, duration, error traces, and resulting artifact links.
    """
    __tablename__ = "personal_ai_workflow_runs"

    id = Column(String(100), primary_key=True, index=True) # e.g. 'wfrun_xxxx'
    workflow_id = Column(String(100), ForeignKey("personal_ai_workflows.id", ondelete="CASCADE"), nullable=False, index=True)
    trigger_source = Column(String(50), default="manual") # 'manual' | 'scheduled' | 'api'
    status = Column(String(50), default="RUNNING", index=True) # 'RUNNING' | 'COMPLETED' | 'FAILED'
    
    current_step_index = Column(Integer, default=0)
    total_steps = Column(Integer, default=1)
    
    # Progress details: [{ step_id, step_name, status, started_at, completed_at, log, output_artifacts }]
    steps_progress_json = Column(Text, nullable=False, default="[]")
    
    # High-level executive synthesis generated by Brain upon completion
    ai_execution_summary = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    
    started_at = Column(DateTime(timezone=True), default=utcnow, index=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    duration_seconds = Column(Float, nullable=True)


class PersonalAITask(Base):
    """Personal Assistant Tasks, Reminders, Follow-ups, and Personal Action Items."""
    __tablename__ = "personal_ai_tasks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=False, default="task")  # task | reminder | follow_up | personal | business
    priority = Column(String(20), nullable=False, default="normal", index=True)  # urgent | high | normal | low
    status = Column(String(30), nullable=False, default="pending", index=True)  # pending | in_progress | completed
    due_at = Column(String(100), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)










