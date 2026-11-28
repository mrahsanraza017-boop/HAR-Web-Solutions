import re
from typing import Dict, Any, Optional
from urllib.parse import quote_plus
from app.providers.base_provider import BaseWhatsAppProvider

class DirectWaMeProvider(BaseWhatsAppProvider):
    """
    Provider A: Direct wa.me (Initial Active Provider).
    Zero subscription costs. Generates standard 1-click click-to-chat links.
    Never sends messages autonomously; requires explicit user approval.
    """

    @property
    def provider_name(self) -> str:
        return "direct_wame"

    def clean_phone_digits(self, phone_e164: str) -> str:
        """Strips all non-digit characters for standard wa.me format."""
        return re.sub(r"\D", "", phone_e164 or "")

    def generate_chat_link(self, phone_e164: str, message_text: str) -> str:
        """
        Constructs standard WhatsApp click-to-chat URL.
        Fully URL-encodes message text for cross-platform reliability on
        WhatsApp Web, Desktop, iOS, and Android.
        """
        digits = self.clean_phone_digits(phone_e164)
        if not digits:
            return ""
        encoded = quote_plus(message_text.strip())
        return f"https://wa.me/{digits}?text={encoded}"

    async def send_message(
        self,
        phone_e164: str,
        message_text: str,
        template_name: Optional[str] = None,
        template_params: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        In Direct wa.me mode, "sending" prepares the official wa.me chat link
        for user review and manual dispatch.
        """
        digits = self.clean_phone_digits(phone_e164)
        if not digits:
            return {
                "success": False,
                "provider": self.provider_name,
                "error": "Missing or invalid phone digits for wa.me link generation",
                "wa_link": None
            }

        chat_link = self.generate_chat_link(phone_e164, message_text)
        return {
            "success": True,
            "provider": self.provider_name,
            "message_id": f"wame_{digits}",
            "status": "PENDING_MANUAL_SEND",
            "auto_transmitted": False,
            "wa_link": chat_link,
            "error": None
        }

    async def check_status(self) -> Dict[str, Any]:
        return {
            "provider": self.provider_name,
            "is_active": True,
            "is_healthy": True,
            "mode": "Client-Assisted (Direct wa.me 1-Click Link)",
            "requires_user_approval": True,
            "cost": "$0.00 (Zero subscription cost)"
        }

    def validate_configuration(self) -> bool:
        return True

    def get_connection_info(self) -> Dict[str, Any]:
        return {
            "provider": self.provider_name,
            "enabled": True,
            "type": "Click-to-chat URL generator",
            "supports_desktop": True,
            "supports_mobile": True
        }

