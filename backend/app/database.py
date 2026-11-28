import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy import event
from app.config import settings

# Ensure sqlite parent dir exists
db_url = settings.DATABASE_URL
if db_url.startswith("sqlite+aiosqlite:///"):
    db_path = db_url.replace("sqlite+aiosqlite:///", "")
    dir_path = os.path.dirname(os.path.abspath(db_path))
    if dir_path and not os.path.exists(dir_path):
        os.makedirs(dir_path, exist_ok=True)

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

# 100% Secured Local SQLite High-Performance Tuning (WAL mode + 64MB Cache)
if "sqlite" in settings.DATABASE_URL:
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

