import json
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func

from app.config import settings
from app.models import WhatsAppLead, WhatsAppContact, WhatsAppActivityLog, WhatsAppConsentRecord
from app.services.phone_normalizer import normalize_and_validate_phone
from app.schemas import LeadSyncFilter, LeadSyncResponse

logger = logging.getLogger("sync_service")

def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)

class LeadSyncService:
    def __init__(self, api_base_url: Optional[str] = None):
        self.api_base_url = (api_base_url or settings.LEAD_GENERATOR_API_URL).rstrip("/")

    async def fetch_remote_prospects(
        self,
        filters: LeadSyncFilter,
        http_client: Optional[httpx.AsyncClient] = None
    ) -> List[Dict[str, Any]]:
        """
        Retrieves qualified prospects from Lead Generator REST endpoint (Port 8000).
        Preserves original Lead Generator data without modification.
        """
        url = f"{self.api_base_url}/prospects"
        params = {
            "qualified_only": "true",
            "page": 1,
            "page_size": min(filters.limit, 100)
        }
        if filters.country_code:
            params["country_code"] = filters.country_code
        if filters.category_id:
            params["category_id"] = filters.category_id
        if filters.min_score is not None:
            params["min_score"] = filters.min_score
        if filters.no_website_only:
            params["website_status"] = "NO_WEBSITE"

        client_to_use = http_client or httpx.AsyncClient(timeout=settings.LEAD_GENERATOR_TIMEOUT_SECONDS)
        try:
            resp = await client_to_use.get(url, params=params)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("items", [])
            else:
                logger.error(f"Lead Generator API error {resp.status_code}: {resp.text[:200]}")
                return []
        except Exception as e:
            logger.error(f"Failed to communicate with Lead Generator at {url}: {e}")
            return []
        finally:
            if not http_client:
                await client_to_use.aclose()

    async def sync_leads(
        self,
        session: AsyncSession,
        filters: LeadSyncFilter,
        http_client: Optional[httpx.AsyncClient] = None
    ) -> LeadSyncResponse:
        """
        Incrementally synchronizes qualified prospects from Lead Generator into WhatsApp Agent.
        Guarantees duplicate prevention by enforcing unique source_prospect_id constraint.
        """
        items = await self.fetch_remote_prospects(filters, http_client=http_client)
        imported_count = 0
        duplicates_skipped = 0
        errors_count = 0
        details: List[str] = []

        for item in items:
            source_id = item.get("id")
            if not source_id:
                continue

            # 1. Duplicate check by source prospect id
            stmt = select(WhatsAppLead).where(WhatsAppLead.source_prospect_id == source_id)
            existing = await session.scalar(stmt)
            if existing:
                duplicates_skipped += 1
                continue

            # 2. Extract and format phone
            raw_phone = item.get("phone") or item.get("phone_e164")
            country_code = item.get("country_code") or "US"
            phone_analysis = normalize_and_validate_phone(raw_phone, default_country=country_code)

            # Skip lead if has no valid phone or cannot be normalized
            if not phone_analysis["is_valid"] or not phone_analysis["phone_e164"]:
                errors_count += 1
                details.append(f"Skipped '{item.get('name')}': {phone_analysis['rejection_reason']}")
                continue

            # 3. Duplicate check by normalized E.164 phone
            phone_stmt = select(WhatsAppContact).where(WhatsAppContact.phone_e164 == phone_analysis["phone_e164"])
            existing_phone = await session.scalar(phone_stmt)
            if existing_phone:
                duplicates_skipped += 1
                details.append(f"Skipped '{item.get('name')}': Phone {phone_analysis['phone_e164']} already imported")
                continue

            # 4. Create WhatsAppLead
            dossier_val = item.get("opportunity_dossier")
            if isinstance(dossier_val, dict):
                dossier_str = json.dumps(dossier_val)
            else:
                dossier_str = str(dossier_val) if dossier_val else None

            lead = WhatsAppLead(
                source_prospect_id=source_id,
                business_name=item.get("name") or "Local Business",
                category_id=item.get("category_id") or "general",
                category_name=item.get("category_name") or "Local Trade",
                city=item.get("city") or "Local",
                country_code=country_code.upper(),
                country_name=item.get("country_name") or "United States",
                website_url=item.get("website_url"),
                website_status=item.get("website_status") or "NO_WEBSITE",
                lead_score=item.get("lead_score") or 0,
                qualification_tier=item.get("qualification_tier") or "MODERATE_PROSPECT",
                opportunity_summary=item.get("opportunity_summary"),
                opportunity_dossier=dossier_str,
                sync_source="lead_generator_api",
                sync_status="SYNCED",
                synced_at=utcnow()
            )
            session.add(lead)
            await session.flush()

            # 5. Create WhatsAppContact
            contact = WhatsAppContact(
                lead_id=lead.id,
                raw_phone=raw_phone or "",
                phone_e164=phone_analysis["phone_e164"],
                country_iso=phone_analysis["country_iso"],
                is_valid_format=phone_analysis["is_valid"],
                line_type=phone_analysis["line_type"],
                carrier=phone_analysis["carrier_name"],
                is_whatsapp_capable=phone_analysis["is_whatsapp_capable"],
                consent_status="UNVERIFIED",
                consent_source="google_maps_public_listing"
            )
            session.add(contact)
            await session.flush()

            # 6. Create compliance consent record
            consent = WhatsAppConsentRecord(
                contact_id=contact.id,
                phone_e164=contact.phone_e164,
                consent_type="PUBLIC_DIRECTORY_BUSINESS_LISTING",
                source="Google Maps Public Business Profile via Lead Generator",
                evidence_text=f"Discovered via public search for {lead.category_name} in {lead.city}, {lead.country_name}."
            )
            session.add(consent)

            imported_count += 1
            details.append(f"Imported '{lead.business_name}' ({contact.phone_e164}) - Line: {contact.line_type}")

        # 7. Record activity log
        log_entry = WhatsAppActivityLog(
            action_type="SYNC_BATCH",
            description=f"Synchronized {imported_count} leads from Lead Generator. Skipped {duplicates_skipped} duplicates.",
            details_json=json.dumps({
                "imported": imported_count,
                "duplicates_skipped": duplicates_skipped,
                "errors": errors_count,
                "filters": filters.model_dump()
            })
        )
        session.add(log_entry)
        await session.commit()

        return LeadSyncResponse(
            success=True,
            imported_count=imported_count,
            duplicates_skipped=duplicates_skipped,
            errors_count=errors_count,
            details=details[:25],
            synced_at=utcnow()
        )

    async def import_manual_lead(
        self,
        session: AsyncSession,
        data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Allows manual lead entry while enforcing standard phone validation."""
        raw_phone = data.get("phone") or ""
        country_code = data.get("country_code") or "US"
        phone_analysis = normalize_and_validate_phone(raw_phone, default_country=country_code)

        if not phone_analysis["is_valid"] or not phone_analysis["phone_e164"]:
            return {
                "success": False,
                "error": f"Invalid phone number: {phone_analysis['rejection_reason']}"
            }

        # Check duplicate
        phone_stmt = select(WhatsAppContact).where(WhatsAppContact.phone_e164 == phone_analysis["phone_e164"])
        existing = await session.scalar(phone_stmt)
        if existing:
            return {
                "success": False,
                "error": f"Contact with phone {phone_analysis['phone_e164']} already exists."
            }

        # Synthetic negative source ID for manual leads
        synthetic_source_id = -int(datetime.now(timezone.utc).timestamp())

        lead = WhatsAppLead(
            source_prospect_id=synthetic_source_id,
            business_name=data.get("business_name") or "Manual Lead",
            category_id=data.get("category_id") or "custom",
            category_name=data.get("category_name") or "Custom Lead",
            city=data.get("city") or "Manual",
            country_code=country_code.upper(),
            country_name=data.get("country_name") or "Manual Entry",
            website_url=data.get("website_url"),
            website_status=data.get("website_status") or "NO_WEBSITE",
            lead_score=data.get("lead_score") or 50,
            qualification_tier="MANUAL_IMPORT",
            opportunity_summary=data.get("opportunity_summary") or "Manual business import",
            sync_source="manual_entry",
            sync_status="SYNCED",
            synced_at=utcnow()
        )
        session.add(lead)
        await session.flush()

        contact = WhatsAppContact(
            lead_id=lead.id,
            raw_phone=raw_phone,
            phone_e164=phone_analysis["phone_e164"],
            country_iso=phone_analysis["country_iso"],
            is_valid_format=True,
            line_type=phone_analysis["line_type"],
            carrier=phone_analysis["carrier_name"],
            is_whatsapp_capable=phone_analysis["is_whatsapp_capable"],
            consent_status="EXPLICIT_OPT_IN" if data.get("has_consent") else "UNVERIFIED",
            consent_source="manual_dashboard_entry"
        )
        session.add(contact)
        await session.commit()

        return {
            "success": True,
            "lead_id": lead.id,
            "phone_e164": contact.phone_e164,
            "business_name": lead.business_name
        }

sync_service = LeadSyncService()
