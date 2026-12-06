import io
import csv
import json
from typing import List, Optional
from datetime import datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc
from sqlalchemy.orm import selectinload

from app.models import Business, VerificationEvidence

async def query_prospects_for_export(
    session: AsyncSession,
    country_code: Optional[str] = None,
    category_id: Optional[str] = None,
    qualification_tier: Optional[str] = None,
    website_status: Optional[str] = None,
    min_score: Optional[int] = None,
    qualified_only: bool = True
) -> List[Business]:
    query = select(Business).options(selectinload(Business.evidence)).order_by(desc(Business.lead_score), desc(Business.created_at))
    filters = []

    if qualified_only:
        filters.append(Business.is_qualified == True)
    if country_code:
        filters.append(Business.country_code == country_code.upper())
    if category_id:
        filters.append(Business.category_id == category_id)
    if qualification_tier:
        filters.append(Business.qualification_tier == qualification_tier.upper())
    if website_status:
        filters.append(Business.website_status == website_status.upper())
    if min_score is not None:
        filters.append(Business.lead_score >= min_score)

    if filters:
        query = query.where(and_(*filters))

    result = await session.execute(query)
    return result.scalars().all()

def generate_csv_bytes(businesses: List[Business]) -> io.BytesIO:
    """Generate professional CSV export with verification evidence trail"""
    output = io.StringIO()
    writer = csv.writer(output, quoting=csv.QUOTE_ALL)

    headers = [
        "ID",
        "Business Name",
        "Category",
        "City",
        "Country",
        "Address",
        "Phone Number",
        "Phone Source URL",
        "Email Address",
        "Email Source URL",
        "Google Place ID",
        "Google Maps URL",
        "Website Status",
        "Discovered Website/Social Link",
        "Lead Score",
        "Qualification Tier",
        "Google Rating",
        "Review Count",
        "Facebook URL",
        "Instagram URL",
        "LinkedIn URL",
        "Why Needs Website (AI)",
        "Key Problems Faced (AI)",
        "Recommended Features (AI)",
        "Sales Pitch Angle (AI)",
        "Verification Timestamp",
        "Evidence Trail Summary"
    ]
    writer.writerow(headers)

    for b in businesses:
        # Parse AI dossier
        opp_data = {}
        if b.opportunity_dossier:
            try:
                opp_data = json.loads(b.opportunity_dossier)
            except Exception:
                pass

        problems_str = "; ".join(opp_data.get("problems_faced_without_website", []))
        features_str = "; ".join(opp_data.get("recommended_features", []))
        pitch_str = opp_data.get("suggested_pitch_angle", "")

        # Summarize evidence
        evidence_summary = " | ".join([
            f"[{ev.evidence_type} -> {ev.verification_result}: {ev.finding[:90]}]"
            for ev in b.evidence
        ])

        writer.writerow([
            b.id,
            b.name,
            b.category_name,
            b.city,
            b.country_name,
            b.address or "",
            b.phone or "Not listed",
            b.phone_source_url or "",
            b.email or "Not listed",
            b.email_source_url or "",
            b.place_id or "",
            b.google_maps_url or "",
            b.website_status,
            b.website_url or b.facebook_url or b.instagram_url or "None",
            b.lead_score,
            b.qualification_tier,
            b.rating,
            b.review_count,
            b.facebook_url or "",
            b.instagram_url or "",
            b.linkedin_url or "",
            b.opportunity_summary or opp_data.get("why_needs_website", ""),
            problems_str,
            features_str,
            pitch_str,
            b.verification_timestamp.isoformat() if b.verification_timestamp else "",
            evidence_summary
        ])

    bytes_io = io.BytesIO()
    bytes_io.write(output.getvalue().encode("utf-8-sig"))  # UTF-8 BOM for Excel compatibility
    bytes_io.seek(0)
    return bytes_io

