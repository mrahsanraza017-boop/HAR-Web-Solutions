from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)

class WhatsAppLead(Base):
    """
    Synchronized business lead snapshot from the primary Lead Generator.
    Source of truth remains Lead Generator; this table tracks synchronization state.
    """
    __tablename__ = "whatsapp_leads"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    source_prospect_id = Column(Integer, unique=True, index=True, nullable=False)
    
    business_name = Column(String(255), nullable=False, index=True)
    category_id = Column(String(100), nullable=False, index=True)
    category_name = Column(String(150), nullable=False)
    city = Column(String(150), nullable=False, index=True)
    country_code = Column(String(10), nullable=False, index=True)
    country_name = Column(String(100), nullable=False)
    
    website_url = Column(String(500), nullable=True)
    website_status = Column(String(50), default="NO_WEBSITE", index=True)
    lead_score = Column(Integer, default=0, index=True)
    qualification_tier = Column(String(50), default="MODERATE_PROSPECT", index=True)
    
    opportunity_summary = Column(Text, nullable=True)
    opportunity_dossier = Column(Text, nullable=True)  # JSON string

    # PageSpeed & Mobile Performance Audit
    pagespeed_score = Column(Integer, nullable=True)  # 0 - 100
    load_time_seconds = Column(Float, nullable=True)
    audit_summary = Column(String(500), nullable=True)
    audit_issues = Column(Text, nullable=True)  # JSON list
    preview_token = Column(String(100), nullable=True, index=True)
    
    sync_source = Column(String(50), default="lead_generator_api")
    sync_status = Column(String(50), default="SYNCED")
    synced_at = Column(DateTime, default=utcnow, index=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    # Relationships
    contact = relationship("WhatsAppContact", back_populates="lead", uselist=False, cascade="all, delete-orphan")
    queue_entries = relationship("WhatsAppOutreachQueue", back_populates="lead", cascade="all, delete-orphan")
    messages = relationship("WhatsAppMessage", back_populates="lead", cascade="all, delete-orphan")
    conversations = relationship("WhatsAppConversation", back_populates="lead", cascade="all, delete-orphan")
    follow_ups = relationship("WhatsAppFollowUp", back_populates="lead", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_wa_leads_country_cat", "country_code", "city", "category_id"),
    )

class WhatsAppContact(Base):
    """
    Phone number normalization and WhatsApp compatibility metadata.
    Does not assume public listing implies marketing consent.
    """
    __tablename__ = "whatsapp_contacts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    lead_id = Column(Integer, ForeignKey("whatsapp_leads.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    
    raw_phone = Column(String(100), nullable=False)
    phone_e164 = Column(String(50), unique=True, index=True, nullable=False)
    country_iso = Column(String(10), nullable=False, default="US")
    
    is_valid_format = Column(Boolean, default=True)
    line_type = Column(String(50), default="UNKNOWN")  # MOBILE, FIXED_LINE, VOIP, UNKNOWN
    carrier = Column(String(100), nullable=True)
    
    is_whatsapp_capable = Column(Boolean, default=True)
    consent_status = Column(String(50), default="UNVERIFIED")  # UNVERIFIED, EXPLICIT_OPT_IN, OPT_OUT
    consent_source = Column(String(150), nullable=True)
    opt_out_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    lead = relationship("WhatsAppLead", back_populates="contact")
    queue_entries = relationship("WhatsAppOutreachQueue", back_populates="contact", cascade="all, delete-orphan")
    messages = relationship("WhatsAppMessage", back_populates="contact", cascade="all, delete-orphan")

class WhatsAppOutreachQueue(Base):
    """
    Approval queue for initial prospect outreach messages.
    Strictly defaults to PENDING_APPROVAL.
    """
    __tablename__ = "whatsapp_outreach_queue"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    lead_id = Column(Integer, ForeignKey("whatsapp_leads.id", ondelete="CASCADE"), index=True, nullable=False)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), index=True, nullable=False)
    
    # Status: DRAFT, PENDING_APPROVAL, APPROVED, READY, OPENED_IN_WHATSAPP, SENT_MANUALLY, DELIVERED, REPLIED, FAILED, CANCELLED
    status = Column(String(50), default="PENDING_APPROVAL", index=True, nullable=False)
    priority = Column(Integer, default=50, index=True)
    
    pitch_style = Column(String(50), default="consultative")  # consultative, professional, friendly, concise
    generated_pitch = Column(Text, nullable=False)
    edited_pitch = Column(Text, nullable=True)
    
    approved_by = Column(String(100), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    opened_at = Column(DateTime, nullable=True)
    sent_manually_at = Column(DateTime, nullable=True)
    delivered_at = Column(DateTime, nullable=True)
    
    error_message = Column(Text, nullable=True)
    retry_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=utcnow, index=True)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    lead = relationship("WhatsAppLead", back_populates="queue_entries")
    contact = relationship("WhatsAppContact", back_populates="queue_entries")

