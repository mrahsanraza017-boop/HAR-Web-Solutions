from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from datetime import datetime

from app.database import get_db
from app.services.export_service import query_prospects_for_export, generate_csv_bytes, generate_excel_bytes

router = APIRouter(prefix="/export", tags=["Export Center"])

@router.get("/csv")
async def export_csv(
    country_code: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    tier: Optional[str] = Query(None),
    website_status: Optional[str] = Query(None),
    min_score: Optional[int] = Query(None),
    qualified_only: bool = Query(True),
    db: AsyncSession = Depends(get_db)
):
    prospects = await query_prospects_for_export(
        session=db,
        country_code=country_code,
        category_id=category_id,
        qualification_tier=tier,
        website_status=website_status,
        min_score=min_score,
        qualified_only=qualified_only
    )
    bytes_io = generate_csv_bytes(prospects)
    timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"leads_export_{timestamp_str}.csv"

    return Response(
        content=bytes_io.getvalue(),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/excel")
async def export_excel(
    country_code: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    tier: Optional[str] = Query(None),
    website_status: Optional[str] = Query(None),
    min_score: Optional[int] = Query(None),
    qualified_only: bool = Query(True),
    db: AsyncSession = Depends(get_db)
):
    prospects = await query_prospects_for_export(
        session=db,
        country_code=country_code,
        category_id=category_id,
        qualification_tier=tier,
        website_status=website_status,
        min_score=min_score,
        qualified_only=qualified_only
    )
    bytes_io = generate_excel_bytes(prospects)
    timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"leads_intelligence_report_{timestamp_str}.xlsx"

    return Response(
        content=bytes_io.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