def generate_excel_bytes(businesses: List[Business]) -> io.BytesIO:
    """
    Generate premium multi-sheet styled Excel workbook (.xlsx).
    Sheets:
    1. Verified Prospects (Full Details)
    2. High Priority Leads (80+ score)
    3. Verification Evidence Log
    """
    wb = Workbook()
    
    # ----------------- SHEET 1: PROSPECTS -----------------
    ws1 = wb.active
    ws1.title = "Qualified Prospects"

    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
    tier_high_fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
    tier_good_fill = PatternFill(start_color="E0F2FE", end_color="E0F2FE", fill_type="solid")
    border_thin = Border(
        left=Side(style='thin', color='E2E8F0'),
        right=Side(style='thin', color='E2E8F0'),
        top=Side(style='thin', color='E2E8F0'),
        bottom=Side(style='thin', color='E2E8F0')
    )

    headers = [
        "Lead Score", "Tier", "Business Name", "Category", "City", "Country",
        "Phone", "Email", "Website Status", "Rating", "Reviews", "Google Place ID",
        "Google Maps Link", "Social Links", "AI Pitch Opportunity"
    ]
    ws1.append(headers)

    for col_num, h in enumerate(headers, 1):
        cell = ws1.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")

    for row_idx, b in enumerate(businesses, 2):
        socials = ", ".join(filter(None, [b.facebook_url, b.instagram_url, b.linkedin_url])) or "None"
        row_data = [
            b.lead_score,
            b.qualification_tier,
            b.name,
            b.category_name,
            b.city,
            b.country_name,
            b.phone or "Not listed",
            b.email or "Not listed",
            b.website_status,
            b.rating,
            b.review_count,
            b.place_id or "",
            b.google_maps_url or "",
            socials,
            b.opportunity_summary or ""
        ]
        ws1.append(row_data)

        # Apply row styling
        score_cell = ws1.cell(row=row_idx, column=1)
        score_cell.font = Font(bold=True)
        score_cell.alignment = Alignment(horizontal="center")

        tier_cell = ws1.cell(row=row_idx, column=2)
        tier_cell.alignment = Alignment(horizontal="center")
        if b.lead_score >= 80:
            tier_cell.fill = tier_high_fill
            tier_cell.font = Font(bold=True, color="166534")
        elif b.lead_score >= 60:
            tier_cell.fill = tier_good_fill
            tier_cell.font = Font(bold=True, color="075985")

        for col_num in range(1, len(headers) + 1):
            ws1.cell(row=row_idx, column=col_num).border = border_thin

    # ----------------- SHEET 2: HIGH PRIORITY -----------------
    ws2 = wb.create_sheet(title="High Priority (80+ Score)")
    ws2.append(["Score", "Business Name", "Niche", "City", "Country", "Phone", "Email", "Direct Outreach Angle"])
    for col_num in range(1, 9):
        cell = ws2.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = PatternFill(start_color="15803D", end_color="15803D", fill_type="solid")
        cell.alignment = Alignment(horizontal="center")

    high_leads = [b for b in businesses if b.lead_score >= 80]
    for r_idx, b in enumerate(high_leads, 2):
        opp_data = {}
        if b.opportunity_dossier:
            try:
                opp_data = json.loads(b.opportunity_dossier)
            except Exception:
                pass
        pitch = opp_data.get("suggested_pitch_angle") or b.opportunity_summary or ""
        ws2.append([
            b.lead_score, b.name, b.category_name, b.city, b.country_name,
            b.phone or "Not listed", b.email or "Not listed", pitch
        ])
        ws2.cell(row=r_idx, column=1).alignment = Alignment(horizontal="center")
        for c in range(1, 9):
            ws2.cell(row=r_idx, column=c).border = border_thin

    # ----------------- SHEET 3: EVIDENCE AUDIT TRAIL -----------------
    ws3 = wb.create_sheet(title="Verification Evidence Log")
    ws3.append(["Business ID", "Business Name", "Evidence Type", "Query Used", "Result", "Finding / Trace", "Source URL", "Logged Timestamp"])
    for col_num in range(1, 9):
        cell = ws3.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = PatternFill(start_color="334155", end_color="334155", fill_type="solid")

    row_ev_idx = 2
    for b in businesses:
        for ev in b.evidence:
            ws3.append([
                b.id,
                b.name,
                ev.evidence_type,
                ev.query_used or "Direct Signal",
                ev.verification_result,
                ev.finding,
                ev.source_url or "",
                ev.created_at.strftime("%Y-%m-%d %H:%M:%S") if ev.created_at else ""
            ])
            for c in range(1, 9):
                ws3.cell(row=row_ev_idx, column=c).border = border_thin
            row_ev_idx += 1

    # Auto-fit column widths
    for sheet in [ws1, ws2, ws3]:
        for col in sheet.columns:
            max_len = 0
            col_letter = get_column_letter(col[0].column)
            for cell in col:
                val_str = str(cell.value or "")
                if len(val_str) > max_len:
                    max_len = min(len(val_str), 50)
            sheet.column_dimensions[col_letter].width = max(max_len + 3, 12)

    bytes_io = io.BytesIO()
    wb.save(bytes_io)
    bytes_io.seek(0)
    return bytes_io

