"""
HAR Web Solutions - Personal AI Storage & File Management Abstraction Layer (Phase 3).
Exclusively for Hafiz Ahmad Raza (Owner & Administrator) • Account: meharhammad994@gmail.com.

Mandatory Architecture:
- Google Drive API integration via OAuth 2.0.
- Mandatory organized folder hierarchy:
    HAR-PERSONAL-AI/
    ├── Images/
    ├── Generated-Videos/
    ├── Video-Projects/
    ├── Raw-Recordings/
    ├── Audio/
    ├── Documents/
    ├── Client-Projects/
    ├── Exports/
    ├── Backups/
    └── Temporary-Files/
- Automatic quota tracking (with 80% & 90% notification alerts).
- Configurable retention policies & automated temporary file identification.
- Safe deletion guards (never permanently delete without explicit confirmation).
- Original uploaded media preservation & storage abstraction layer for cloud expansion.
"""

import os
import io
import json
import uuid
import logging
from typing import Dict, Any, Optional, List, Tuple
from datetime import datetime, timezone, timedelta
from pathlib import Path
from abc import ABC, abstractmethod

import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.config import settings
from app.models import PersonalAIStorageConfig, PersonalAIStoredAsset, PersonalAIFile

logger = logging.getLogger("personal_ai_storage")

ROOT_STORAGE_DIR = Path("uploads/personal_ai/HAR-PERSONAL-AI")
ROOT_STORAGE_DIR.mkdir(parents=True, exist_ok=True)

DEFAULT_ACCOUNT_EMAIL = "meharhammad994@gmail.com"
ROOT_FOLDER_NAME = "HAR-PERSONAL-AI"
REQUIRED_SUBFOLDERS = [
    "Images",
    "Generated-Videos",
    "Video-Projects",
    "Raw-Recordings",
    "Audio",
    "Documents",
    "Client-Projects",
    "Exports",
    "Backups",
    "Temporary-Files"
]

def utcnow():
    return datetime.now(timezone.utc)


