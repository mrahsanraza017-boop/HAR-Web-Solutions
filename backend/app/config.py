from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
import os

DEFAULT_SUPABASE_URL = "https://vwcyffwwyzktjfojjzit.supabase.co"
DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_s1GRHapYcOIP80DSj1GxHg_TX_OGp7n"

def normalize_database_url(raw_url: Optional[str]) -> str:
    """Normalizes PostgreSQL connection strings (e.g. Supabase URI) for SQLAlchemy asyncpg."""
    url = (raw_url or "").strip()
    if not url:
        return ""
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://") and "+asyncpg" not in url.split("://", 1)[0]:
        url = "postgresql+asyncpg://" + url[len("postgresql://"):]

    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        if parts.query:
            filtered = [
                (k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
                if k.lower() not in {"sslmode", "pgbouncer", "supa", "channel_binding"}
            ]
            url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(filtered), parts.fragment))
    return url

def _resolve_default_db_url() -> str:
    env_url = normalize_database_url(os.getenv("DATABASE_URL"))
    if env_url:
        return env_url
    candidates = [
        os.path.abspath("../persistent_data/leads.db"),
        "/var/www/harwebsolutions_data/leads.db",
        os.path.abspath("leads.db")
    ]
    for c in candidates:
        if os.path.exists(c):
            return f"sqlite+aiosqlite:///{c.replace(chr(92), '/')}"
    return "sqlite+aiosqlite:///./leads.db"

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Business Lead Research Agent"
    VERSION: str = "2.0.0"
    API_V1_PREFIX: str = "/api"
    
    # Database
    DATABASE_URL: str = _resolve_default_db_url()

    # Supabase Cloud Project & Storage
    SUPABASE_URL: Optional[str] = DEFAULT_SUPABASE_URL
    SUPABASE_PUBLISHABLE_KEY: Optional[str] = DEFAULT_SUPABASE_PUBLISHABLE_KEY
    SUPABASE_SECRET_KEY: Optional[str] = None
    SUPABASE_STORAGE_BUCKET_AVATARS: str = "avatars"
    SUPABASE_STORAGE_BUCKET_PROJECTS: str = "client-projects"
    
    # Discovery & Verification API Keys (Optional - fallbacks provided)
    GOOGLE_MAPS_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    SERPAPI_API_KEY: Optional[str] = None
    GOOGLE_CLIENT_ID: Optional[str] = None
    
    # Agent Runtime Controls
    DEFAULT_DELAY_SECONDS: float = 1.0
    REQUEST_TIMEOUT: float = 15.0
    MAX_RETRIES: int = 3
    DEFAULT_MIN_SCORE: int = 40
    INCLUDE_SOCIAL_ONLY: bool = True
    
    # Strictness mode: "strict" requires multiple signals, "standard" requires negative web lookup
    VERIFICATION_STRICTNESS: str = "strict"

    # WhatsApp Automation & Contact Settings
    WHATSAPP_AUTO_OUTREACH: bool = False
    WHATSAPP_PROVIDER: str = "direct"  # direct (wa.me preview / simulated), meta_cloud_api, twilio, custom_gateway
    WHATSAPP_PHONE_NUMBER_ID: Optional[str] = None
    WHATSAPP_ACCESS_TOKEN: Optional[str] = None
    WHATSAPP_TWILIO_SID: Optional[str] = None
    WHATSAPP_TWILIO_TOKEN: Optional[str] = None
    WHATSAPP_TWILIO_FROM: Optional[str] = None
    WHATSAPP_GATEWAY_URL: Optional[str] = None
    WHATSAPP_GATEWAY_KEY: Optional[str] = None
    WHATSAPP_DELAY_SECONDS: float = 8.0
    WHATSAPP_CUSTOM_TEMPLATE: Optional[str] = None

    # WhatsApp Webhook Verification & Security (Meta Cloud API)
    WHATSAPP_VERIFY_TOKEN: str = "har_whatsapp_verify_token_2026"
    WHATSAPP_APP_SECRET: Optional[str] = None
    META_WEBHOOK_VERIFY_TOKEN: Optional[str] = None
    META_WEBHOOK_APP_SECRET: Optional[str] = None

    # Groq AI Chatbot for WhatsApp Automation
    GROQ_API_KEY: Optional[str] = None
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    WHATSAPP_CHATBOT_ENABLED: bool = True
    WHATSAPP_CHATBOT_PERSONA: Optional[str] = None

    # HAR Web Solutions Brand & Owner Identity
    BUSINESS_NAME: str = "HAR Web Solutions"
    BUSINESS_OWNER: str = "Hafiz Ahmad Raza"
    OWNER_TITLES: str = "Senior Full-Stack AI Engineer, Autonomous Agent Architect & Digital Solutions Consultant"
    WHATSAPP_AI_AGENT_API_KEY: Optional[str] = None
    OWNER_AVAILABILITY: str = "Monday - Friday, 10:00 AM - 6:00 PM (GMT/EST flexible)"
    GOOGLE_MEET_DEFAULT_LINK: str = "https://meet.google.com/wdw-gpfr-bez"
    
    # Authentication & Email Verification
    AUTH_SECRET_KEY: str = "har_web_solutions_super_secret_auth_key_2026_secured"
    AUTH_TOKEN_EXPIRE_HOURS: int = 168  # 7 days
    
    # Custom SMTP Email Server Settings
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM: Optional[str] = None
    SMTP_TLS: bool = True
    
    # CORS
    CORS_ORIGINS: List[str] = ["*"]
    
    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

