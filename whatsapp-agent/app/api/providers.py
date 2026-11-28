from typing import Dict, Any, List
from fastapi import APIRouter
from app.providers import direct_wame_provider, meta_cloud_provider, get_active_provider

router = APIRouter(prefix="/providers", tags=["WhatsApp Providers"])

@router.get("/status")
async def get_providers_status() -> List[Dict[str, Any]]:
    """Returns real-time status and capability of all configured providers."""
    wame_status = await direct_wame_provider.check_status()
    meta_status = await meta_cloud_provider.check_status()
    return [wame_status, meta_status]

@router.get("/active")
async def get_active_provider_info():
    """Returns currently selected default provider information."""
    active = get_active_provider()
    return active.get_connection_info()
