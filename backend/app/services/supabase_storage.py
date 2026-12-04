"""Supabase Storage & connectivity helper for HAR Web Solutions."""

import logging
from typing import Any, Dict, Optional
from urllib.parse import quote

import httpx

from app.config import DEFAULT_SUPABASE_URL, normalize_database_url, settings

logger = logging.getLogger("supabase_storage")


def normalize_supabase_url(raw_url: Optional[str]) -> str:
    """Returns a clean Supabase base HTTPS URL without trailing slashes."""
    url = (raw_url or "").strip().rstrip("/")
    if not url:
        return DEFAULT_SUPABASE_URL
    if not url.startswith("http://") and not url.startswith("https://"):
        url = f"https://{url}"
    return url


async def upload_to_supabase_storage(
    bucket: str,
    object_path: str,
    content: bytes,
    content_type: str = "application/octet-stream",
) -> Optional[str]:
    """Uploads bytes to Supabase Storage when configured and returns the public URL."""
    base_url = normalize_supabase_url(settings.SUPABASE_URL)
    secret_key = (settings.SUPABASE_SECRET_KEY or "").strip()
    if not base_url or not secret_key or not content:
        return None

    clean_path = "/".join(quote(part, safe="") for part in object_path.lstrip("/").split("/") if part)
    endpoint = f"{base_url}/storage/v1/object/{quote(bucket, safe='')}/{clean_path}"
    headers = {
        "Authorization": f"Bearer {secret_key}",
        "apikey": secret_key,
        "Content-Type": content_type or "application/octet-stream",
        "x-upsert": "true",
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(endpoint, headers=headers, content=content)
            if 200 <= resp.status_code < 300:
                return f"{base_url}/storage/v1/object/public/{bucket}/{clean_path}"
            logger.warning("Supabase Storage upload returned HTTP %s: %s", resp.status_code, resp.text[:300])
    except Exception as exc:
        logger.warning("Supabase Storage upload failed cleanly (falling back to local): %s", exc)
    return None


async def test_supabase_connection(
    supabase_url: Optional[str] = None,
    publishable_key: Optional[str] = None,
    secret_key: Optional[str] = None,
    database_url: Optional[str] = None,
) -> Dict[str, Any]:
    """Verifies REST API reachability, optional Storage admin access, and Postgres asyncpg connectivity."""
    base_url = normalize_supabase_url(supabase_url or settings.SUPABASE_URL)
    pub_key = (publishable_key or settings.SUPABASE_PUBLISHABLE_KEY or "").strip()
    sec_key = (secret_key or settings.SUPABASE_SECRET_KEY or "").strip()
    db_dsn = normalize_database_url(database_url or settings.DATABASE_URL)

    result: Dict[str, Any] = {
        "supabase_url": base_url,
        "rest_ok": False,
        "storage_ok": False,
        "postgres_ok": False,
        "database_backend": "postgresql" if db_dsn.startswith("postgresql") else "sqlite",
        "messages": [],
    }

    async with httpx.AsyncClient(timeout=12.0) as client:
        if pub_key:
            try:
                r = await client.get(
                    f"{base_url}/rest/v1/service_packages?select=id&limit=1",
                    headers={"apikey": pub_key},
                )
                if r.status_code == 200:
                    result["rest_ok"] = True
                    result["messages"].append("REST API reachable with Publishable Key.")
                else:
                    result["messages"].append(f"REST check returned HTTP {r.status_code}.")
            except Exception as exc:
                result["messages"].append(f"REST check error: {exc}")

        if sec_key:
            try:
                r = await client.get(
                    f"{base_url}/storage/v1/bucket",
                    headers={"Authorization": f"Bearer {sec_key}", "apikey": sec_key},
                )
                if r.status_code == 200:
                    buckets = [b.get("id") for b in (r.json() or []) if isinstance(b, dict)]
                    result["storage_ok"] = True
                    result["buckets"] = buckets
                    result["messages"].append(f"Storage admin access verified (buckets: {', '.join(buckets) or 'none'}).")
                else:
                    result["messages"].append(f"Storage admin check returned HTTP {r.status_code}.")
            except Exception as exc:
                result["messages"].append(f"Storage check error: {exc}")

    if db_dsn.startswith("postgresql+asyncpg://"):
        try:
            import asyncpg

            raw_dsn = db_dsn.replace("postgresql+asyncpg://", "postgresql://", 1)
            conn_kwargs: Dict[str, Any] = {"timeout": 10}
            lowered = raw_dsn.lower()
            if "supabase.co" in lowered or "supabase.com" in lowered:
                conn_kwargs["ssl"] = "require"
            if ":6543" in lowered or "pooler.supabase.com" in lowered:
                conn_kwargs["statement_cache_size"] = 0
            conn = await asyncpg.connect(raw_dsn, **conn_kwargs)
            try:
                val = await conn.fetchval("SELECT 1")
                result["postgres_ok"] = (val == 1)
                result["messages"].append("PostgreSQL connection via asyncpg succeeded.")
            finally:
                await conn.close()
        except Exception as exc:
            result["messages"].append(f"PostgreSQL connection failed: {exc}")
    else:
        result["messages"].append("DATABASE_URL is currently using local SQLite; paste Supabase Postgres URI to switch.")

    result["success"] = bool(result["rest_ok"] and (not db_dsn.startswith("postgresql") or result["postgres_ok"]))
    return result
