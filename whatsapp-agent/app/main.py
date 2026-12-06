from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import init_db, engine
from app.schemas import HealthResponse

from app.api.sync import router as sync_router
from app.api.leads import router as leads_router
from app.api.messages import router as messages_router
from app.api.providers import router as providers_router
from app.api.queue import router as queue_router
from app.api.conversations import router as conversations_router
from app.api.followups import router as followups_router
from app.api.settings import router as settings_router
from app.api.audit import router as audit_router
from app.api.webhooks import router as webhooks_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite database and all models on startup
    await init_db()
    yield

app = FastAPI(
    title=settings.SERVICE_NAME,
    version=settings.VERSION,
    description="Independent WhatsApp AI Automation Agent for HAR Web Solutions",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount All API Routers
app.include_router(sync_router, prefix=settings.API_V1_PREFIX)
app.include_router(leads_router, prefix=settings.API_V1_PREFIX)
app.include_router(messages_router, prefix=settings.API_V1_PREFIX)
app.include_router(providers_router, prefix=settings.API_V1_PREFIX)
app.include_router(queue_router, prefix=settings.API_V1_PREFIX)
app.include_router(conversations_router, prefix=settings.API_V1_PREFIX)
app.include_router(followups_router, prefix=settings.API_V1_PREFIX)
app.include_router(settings_router, prefix=settings.API_V1_PREFIX)
app.include_router(audit_router, prefix=settings.API_V1_PREFIX)

# Mount Meta WhatsApp Cloud API Webhooks
app.include_router(webhooks_router)
app.include_router(webhooks_router, prefix=settings.API_V1_PREFIX)

@app.get("/health", response_model=HealthResponse, tags=["Health"])
@app.get(f"{settings.API_V1_PREFIX}/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """System health check and database connectivity probe."""
    db_ok = False
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
            db_ok = True
    except Exception:
        db_ok = False

    return HealthResponse(
        status="healthy" if db_ok else "degraded",
        service=settings.SERVICE_NAME,
        version=settings.VERSION,
        port=settings.PORT,
        environment=settings.ENVIRONMENT,
        database_connected=db_ok,
        default_provider=settings.DEFAULT_WHATSAPP_PROVIDER,
        timestamp=datetime.now(timezone.utc)
    )

@app.get("/", tags=["Root"])
async def root():
    return {
        "service": settings.SERVICE_NAME,
        "version": settings.VERSION,
        "status": "online",
        "port": settings.PORT,
        "docs_url": "/docs",
        "api_prefix": settings.API_V1_PREFIX
    }
