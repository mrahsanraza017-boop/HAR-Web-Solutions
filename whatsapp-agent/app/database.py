import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# Ensure sqlite directory exists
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
    """Initializes all tables for whatsapp_agent.db asynchronously."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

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
