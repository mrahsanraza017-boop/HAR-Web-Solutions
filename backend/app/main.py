import os
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import init_db, engine
from app.api.prospects import router as prospects_router
from app.api.research import router as research_router
from app.api.stats import router as stats_router
from app.api.export import router as export_router
from app.api.settings import router as settings_router
from app.api.whatsapp import router as whatsapp_router
from app.api.portfolio import router as portfolio_router
from app.api.audit import router as audit_router
from app.api.webhooks import router as webhooks_router
from app.api.auth import router as auth_router
from app.api.personal_ai import router as personal_ai_router
from app.services.portfolio_seeder import seed_portfolio_data

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables on startup
    await init_db()
    # Seed initial portfolio & HAR Web Solutions data if empty
    try:
        await seed_portfolio_data()
    except Exception as e:
        print("Portfolio seed notice:", e)

    # Ensure permanent admin account (meharhammad994@gmail.com) is provisioned
    # and hydrate persisted system_configs into runtime settings
    try:
        from app.database import AsyncSessionLocal
        from app.api.auth import ensure_permanent_admin_account
        from app.api.settings import load_settings_from_db
        async with AsyncSessionLocal() as session:
            await ensure_permanent_admin_account(session)
            await load_settings_from_db(session)
    except Exception as e:
        print("Admin/settings startup sync notice:", e)
    try:
        yield
    finally:
        await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Autonomous AI Business Lead Research Agent for International Google Maps Discovery",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(prospects_router, prefix=settings.API_V1_PREFIX)
app.include_router(research_router, prefix=settings.API_V1_PREFIX)
app.include_router(stats_router, prefix=settings.API_V1_PREFIX)
app.include_router(export_router, prefix=settings.API_V1_PREFIX)
app.include_router(settings_router, prefix=settings.API_V1_PREFIX)
app.include_router(whatsapp_router, prefix=settings.API_V1_PREFIX)
app.include_router(portfolio_router, prefix=settings.API_V1_PREFIX)
app.include_router(audit_router, prefix=settings.API_V1_PREFIX)
app.include_router(auth_router, prefix=settings.API_V1_PREFIX)
app.include_router(personal_ai_router, prefix=settings.API_V1_PREFIX)

# Mount Meta WhatsApp Cloud API Webhook Routers (Direct /webhooks/whatsapp & /api/webhooks/whatsapp)
app.include_router(webhooks_router)
app.include_router(webhooks_router, prefix=settings.API_V1_PREFIX)

import httpx
from fastapi import Request, Response
from fastapi.responses import FileResponse

# Transparent Reverse-Proxy for Independent WhatsApp Agent (Port 8001)
@app.api_route("/whatsapp-api/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"], include_in_schema=False)
async def proxy_whatsapp_agent(request: Request, path: str):
    target_url = f"http://127.0.0.1:8001/api/{path}"
    if request.url.query:
        target_url += f"?{request.url.query}"
    
    body = await request.body()
    headers = dict(request.headers)
    headers.pop("host", None)
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            resp = await client.request(
                method=request.method,
                url=target_url,
                headers=headers,
                content=body
            )
            # Remove content-encoding to avoid gzip decode mismatches
            filtered_headers = {k: v for k, v in resp.headers.items() if k.lower() not in ["content-encoding", "content-length"]}
            return Response(
                content=resp.content,
                status_code=resp.status_code,
                headers=filtered_headers
            )
        except Exception as e:
            return Response(
                content=json.dumps({"detail": f"WhatsApp Agent service at :8001 unreachable: {str(e)}"}),
                status_code=503,
                media_type="application/json"
            )

# Ensure uploads directory is always mounted for static assets and client uploads
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Serve built frontend static files if present
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    # Dedicated SPA routes for direct URL access without hash
    @app.get("/admin", include_in_schema=False)
    @app.get("/admin/{full_path:path}", include_in_schema=False)
    @app.get("/preview", include_in_schema=False)
    @app.get("/preview/{full_path:path}", include_in_schema=False)
    @app.get("/services", include_in_schema=False)
    @app.get("/projects", include_in_schema=False)
    @app.get("/reviews", include_in_schema=False)
    @app.get("/about", include_in_schema=False)
    @app.get("/portal", include_in_schema=False)
    @app.get("/book", include_in_schema=False)
    @app.get("/contact", include_in_schema=False)
    @app.get("/terms", include_in_schema=False)
    async def serve_spa_routes():
        index_path = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_path):
            return FileResponse(index_path)
        return {"error": "Frontend build index.html not found"}

    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
else:
    @app.get("/")
    async def root_info():
        return {
            "name": settings.PROJECT_NAME,
            "version": settings.VERSION,
            "status": "online",
            "docs_url": "/docs",
            "api_prefix": settings.API_V1_PREFIX
        }

