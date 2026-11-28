import pytest
from app.models import Business, VerificationEvidence
from app.services.export_service import generate_csv_bytes, generate_excel_bytes
from datetime import datetime, timezone

def test_csv_and_excel_generation():
    synthetic_biz = Business(
        id=1,
        name="Apex Quality Roofing",
        category_id="roofing",
        category_name="Roofing Companies",
        city="Houston",
        country_code="US",
        country_name="United States",
        address="102 Main St, Houston, TX",
        phone="+1 713-555-0199",
        email="info@apexroofinghouston.com",
        google_maps_url="https://maps.google.com/?cid=123",
        website_status="NO_WEBSITE",
        rating=4.7,
        review_count=35,
        lead_score=95,
        qualification_tier="HIGH_PRIORITY",
        is_qualified=True,
        opportunity_summary="Urgent requirement for local quote capture and SEO dominance.",
        opportunity_dossier='{"problems_faced_without_website": ["No organic Google visibility"], "recommended_features": ["Quote Form", "Gallery"], "suggested_pitch_angle": "Offer local high-conversion landing page"}',
        created_at=datetime.now(timezone.utc),
        verification_timestamp=datetime.now(timezone.utc)
    )
    
    synthetic_ev = VerificationEvidence(
        id=1,
        business_id=1,
        evidence_type="MULTI_SIGNAL_ABSENCE_CONFIRMATION",
        query_used='"Apex Quality Roofing" "Houston"',
        source_url="https://maps.google.com/?cid=123",
        finding="No independent domain found across search indices.",
        verification_result="CONFIRMED_ABSENT",
        created_at=datetime.now(timezone.utc)
    )
    synthetic_biz.evidence = [synthetic_ev]

    # Generate CSV
    csv_bytes = generate_csv_bytes([synthetic_biz])
    csv_content = csv_bytes.getvalue().decode("utf-8-sig")
    assert "Apex Quality Roofing" in csv_content
    assert "HIGH_PRIORITY" in csv_content
    assert "CONFIRMED_ABSENT" in csv_content

    # Generate Excel
    excel_bytes = generate_excel_bytes([synthetic_biz])
    assert excel_bytes.getbuffer().nbytes > 1000  # Valid XLSX binary

