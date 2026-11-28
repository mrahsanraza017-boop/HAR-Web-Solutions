import hmac
import hashlib
import logging
from typing import Dict, Any, Optional
import httpx
from app.config import settings
from app.providers.base_provider import BaseWhatsAppProvider

logger = logging.getLogger("meta_cloud_provider")

class MetaWhatsAppCloudProvider(BaseWhatsAppProvider):
    """
    Provider B: Official Meta WhatsApp Cloud API.
    Pre-configured architecture, disabled by default.
    Enables future autonomous background sending and webhook ingestion
    without requiring application rewrite.
    """

    @property
    def provider_name(self) -> str:
        return "meta_cloud_api"

    def is_enabled(self) -> bool:
        return bool(settings.META_CLOUD_API_ENABLED and settings.META_PHONE_NUMBER_ID and settings.META_ACCESS_TOKEN)

    def validate_configuration(self) -> bool:
        return bool(settings.META_PHONE_NUMBER_ID and settings.META_ACCESS_TOKEN)

    async def check_status(self) -> Dict[str, Any]:
        enabled = self.is_enabled()
        return {
            "provider": self.provider_name,
            "is_active": enabled,
            "is_healthy": enabled,
            "phone_number_id_configured": bool(settings.META_PHONE_NUMBER_ID),
            "access_token_configured": bool(settings.META_ACCESS_TOKEN),
            "api_version": settings.META_API_VERSION,
            "mode": "Official Meta Graph API (Autonomous Background Dispatch)"
        }

    def get_connection_info(self) -> Dict[str, Any]:
        token = settings.META_ACCESS_TOKEN or ""
        masked_token = token[:4] + "*" * (len(token) - 8) + token[-4:] if len(token) > 8 else ("Set" if token else "Not Set")
        return {
            "provider": self.provider_name,
            "enabled": self.is_enabled(),
            "phone_number_id": settings.META_PHONE_NUMBER_ID or "Not Configured",
            "access_token_masked": masked_token,
            "api_version": settings.META_API_VERSION
        }

    def verify_webhook_signature(self, raw_body: bytes, signature_header: Optional[str]) -> bool:
        """
        Verifies Meta X-Hub-Signature-256 header against META_WEBHOOK_APP_SECRET.
        Prevents unauthorized webhook event injection.
        """
        app_secret = settings.META_WEBHOOK_APP_SECRET
        if not app_secret or not signature_header:
            return False

        if not signature_header.startswith("sha256="):
            return False

        expected_sig = signature_header.split("sha256=", 1)[1]
        h = hmac.new(app_secret.encode("utf-8"), raw_body, hashlib.sha256)
        return hmac.compare_digest(h.hexdigest(), expected_sig)

    async def send_message(
        self,
        phone_e164: str,
        message_text: str,
        template_name: Optional[str] = None,
        template_params: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Sends message via Meta Cloud API endpoint."""
        if not self.is_enabled():
            return {
                "success": False,
                "provider": self.provider_name,
                "error": "Meta WhatsApp Cloud API is currently disabled in settings.",
                "message_id": None
            }

        digits = phone_e164.replace("+", "").strip()
        endpoint = f"https://graph.facebook.com/{settings.META_API_VERSION}/{settings.META_PHONE_NUMBER_ID}/messages"
        headers = {
            "Authorization": f"Bearer {settings.META_ACCESS_TOKEN}",
            "Content-Type": "application/json"
        }

        if template_name:
            payload = {
                "messaging_product": "whatsapp",
                "to": digits,
                "type": "template",
                "template": {
                    "name": template_name,
                    "language": {"code": "en_US"},
                    "components": template_params.get("components", []) if template_params else []
                }
            }
        else:
            payload = {
                "messaging_product": "whatsapp",
                "to": digits,
                "type": "text",
                "text": {"body": message_text}
            }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(endpoint, headers=headers, json=payload)
                if resp.status_code in [200, 201]:
                    data = resp.json()
                    msg_id = data.get("messages", [{}])[0].get("id")
                    return {
                        "success": True,
                        "provider": self.provider_name,
                        "message_id": msg_id,
                        "error": None
                    }
                else:
                    return {
                        "success": False,
                        "provider": self.provider_name,
                        "error": f"Meta API HTTP {resp.status_code}: {resp.text[:200]}",
                        "message_id": None
                    }
        except Exception as e:
            return {
                "success": False,
                "provider": self.provider_name,
                "error": str(e),
                "message_id": None
            }
