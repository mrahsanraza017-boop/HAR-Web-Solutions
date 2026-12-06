import os
import sys
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy.pool import NullPool
from app.config import settings


def normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://"):]
    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        filtered = [
            (key, value) for key, value in parse_qsl(parts.query, keep_blank_values=True)
            if key.lower() not in {"sslmode", "pgbouncer", "supa", "channel_binding"}
        ]
        url = urlunsplit(
            (parts.scheme, parts.netloc, parts.path, urlencode(filtered), parts.fragment)
        )
    return url


# Ensure sqlite directory exists
db_url = normalize_database_url(settings.DATABASE_URL)
is_sqlite = db_url.startswith("sqlite")
is_postgres = db_url.startswith("postgresql")
if db_url.startswith("sqlite+aiosqlite:///"):
    db_path = db_url.replace("sqlite+aiosqlite:///", "")
    dir_path = os.path.dirname(os.path.abspath(db_path))
    if dir_path and not os.path.exists(dir_path):
        os.makedirs(dir_path, exist_ok=True)

connect_args = {"check_same_thread": False} if is_sqlite else {}
engine_kwargs = {"echo": False, "future": True}
if is_postgres:
    if "supabase" in db_url.lower():
        connect_args["ssl"] = "require"
    if ":6543" in db_url or "pooler.supabase.com" in db_url.lower():
        connect_args["statement_cache_size"] = 0
    if "pytest" in sys.modules or os.getenv("PYTEST_CURRENT_TEST"):
        engine_kwargs["poolclass"] = NullPool
    else:
        engine_kwargs["pool_pre_ping"] = True

engine = create_async_engine(
    db_url,
    connect_args=connect_args,
    **engine_kwargs
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

async def init_db():
    """Initializes all WhatsApp agent tables asynchronously."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

        if not is_sqlite:
            return

        def migrate_wa_columns(sync_conn):
            cursor = sync_conn.connection.cursor()
            cursor.execute("PRAGMA table_info(whatsapp_leads)")
            existing = {row[1] for row in cursor.fetchall()}
            new_columns = [
                ("pagespeed_score", "INTEGER"),
                ("load_time_seconds", "FLOAT"),
                ("audit_summary", "VARCHAR(500)"),
                ("audit_issues", "TEXT"),
                ("preview_token", "VARCHAR(100)")
            ]
            for col_name, col_type in new_columns:
                if col_name not in existing:
                    try:
                        cursor.execute(f"ALTER TABLE whatsapp_leads ADD COLUMN {col_name} {col_type}")
                    except Exception:
                        pass
        await conn.run_sync(migrate_wa_columns)
