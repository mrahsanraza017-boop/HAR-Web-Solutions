from app.providers.base_provider import BaseWhatsAppProvider
from app.providers.direct_wame_provider import DirectWaMeProvider
from app.providers.meta_cloud_provider import MetaWhatsAppCloudProvider
from app.config import settings

direct_wame_provider = DirectWaMeProvider()
meta_cloud_provider = MetaWhatsAppCloudProvider()

def get_active_provider(override_name: str = None) -> BaseWhatsAppProvider:
    name = override_name or settings.DEFAULT_WHATSAPP_PROVIDER
    if name == "meta_cloud_api" and settings.META_CLOUD_API_ENABLED:
        return meta_cloud_provider
    return direct_wame_provider