class WhatsAppMessage(Base):
    """
    Message record (both outbound outreach and inbound customer messages).
    """
    __tablename__ = "whatsapp_messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    queue_id = Column(Integer, ForeignKey("whatsapp_outreach_queue.id", ondelete="SET NULL"), nullable=True)
    lead_id = Column(Integer, ForeignKey("whatsapp_leads.id", ondelete="CASCADE"), index=True, nullable=False)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), index=True, nullable=False)
    
    direction = Column(String(20), default="OUTBOUND", index=True)  # OUTBOUND, INBOUND
    message_type = Column(String(50), default="PITCH")  # PITCH, MANUAL, AI_REPLY, TEMPLATE, SYSTEM
    content = Column(Text, nullable=False)
    
    provider_used = Column(String(50), default="direct_wame")
    provider_message_id = Column(String(255), nullable=True, index=True)
    status = Column(String(50), default="PREPARED")  # PREPARED, OPENED, SENT, DELIVERED, READ, FAILED
    
    tokens_used = Column(Integer, default=0)
    created_at = Column(DateTime, default=utcnow, index=True)

    lead = relationship("WhatsAppLead", back_populates="messages")
    contact = relationship("WhatsAppContact", back_populates="messages")

class WhatsAppConversation(Base):
    """
    Thread metadata and customer intent classification.
    """
    __tablename__ = "whatsapp_conversations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    lead_id = Column(Integer, ForeignKey("whatsapp_leads.id", ondelete="CASCADE"), index=True, nullable=False)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), index=True, nullable=False)
    
    status = Column(String(50), default="ACTIVE", index=True)  # ACTIVE, WAITING_REPLY, HUMAN_HANDOFF, WON, CLOSED
    last_customer_intent = Column(String(100), nullable=True, index=True)
    intent_confidence = Column(Float, default=0.0)
    
    notes = Column(Text, nullable=True)
    last_message_at = Column(DateTime, nullable=True, index=True)
    total_messages = Column(Integer, default=0)
    unread_messages = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    lead = relationship("WhatsAppLead", back_populates="conversations")

class WhatsAppMessageTemplate(Base):
    """
    Predefined outreach pitch and follow-up templates.
    """
    __tablename__ = "whatsapp_message_templates"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), unique=True, index=True, nullable=False)
    category = Column(String(100), default="WEBSITE_OUTREACH")
    content = Column(Text, nullable=False)
    variables = Column(Text, nullable=True)  # JSON array
    
    # Meta Cloud API fields (future compatibility)
    meta_template_name = Column(String(150), nullable=True)
    meta_status = Column(String(50), default="LOCAL_DRAFT")  # LOCAL_DRAFT, PENDING_META, APPROVED, REJECTED
    
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

class WhatsAppFollowUp(Base):
    """
    Follow-up reminder and scheduled sales pipeline touchpoints.
    """
    __tablename__ = "whatsapp_follow_ups"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    lead_id = Column(Integer, ForeignKey("whatsapp_leads.id", ondelete="CASCADE"), index=True, nullable=False)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), index=True, nullable=False)
    conversation_id = Column(Integer, ForeignKey("whatsapp_conversations.id", ondelete="SET NULL"), nullable=True)
    
    scheduled_at = Column(DateTime, nullable=False, index=True)
    follow_up_type = Column(String(50), default="COURTESY_CHECK")  # COURTESY_CHECK, PORTFOLIO_REMINDER, MEETING_OFFER, CLOSING_CALL
    suggested_message = Column(Text, nullable=True)
    
    status = Column(String(50), default="SCHEDULED", index=True)  # SCHEDULED, COMPLETED, CANCELLED, OVERDUE
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    lead = relationship("WhatsAppLead", back_populates="follow_ups")

class WhatsAppProviderConfig(Base):
    """
    Provider connection settings (direct_wame, meta_cloud_api).
    """
    __tablename__ = "whatsapp_provider_configs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    provider_name = Column(String(100), unique=True, index=True, nullable=False)
    is_active = Column(Boolean, default=False)
    config_json = Column(Text, nullable=True)  # Encrypted / masked credentials
    
    last_health_check = Column(DateTime, nullable=True)
    is_healthy = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

class WhatsAppActivityLog(Base):
    """
    Detailed audit log of system actions, approvals, and dispatch events.
    """
    __tablename__ = "whatsapp_activity_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    lead_id = Column(Integer, nullable=True, index=True)
    action_type = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    details_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utcnow, index=True)

class WhatsAppConsentRecord(Base):
    """
    Regulatory and compliance consent record for phone numbers.
    """
    __tablename__ = "whatsapp_consent_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    contact_id = Column(Integer, ForeignKey("whatsapp_contacts.id", ondelete="CASCADE"), index=True, nullable=False)
    phone_e164 = Column(String(50), index=True, nullable=False)
    
    consent_type = Column(String(100), nullable=False)  # PUBLIC_DIRECTORY_BUSINESS_LISTING, EXPLICIT_OPT_IN, OPT_OUT
    source = Column(String(255), nullable=False)
    evidence_text = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=utcnow)
