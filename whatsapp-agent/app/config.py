from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional

class Settings(BaseSettings):
    SERVICE_NAME: str = "WhatsApp AI Automation Agent"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api"
    HOST: str = "127.0.0.1"
    PORT: int = 8001
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: List[str] = [
        "http://127.0.0.1:8000",
        "http://localhost:8000",
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    ]

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./whatsapp_agent.db"

    # Lead Generator Integration (Port 8000)
    LEAD_GENERATOR_API_URL: str = "http://127.0.0.1:8000/api"
    LEAD_GENERATOR_TIMEOUT_SECONDS: float = 15.0

    # WhatsApp Provider
    DEFAULT_WHATSAPP_PROVIDER: str = "direct_wame"  # direct_wame | meta_cloud_api

    # Automation Rules & Workflow Guardrails
    AUTO_IMPORT_LEADS: bool = False
    AUTO_GENERATE_PITCH: bool = True
    REQUIRE_MANUAL_APPROVAL: bool = True
    AUTO_SEND_MESSAGES: bool = False
    MAX_DAILY_OUTREACH: int = 50
    QUEUE_PROCESSING_DELAY_SECONDS: float = 12.0
    ENABLE_FOLLOWUP_REMINDERS: bool = True

    # AI Configuration (Reused from Lead Generator or set independently)
    AI_API_KEY: Optional[str] = None
    AI_MODEL: str = "llama-3.3-70b-versatile"
    AI_TEMPERATURE: float = 0.3

    # Brand Identity (HAR Web Solutions)
    BUSINESS_NAME: str = "HAR Web Solutions"
    BUSINESS_OWNER: str = "Hafiz Ahmad Raza"
    OWNER_TITLES: str = "Senior Full-Stack AI Engineer & Autonomous Agent Architect"
    CONSULTATION_URL: str = "https://meet.google.com/wdw-gpfr-bez"

    # Future Meta WhatsApp Cloud API (DISABLED BY DEFAULT)
    META_CLOUD_API_ENABLED: bool = False
    META_PHONE_NUMBER_ID: Optional[str] = None
    META_WABA_ID: Optional[str] = None
    META_ACCESS_TOKEN: Optional[str] = None
    META_API_VERSION: str = "v21.0"
    META_WEBHOOK_VERIFY_TOKEN: Optional[str] = None
    META_WEBHOOK_APP_SECRET: Optional[str] = None
    WHATSAPP_VERIFY_TOKEN: str = "har_whatsapp_verify_token_2026"
    WHATSAPP_APP_SECRET: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).resolve().parent.parent / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
