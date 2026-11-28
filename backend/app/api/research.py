import json
import asyncio
from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional

from app.database import get_db, AsyncSessionLocal
from app.models import ResearchJob, ResearchLog
from app.schemas import ResearchJobConfig, ResearchJobStatus
from app.services.research_agent import research_agent

router = APIRouter(prefix="/research", tags=["Research Agent"])

@router.post("/start")
async def start_research_job(config: ResearchJobConfig):
    job_id = await research_agent.start_research(config.model_dump())
    return {
        "status": "started",
        "job_id": job_id,
        "mode": config.mode,
        "message": f"Autonomous Research Agent initiated in {config.mode} mode."
    }

@router.post("/pause")
async def pause_research_job():
    await research_agent.pause_research()
    return {"status": "paused", "job_id": research_agent.current_job_id}

@router.post("/resume")
async def resume_research_job():
    await research_agent.resume_research()
    return {"status": "resumed", "job_id": research_agent.current_job_id}

@router.post("/stop")
async def stop_research_job():
    await research_agent.stop_research()
    return {"status": "stopped", "job_id": research_agent.current_job_id}

@router.get("/status", response_model=ResearchJobStatus)
async def get_agent_status(db: AsyncSession = Depends(get_db)):
    status_str = research_agent.get_status()
    job_id = research_agent.current_job_id
    
    if job_id:
        job = await db.get(ResearchJob, job_id)
        if job:
            return ResearchJobStatus(
                id=job.id,
                status=status_str,
                mode=job.mode,
                target_countries=json.loads(job.target_countries) if job.target_countries else [],
                target_categories=json.loads(job.target_categories) if job.target_categories else [],
                discovered_count=job.discovered_count,
                verified_no_website_count=job.verified_no_website_count,
                social_only_count=job.social_only_count,
                website_found_count=job.website_found_count,
                uncertain_count=job.uncertain_count,
                duplicates_skipped_count=job.duplicates_skipped_count,
                current_country=job.current_country,
                current_city=job.current_city,
                current_category=job.current_category,
                current_activity=job.current_activity,
                start_time=job.start_time,
                end_time=job.end_time,
                error_message=job.error_message
            )

    return ResearchJobStatus(
        id=None,
        status=status_str,
        mode="UNLIMITED",
        target_countries=["US", "UK", "AU", "DE", "UAE"],
        target_categories=[],
        discovered_count=0,
        verified_no_website_count=0,
        social_only_count=0,
        website_found_count=0,
        uncertain_count=0,
        duplicates_skipped_count=0,
        current_country=None,
        current_city=None,
        current_category=None,
        current_activity="Agent is waiting for instructions."
    )

@router.get("/events")
async def sse_stream():
    """
    Server-Sent Events endpoint streaming real-time research updates, progress, and logs to UI
    """
    q = research_agent.subscribe_events()

    async def event_generator():
        try:
            # Send initial ping
            yield f"event: connected\ndata: {json.dumps({'status': research_agent.get_status()})}\n\n"
            while True:
                try:
                    payload = await asyncio.wait_for(q.get(), timeout=20.0)
                    evt = payload.get("event", "message")
                    data_str = json.dumps(payload.get("data", {}))
                    yield f"event: {evt}\ndata: {data_str}\n\n"
                except asyncio.TimeoutError:
                    # Heartbeat
                    yield f"event: ping\ndata: {json.dumps({'status': research_agent.get_status()})}\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            research_agent.unsubscribe_events(q)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

@router.get("/logs", response_model=List[dict])
async def get_recent_logs(limit: int = Query(50, ge=1, le=200), db: AsyncSession = Depends(get_db)):
    query = select(ResearchLog).order_by(desc(ResearchLog.timestamp)).limit(limit)
    res = await db.execute(query)
    logs = res.scalars().all()
    return [
        {
            "id": l.id,
            "job_id": l.job_id,
            "level": l.level,
            "message": l.message,
            "timestamp": l.timestamp.isoformat() if l.timestamp else ""
        }
        for l in logs
    ]

@router.get("/jobs", response_model=List[dict])
async def list_jobs(db: AsyncSession = Depends(get_db)):
    query = select(ResearchJob).order_by(desc(ResearchJob.start_time)).limit(20)
    res = await db.execute(query)
    jobs = res.scalars().all()
    return [
        {
            "id": j.id,
            "status": j.status,
            "mode": j.mode,
            "discovered_count": j.discovered_count,
            "verified_no_website_count": j.verified_no_website_count,
            "social_only_count": j.social_only_count,
            "duplicates_skipped_count": j.duplicates_skipped_count,
            "start_time": j.start_time.isoformat() if j.start_time else "",
            "end_time": j.end_time.isoformat() if j.end_time else ""
        }
        for j in jobs
    ]