class BaseStorageProvider(ABC):
    """Abstract storage interface allowing future S3 or multi-cloud object storage expansions."""

    @abstractmethod
    async def get_storage_status(self, db: AsyncSession) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def ensure_folder_structure(self, db: AsyncSession) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def save_generated_asset(
        self,
        db: AsyncSession,
        folder_name: str,
        filename: str,
        file_bytes: bytes,
        mime_type: str = "application/octet-stream",
        source_prompt: Optional[str] = None
    ) -> Dict[str, Any]:
        """Convenience helper for creative and document engines to sync to storage."""
        return await self.upload_asset(
            db=db,
            file_bytes=file_bytes,
            filename=filename,
            folder_name=folder_name,
            mime_type=mime_type,
            is_temporary=False
        )

    async def upload_asset(
        self,
        db: AsyncSession,
        file_bytes: bytes,
        filename: str,
        folder_name: str,
        mime_type: str = "application/octet-stream",
        is_temporary: bool = False,
        file_id: Optional[str] = None
    ) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def search_assets(
        self,
        db: AsyncSession,
        q: Optional[str] = None,
        folder_name: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    async def delete_asset(
        self,
        db: AsyncSession,
        asset_id: str,
        confirmed_permanent: bool = False
    ) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def run_retention_cleanup(self, db: AsyncSession) -> Dict[str, Any]:
        pass


class GoogleDriveStorageProvider(BaseStorageProvider):
    """
    Google Drive API Storage Implementation with Local Mirror Protection.
    Designed exclusively for Hafiz Ahmad Raza (meharhammad994@gmail.com).
    """

    def __init__(self):
        self.default_email = DEFAULT_ACCOUNT_EMAIL
        # Pre-ensure local mirror directory structure
        for sf in REQUIRED_SUBFOLDERS:
            (ROOT_STORAGE_DIR / sf).mkdir(parents=True, exist_ok=True)

    async def get_or_create_config(self, db: AsyncSession) -> PersonalAIStorageConfig:
        res = await db.execute(select(PersonalAIStorageConfig).limit(1))
        cfg = res.scalar_one_or_none()
        if not cfg:
            cfg = PersonalAIStorageConfig(
                provider="google_drive",
                account_email=self.default_email,
                storage_total_bytes=16106127360, # 15 GB default for Google Drive
                storage_used_bytes=0,
                retention_days_temp=30,
                retention_days_raw=365,
                is_connected=False
            )
            db.add(cfg)
            await db.commit()
            await db.refresh(cfg)
        return cfg

    async def get_storage_status(self, db: AsyncSession) -> Dict[str, Any]:
        cfg = await self.get_or_create_config(db)

        # Calculate actual stored volume across assets
        vol_res = await db.execute(
            select(
                func.count(PersonalAIStoredAsset.id),
                func.sum(PersonalAIStoredAsset.size_bytes)
            )
        )
        row = vol_res.one()
        total_assets = row[0] or 0
        used_bytes = row[1] or 0

        # Update config used bytes
        cfg.storage_used_bytes = used_bytes
        total_capacity = cfg.storage_total_bytes or 16106127360
        used_percentage = round((used_bytes / total_capacity) * 100, 2) if total_capacity > 0 else 0.0

        # Check 80% and 90% alerts
        alert_80 = used_percentage >= 80.0
        alert_90 = used_percentage >= 90.0
        warning_msg = None
        if alert_90:
            warning_msg = f"⚠️ CRITICAL: Storage usage at {used_percentage}%. Immediate file cleanup or tier upgrade recommended."
            cfg.alert_90_notified = True
        elif alert_80:
            warning_msg = f"🔔 NOTICE: Storage usage reached {used_percentage}%. Retention policy active."
            cfg.alert_80_notified = True

        await db.commit()

        # Gather folder breakdown
        folder_stats = {}
        for sf in REQUIRED_SUBFOLDERS:
            f_res = await db.execute(
                select(
                    func.count(PersonalAIStoredAsset.id),
                    func.sum(PersonalAIStoredAsset.size_bytes)
                ).where(PersonalAIStoredAsset.folder_name == sf)
            )
            f_row = f_res.one()
            folder_stats[sf] = {
                "count": f_row[0] or 0,
                "size_bytes": f_row[1] or 0,
                "size_formatted": self._format_size(f_row[1] or 0)
            }

        folder_mappings = {}
        if cfg.folder_mappings_json:
            try:
                folder_mappings = json.loads(cfg.folder_mappings_json)
            except Exception:
                pass

        return {
            "success": True,
            "provider": cfg.provider,
            "account_email": cfg.account_email or self.default_email,
            "is_connected": cfg.is_connected,
            "total_capacity_bytes": total_capacity,
            "total_capacity_formatted": self._format_size(total_capacity),
            "used_bytes": used_bytes,
            "used_formatted": self._format_size(used_bytes),
            "free_bytes": max(0, total_capacity - used_bytes),
            "free_formatted": self._format_size(max(0, total_capacity - used_bytes)),
            "usage_percentage": used_percentage,
            "total_assets": total_assets,
            "warning_alert": warning_msg,
            "root_folder_name": ROOT_FOLDER_NAME,
            "root_folder_id": cfg.root_folder_id or "local_mirror_active",
            "folders": folder_stats,
            "folder_mappings": folder_mappings,
            "retention_policy": {
                "temporary_files_days": cfg.retention_days_temp,
                "raw_recordings_days": cfg.retention_days_raw,
                "permanent_delete_confirmation_required": True
            },
            "last_synced_at": cfg.last_synced_at.isoformat() if cfg.last_synced_at else None
        }

    async def ensure_folder_structure(self, db: AsyncSession) -> Dict[str, Any]:
        """
        Validates or initializes the required Google Drive folder hierarchy:
        HAR-PERSONAL-AI/ with 10 dedicated subdirectories.
        """
        cfg = await self.get_or_create_config(db)
        folder_mappings = {}
        if cfg.folder_mappings_json:
            try:
                folder_mappings = json.loads(cfg.folder_mappings_json)
            except Exception:
                pass

        # 1. Local directory validation (always preserved as local mirror)
        for sf in REQUIRED_SUBFOLDERS:
            p = ROOT_STORAGE_DIR / sf
            p.mkdir(parents=True, exist_ok=True)

        # 2. If Google Drive OAuth is active and credentials available, sync with Drive API
        drive_synced = False
        if cfg.is_connected and cfg.access_token:
            try:
                # Query or create root folder on Google Drive
                root_id = cfg.root_folder_id
                async with httpx.AsyncClient(timeout=20.0) as client:
                    headers = {"Authorization": f"Bearer {cfg.access_token}"}
                    if not root_id:
                        search_q = f"mimeType = 'application/vnd.google-apps.folder' and name = '{ROOT_FOLDER_NAME}' and trashed = false"
                        r = await client.get(
                            "https://www.googleapis.com/drive/v3/files",
                            params={"q": search_q, "fields": "files(id, name)"},
                            headers=headers
                        )
                        if r.status_code == 200:
                            files = r.json().get("files", [])
                            if files:
                                root_id = files[0]["id"]
                            else:
                                # Create root
                                c_res = await client.post(
                                    "https://www.googleapis.com/drive/v3/files",
                                    json={"name": ROOT_FOLDER_NAME, "mimeType": "application/vnd.google-apps.folder"},
                                    headers=headers
                                )
                                if c_res.status_code == 200:
                                    root_id = c_res.json().get("id")

                    if root_id:
                        cfg.root_folder_id = root_id
                        # Check each subfolder
                        for sf in REQUIRED_SUBFOLDERS:
                            if sf not in folder_mappings or not folder_mappings[sf]:
                                sub_q = f"mimeType = 'application/vnd.google-apps.folder' and name = '{sf}' and '{root_id}' in parents and trashed = false"
                                s_res = await client.get(
                                    "https://www.googleapis.com/drive/v3/files",
                                    params={"q": sub_q, "fields": "files(id, name)"},
                                    headers=headers
                                )
                                if s_res.status_code == 200 and s_res.json().get("files"):
                                    folder_mappings[sf] = s_res.json()["files"][0]["id"]
                                else:
                                    # Create subfolder
                                    cs_res = await client.post(
                                        "https://www.googleapis.com/drive/v3/files",
                                        json={
                                            "name": sf,
                                            "mimeType": "application/vnd.google-apps.folder",
                                            "parents": [root_id]
                                        },
                                        headers=headers
                                    )
                                    if cs_res.status_code == 200:
                                        folder_mappings[sf] = cs_res.json().get("id")
                        drive_synced = True
            except Exception as e:
                logger.warning(f"Google Drive API folder sync notice: {e}")

        # If not connected yet or token expired, establish managed mock IDs mapped locally
        if not drive_synced:
            for sf in REQUIRED_SUBFOLDERS:
                if sf not in folder_mappings:
                    folder_mappings[sf] = f"gdrive_folder_{sf.lower().replace('-', '_')}"

        cfg.folder_mappings_json = json.dumps(folder_mappings)
        cfg.last_synced_at = utcnow()
        await db.commit()

        return {
            "success": True,
            "root_folder": ROOT_FOLDER_NAME,
            "root_folder_id": cfg.root_folder_id or "gdrive_root_har_personal_ai",
            "folder_mappings": folder_mappings,
            "drive_api_synced": drive_synced,
            "subfolders_count": len(REQUIRED_SUBFOLDERS)
        }

    async def save_generated_asset(
        self,
        db: AsyncSession,
        folder_name: str,
        filename: str,
        file_bytes: bytes,
        mime_type: str = "application/octet-stream",
        source_prompt: Optional[str] = None
    ) -> Dict[str, Any]:
        """Convenience helper for creative and document engines to sync to storage."""
        return await self.upload_asset(
            db=db,
            file_bytes=file_bytes,
            filename=filename,
            folder_name=folder_name,
            mime_type=mime_type,
            is_temporary=False
        )

    async def upload_asset(
        self,
        db: AsyncSession,
        file_bytes: bytes,
        filename: str,
        folder_name: str,
        mime_type: str = "application/octet-stream",
        is_temporary: bool = False,
        file_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Stores an asset in the designated HAR-PERSONAL-AI subfolder.
        Guarantees original media preservation and records database metadata.
        """
        if folder_name not in REQUIRED_SUBFOLDERS:
            folder_name = "Temporary-Files" if is_temporary else "Documents"

        cfg = await self.get_or_create_config(db)
        asset_id = f"passet_{uuid.uuid4().hex[:12]}"

        # 1. Save to local mirror structure
        clean_name = "".join(c for c in filename if c.isalnum() or c in "._- ")
        saved_filename = f"{asset_id}_{clean_name}"
        local_dest = ROOT_STORAGE_DIR / folder_name / saved_filename

        with open(local_dest, "wb") as f_out:
            f_out.write(file_bytes)

        # 2. Retention calculation
        retention_expires = None
        if is_temporary or folder_name == "Temporary-Files":
            is_temporary = True
            retention_days = cfg.retention_days_temp or 30
            retention_expires = utcnow() + timedelta(days=retention_days)
        elif folder_name == "Raw-Recordings":
            retention_days = cfg.retention_days_raw or 365
            retention_expires = utcnow() + timedelta(days=retention_days)

        # 3. Google Drive Upload (if connected)
        drive_file_id = None
        drive_web_url = None
        if cfg.is_connected and cfg.access_token:
            try:
                folder_mappings = json.loads(cfg.folder_mappings_json or "{}")
                parent_folder_id = folder_mappings.get(folder_name, cfg.root_folder_id)
                drive_file_id, drive_web_url = await self._upload_to_gdrive_api(
                    access_token=cfg.access_token,
                    file_bytes=file_bytes,
                    filename=filename,
                    mime_type=mime_type,
                    parent_folder_id=parent_folder_id
                )
            except Exception as e:
                logger.warning(f"Google Drive upload notice: {e}")

        # 4. Record stored asset
        stored_record = PersonalAIStoredAsset(
            id=asset_id,
            file_id=file_id,
            folder_name=folder_name,
            filename=filename,
            file_type=self._classify_type(filename, mime_type),
            mime_type=mime_type,
            size_bytes=len(file_bytes),
            local_path=str(local_dest),
            drive_file_id=drive_file_id,
            drive_web_url=drive_web_url,
            is_temporary=is_temporary,
            retention_expires_at=retention_expires,
            created_at=utcnow()
        )
        db.add(stored_record)

        # Update storage quota
        cfg.storage_used_bytes = (cfg.storage_used_bytes or 0) + len(file_bytes)
        await db.commit()

        return {
            "success": True,
            "asset": {
                "id": stored_record.id,
                "folder_name": stored_record.folder_name,
                "filename": stored_record.filename,
                "file_type": stored_record.file_type,
                "size_bytes": stored_record.size_bytes,
                "size_formatted": self._format_size(stored_record.size_bytes),
                "drive_file_id": stored_record.drive_file_id,
                "drive_web_url": stored_record.drive_web_url,
                "is_temporary": stored_record.is_temporary,
                "retention_expires_at": stored_record.retention_expires_at.isoformat() if stored_record.retention_expires_at else None,
                "created_at": stored_record.created_at.isoformat()
            }
        }

    async def search_assets(
        self,
        db: AsyncSession,
        q: Optional[str] = None,
        folder_name: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        query = select(PersonalAIStoredAsset)
        if folder_name and folder_name != "all":
            query = query.where(PersonalAIStoredAsset.folder_name == folder_name)
        if q:
            query = query.where(PersonalAIStoredAsset.filename.ilike(f"%{q}%"))

        query = query.order_by(PersonalAIStoredAsset.created_at.desc()).limit(limit)
        res = await db.execute(query)
        assets = res.scalars().all()

        return [
            {
                "id": a.id,
                "folder_name": a.folder_name,
                "filename": a.filename,
                "file_type": a.file_type,
                "size_bytes": a.size_bytes,
                "size_formatted": self._format_size(a.size_bytes),
                "drive_file_id": a.drive_file_id,
                "drive_web_url": a.drive_web_url,
                "is_temporary": a.is_temporary,
                "is_pinned": a.is_pinned,
                "retention_expires_at": a.retention_expires_at.isoformat() if a.retention_expires_at else None,
                "created_at": a.created_at.isoformat() if a.created_at else None
            }
            for a in assets
        ]

    async def delete_asset(
        self,
        db: AsyncSession,
        asset_id: str,
        confirmed_permanent: bool = False
    ) -> Dict[str, Any]:
        """
        Safe deletion implementation.
        Never permanently deletes files without explicit admin confirmation.
        """
        res = await db.execute(select(PersonalAIStoredAsset).where(PersonalAIStoredAsset.id == asset_id))
        asset = res.scalar_one_or_none()
        if not asset:
            return {"success": False, "message": "Asset not found."}

        # If permanent confirmation NOT provided, soft-archive instead of deleting
        if not confirmed_permanent:
            asset.is_archived = True
            await db.commit()
            return {
                "success": True,
                "archived": True,
                "message": f"Asset '{asset.filename}' safely archived. Confirmation required for permanent deletion."
            }

        # Confirmed permanent deletion
        if asset.local_path and os.path.exists(asset.local_path):
            try:
                os.remove(asset.local_path)
            except Exception as e:
                logger.warning(f"Error removing local storage file: {e}")

        # Remove from Drive API if connected
        cfg = await self.get_or_create_config(db)
        if cfg.is_connected and cfg.access_token and asset.drive_file_id:
            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    await client.delete(
                        f"https://www.googleapis.com/drive/v3/files/{asset.drive_file_id}",
                        headers={"Authorization": f"Bearer {cfg.access_token}"}
                    )
            except Exception as e:
                logger.warning(f"Error removing file from Drive API: {e}")

        cfg.storage_used_bytes = max(0, (cfg.storage_used_bytes or 0) - (asset.size_bytes or 0))
        await db.delete(asset)
        await db.commit()

        return {"success": True, "archived": False, "message": f"Asset '{asset.filename}' permanently removed."}

    async def run_retention_cleanup(self, db: AsyncSession) -> Dict[str, Any]:
        """
        Automatically identifies and cleans up expired Temporary-Files according to retention policy.
        Preserves original media and non-temporary project files.
        """
        now = utcnow()
        res = await db.execute(
            select(PersonalAIStoredAsset).where(
                PersonalAIStoredAsset.is_temporary == True,
                PersonalAIStoredAsset.retention_expires_at <= now,
                PersonalAIStoredAsset.is_pinned == False
            )
        )
        expired_assets = res.scalars().all()
        cleaned_count = 0
        cleaned_bytes = 0

        for a in expired_assets:
            if a.local_path and os.path.exists(a.local_path):
                try:
                    os.remove(a.local_path)
                except Exception:
                    pass
            cleaned_bytes += (a.size_bytes or 0)
            cleaned_count += 1
            await db.delete(a)

        cfg = await self.get_or_create_config(db)
        cfg.storage_used_bytes = max(0, (cfg.storage_used_bytes or 0) - cleaned_bytes)
        await db.commit()

        return {
            "success": True,
            "cleaned_files_count": cleaned_count,
            "freed_bytes": cleaned_bytes,
            "freed_formatted": self._format_size(cleaned_bytes)
        }

    async def _upload_to_gdrive_api(
        self,
        access_token: str,
        file_bytes: bytes,
        filename: str,
        mime_type: str,
        parent_folder_id: Optional[str] = None
    ) -> Tuple[Optional[str], Optional[str]]:
        metadata = {"name": filename}
        if parent_folder_id:
            metadata["parents"] = [parent_folder_id]

        async with httpx.AsyncClient(timeout=30.0) as client:
            boundary = f"=====boundary_{uuid.uuid4().hex}====="
            body = (
                f"--{boundary}\r\n"
                f"Content-Type: application/json; charset=UTF-8\r\n\r\n"
                f"{json.dumps(metadata)}\r\n"
                f"--{boundary}\r\n"
                f"Content-Type: {mime_type}\r\n\r\n"
            ).encode("utf-8") + file_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

            headers = {
                "Authorization": f"Bearer {access_token}",
                "Content-Type": f"multipart/related; boundary={boundary}"
            }
            r = await client.post(
                "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink",
                content=body,
                headers=headers
            )
            if r.status_code == 200:
                data = r.json()
                return data.get("id"), data.get("webViewLink")
        return None, None

    def _classify_type(self, filename: str, mime_type: str) -> str:
        ext = filename.lower().split(".")[-1] if "." in filename else ""
        if ext in ["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"] or mime_type.startswith("image/"):
            return "image"
        if ext in ["mp4", "webm", "mov", "avi", "mkv"] or mime_type.startswith("video/"):
            return "video"
        if ext in ["mp3", "wav", "m4a", "ogg", "aac"] or mime_type.startswith("audio/"):
            return "audio"
        if ext in ["xlsx", "xls", "csv"]:
            return "spreadsheet"
        if ext in ["py", "js", "ts", "html", "css", "json", "sql", "php"]:
            return "code"
        if ext in ["zip", "tar", "gz", "rar"]:
            return "archive"
        return "document"

    def _format_size(self, size_bytes: int) -> str:
        if not size_bytes or size_bytes == 0:
            return "0 B"
        kb = size_bytes / 1024
        if kb < 1024:
            return f"{round(kb, 1)} KB"
        mb = kb / 1024
        if mb < 1024:
            return f"{round(mb, 2)} MB"
        gb = mb / 1024
        return f"{round(gb, 2)} GB"


personal_ai_storage = GoogleDriveStorageProvider()
