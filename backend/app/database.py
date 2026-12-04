import os
import sys
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy.pool import NullPool
from sqlalchemy import event
from app.config import settings, normalize_database_url

# Normalize PostgreSQL URLs (handles postgres://, postgresql://, Supabase Pooler)
db_url = normalize_database_url(settings.DATABASE_URL) or settings.DATABASE_URL
is_sqlite = "sqlite" in db_url.lower()
is_postgres = db_url.lower().startswith("postgresql")

if is_sqlite and db_url.startswith("sqlite+aiosqlite:///"):
    db_path = db_url.replace("sqlite+aiosqlite:///", "")
    dir_path = os.path.dirname(os.path.abspath(db_path))
    if dir_path and not os.path.exists(dir_path):
        os.makedirs(dir_path, exist_ok=True)

connect_args = {}
engine_kwargs = {"echo": False, "future": True}

if is_sqlite:
    connect_args = {"check_same_thread": False}
elif is_postgres:
    lowered = db_url.lower()
    if "supabase.co" in lowered or "supabase.com" in lowered or "ssl=require" in (settings.DATABASE_URL or "").lower():
        connect_args["ssl"] = "require"
    if ":6543" in lowered or "pooler.supabase.com" in lowered:
        # Supavisor transaction pooler does not support asyncpg prepared statement caching
        connect_args["statement_cache_size"] = 0
    if "pytest" in sys.modules or os.getenv("PYTEST_CURRENT_TEST"):
        engine_kwargs["poolclass"] = NullPool
    else:
        engine_kwargs["pool_pre_ping"] = True
        engine_kwargs["pool_size"] = 5
        engine_kwargs["max_overflow"] = 10

engine = create_async_engine(
    db_url,
    connect_args=connect_args,
    **engine_kwargs,
)

# 100% Secured Local SQLite High-Performance Tuning (WAL mode + 64MB Cache)
if is_sqlite:
    @event.listens_for(engine.sync_engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        try:
            cursor.execute("PRAGMA journal_mode=WAL")
            cursor.execute("PRAGMA synchronous=NORMAL")
            cursor.execute("PRAGMA cache_size=-64000")  # 64MB in-memory cache
            cursor.execute("PRAGMA temp_store=MEMORY")
            cursor.execute("PRAGMA foreign_keys=ON")
        except Exception:
            pass
        finally:
            cursor.close()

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
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

        if not is_sqlite:
            return

        # Ensure any newly added columns exist in SQLite table
        def migrate_columns(sync_conn):
            cursor = sync_conn.connection.cursor()
            cursor.execute("PRAGMA table_info(businesses)")
            existing = {row[1] for row in cursor.fetchall()}
            
            new_columns = [
                ("phone_e164", "VARCHAR(50)"),
                ("phone_valid", "BOOLEAN DEFAULT 0"),
                ("phone_line_type", "VARCHAR(50) DEFAULT 'UNKNOWN'"),
                ("phone_carrier", "VARCHAR(100)"),
                ("whatsapp_status", "VARCHAR(50) DEFAULT 'UNVERIFIED'"),
                ("whatsapp_verified_at", "DATETIME"),
                ("whatsapp_last_contacted_at", "DATETIME"),
                ("whatsapp_message_history", "TEXT"),
                ("whatsapp_error", "VARCHAR(500)"),
                ("pagespeed_score", "INTEGER"),
                ("load_time_seconds", "FLOAT"),
                ("audit_summary", "VARCHAR(500)"),
                ("audit_issues", "TEXT"),
                ("preview_token", "VARCHAR(100)")
            ]
            for col_name, col_type in new_columns:
                if col_name not in existing:
                    try:
                        cursor.execute(f"ALTER TABLE businesses ADD COLUMN {col_name} {col_type}")
                    except Exception:
                        pass

            # Customer Accounts migration
            cursor.execute("PRAGMA table_info(customer_accounts)")
            existing_cust = {row[1] for row in cursor.fetchall()}
            cust_columns = [
                ("password_hash", "VARCHAR(255)"),
                ("is_verified", "BOOLEAN DEFAULT 0"),
                ("verification_code", "VARCHAR(20)"),
                ("verification_code_expires_at", "DATETIME"),
                ("reset_code", "VARCHAR(20)"),
                ("reset_code_expires_at", "DATETIME"),
                ("last_login_at", "DATETIME")
            ]
            for col_name, col_type in cust_columns:
                if col_name not in existing_cust:
                    try:
                        cursor.execute(f"ALTER TABLE customer_accounts ADD COLUMN {col_name} {col_type}")
                    except Exception:
                        pass
        await conn.run_sync(migrate_columns)

