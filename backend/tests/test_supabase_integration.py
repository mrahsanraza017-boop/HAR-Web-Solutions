"""Tests for Supabase URL normalization, Storage helper, and public/settings endpoints."""

import asyncio
from unittest.mock import AsyncMock, MagicMock, patch
from fastapi.testclient import TestClient

from app.config import normalize_database_url, settings
from app.main import app
from app.services.supabase_storage import normalize_supabase_url, upload_to_supabase_storage


def test_normalize_database_url_postgres_variants():
    assert normalize_database_url("postgres://user:pass@db.example.supabase.co:5432/postgres") == (
        "postgresql+asyncpg://user:pass@db.example.supabase.co:5432/postgres"
    )
    assert normalize_database_url(
        "postgresql://postgres.ref:pw@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"
    ) == "postgresql+asyncpg://postgres.ref:pw@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"
    assert normalize_database_url("sqlite+aiosqlite:///./leads.db") == "sqlite+aiosqlite:///./leads.db"


def test_normalize_supabase_url():
    assert normalize_supabase_url("https://vwcyffwwyzktjfojjzit.supabase.co/") == (
        "https://vwcyffwwyzktjfojjzit.supabase.co"
    )
    assert normalize_supabase_url("vwcyffwwyzktjfojjzit.supabase.co") == (
        "https://vwcyffwwyzktjfojjzit.supabase.co"
    )


def test_upload_to_supabase_storage_graceful_without_secret_key(monkeypatch):
    monkeypatch.setattr(settings, "SUPABASE_SECRET_KEY", None)
    url = asyncio.run(upload_to_supabase_storage("avatars", "client/test.png", b"png-bytes", "image/png"))
    assert url is None


def test_upload_to_supabase_storage_returns_public_url(monkeypatch):
    monkeypatch.setattr(settings, "SUPABASE_URL", "https://vwcyffwwyzktjfojjzit.supabase.co")
    monkeypatch.setattr(settings, "SUPABASE_SECRET_KEY", "sb_secret_dummy_test_key")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_client = AsyncMock()
    mock_client.post.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = None

    with patch("app.services.supabase_storage.httpx.AsyncClient", return_value=mock_client):
        url = asyncio.run(upload_to_supabase_storage("avatars", "client/avatar 1.png", b"abc", "image/png"))

    assert url == "https://vwcyffwwyzktjfojjzit.supabase.co/storage/v1/object/public/avatars/client/avatar%201.png"


def test_auth_config_and_settings_include_supabase_fields():
    with TestClient(app) as client:
        auth_cfg = client.get("/api/auth/config")
        assert auth_cfg.status_code == 200
        cfg_data = auth_cfg.json()
        assert cfg_data["supabase_url"].startswith("https://")
        assert "supabase_publishable_key" in cfg_data
        assert "supabase_configured" in cfg_data

        settings_res = client.get("/api/settings")
        assert settings_res.status_code == 200
        settings_data = settings_res.json()
        assert settings_data["supabase_url"].startswith("https://")
        assert "database_backend" in settings_data
