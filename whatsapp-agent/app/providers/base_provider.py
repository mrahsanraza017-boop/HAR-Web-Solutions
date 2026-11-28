from abc import ABC, abstractmethod
from typing import Dict, Any, Optional

class BaseWhatsAppProvider(ABC):
    """
    Abstract Base Class for all WhatsApp messaging providers.
    Ensures provider-agnostic architecture across direct wa.me, Meta Cloud API, and gateways.
    """
    
    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Unique provider identifier (e.g., direct_wame, meta_cloud_api)."""
        pass

    @abstractmethod
    async def send_message(
        self,
        phone_e164: str,
        message_text: str,
        template_name: Optional[str] = None,
        template_params: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Dispatches or prepares a message.
        Returns status dictionary:
        {
            "success": bool,
            "provider": str,
            "message_id": Optional[str],
            "wa_link": Optional[str],
            "error": Optional[str]
        }
        """
        pass

    @abstractmethod
    async def check_status(self) -> Dict[str, Any]:
        """Returns provider availability and health metrics."""
        pass

    @abstractmethod
    def validate_configuration(self) -> bool:
        """Validates that necessary provider credentials and settings exist."""
        pass

    @abstractmethod
    def get_connection_info(self) -> Dict[str, Any]:
        """Returns non-sensitive provider configuration details."""
        pass
