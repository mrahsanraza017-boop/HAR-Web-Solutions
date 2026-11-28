"""
Phase 9: Universal File Creator Service
Allows the owner (Hafiz Ahmad Raza) to generate, customize, preview, and export:
1. Documents: High-impact PDF business reports, DOCX client contracts, Markdown executive briefs.
2. Presentations: Multi-slide pitch decks, capability showcases, slide visualizers with speaker notes.
3. Spreadsheets: XLSX & CSV financial models, client pricing calculators, lead scoring grids.
4. Code Files: Production-ready Python, JavaScript, HTML/CSS, and SQL scripts.

MANDATORY ARCHITECTURAL ENFORCEMENT:
Gemini and Groq are used EXCLUSIVELY as the AI Brain to think, research, structure, write,
and format content. Creative media synthesis is never billed to Brain keys.
Exports are rendered natively via ReportLab, python-docx, openpyxl, and Python standard libraries.
"""

import os
import json
import uuid
import csv
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional, Tuple
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import PersonalAIGeneratedFile, utcnow
from app.services.personal_ai_brain import personal_ai_brain
from app.services.personal_ai_storage import personal_ai_storage

logger = logging.getLogger("personal_ai_file_creator")

BASE_DOC_DIR = os.path.join("uploads", "personal_ai", "documents")
os.makedirs(BASE_DOC_DIR, exist_ok=True)

# -------------------------------------------------------------------------
# PROFESSIONAL TEMPLATES
# -------------------------------------------------------------------------
PRESET_TEMPLATES = [
    {
        "id": "tpl_doc_proposal",
        "file_type": "document",
        "format": "pdf",
        "title": "Enterprise Client Proposal & SLA",
        "category": "Client Proposals",
        "description": "High-ticket enterprise web engineering proposal with scope, milestone pricing, deliverables, and SLA guarantee.",
        "prompt": "Create an executive enterprise client proposal for a modern digital platform rebuild valued at $18,500. Include executive summary, proposed architecture, milestone breakdown with deliverables, security and hosting specs, and SLA terms for HAR Web Solutions."
    },
    {
        "id": "tpl_doc_audit",
        "file_type": "document",
        "format": "pdf",
        "title": "Website Audit & SEO Performance Dossier",
        "category": "Audit Reports",
        "description": "Comprehensive client website diagnosis covering Core Web Vitals, speed bottlenecks, mobile responsiveness, and revenue opportunities.",
        "prompt": "Create a detailed technical and UX audit report for an e-commerce brand experiencing slow mobile load times. Detail PageSpeed metrics, LCP fixes, conversion bottlenecks, and a 4-week modernization action plan."
    },
    {
        "id": "tpl_pres_pitch",
        "file_type": "presentation",
        "format": "pptx_slides",
        "title": "HAR Web Solutions Agency Pitch Deck (10 Slides)",
        "category": "Pitch Decks",
        "description": "Compelling 10-slide keynote presentation showcasing AI-driven software architecture, client case studies, and proprietary ROI models.",
        "prompt": "Create a high-converting 10-slide agency capabilities pitch deck for HAR Web Solutions targeting mid-market enterprises. Each slide must have a powerful title, 3-4 structured bullet points, key metric callout, and speaker notes."
    },
    {
        "id": "tpl_pres_ai_roadmap",
        "file_type": "presentation",
        "format": "pptx_slides",
        "title": "Enterprise AI Transformation Roadmap",
        "category": "Strategy Keynotes",
        "description": "Executive presentation outlining enterprise AI adoption, private models, data governance, and automated workflow integration.",
        "prompt": "Create an 8-slide strategic presentation on implementing private enterprise AI assistants and workflow automation while ensuring zero data leakage and measurable productivity gains."
    },
    {
        "id": "tpl_sheet_financial",
        "file_type": "spreadsheet",
        "format": "xlsx",
        "title": "Agency Annual Financial Model & Cash Flow",
        "category": "Financial Models",
        "description": "Full-year agency financial spreadsheet detailing MRR, retainer contracts, operational overhead, cloud infrastructure costs, and net margin.",
        "prompt": "Generate a comprehensive agency financial model spreadsheet with 12 monthly columns, revenue streams (retainers, one-off projects, AI subscriptions), cost of goods sold, server expenses, and gross/net profit margins."
    },
    {
        "id": "tpl_sheet_pricing",
        "file_type": "spreadsheet",
        "format": "xlsx",
        "title": "Client Tiered Pricing & Margin Calculator",
        "category": "Pricing Calculators",
        "description": "Dynamic pricing grid comparing Starter, Growth, and Enterprise service tiers with margin formulas and deliverables.",
        "prompt": "Generate a client service pricing matrix with 3 tiers (Starter, Growth, Enterprise), listing 15 feature deliverables, developer hours required, markup percentages, and final recommended quote."
    },
    {
        "id": "tpl_code_fastapi",
        "file_type": "code",
        "format": "python",
        "title": "Production-Ready FastAPI Microservice Boilerplate",
        "category": "Backend Engineering",
        "description": "Asynchronous REST API scaffold with SQLAlchemy 2.0, Pydantic v2 schemas, JWT auth, rate limiting, and OpenAPI docs.",
        "prompt": "Write a clean, modular Python FastAPI microservice boilerplate implementing async database sessions, dependency injection, structured Pydantic models, custom error handlers, and health-check endpoints."
    },
    {
        "id": "tpl_code_pipeline",
        "file_type": "code",
        "format": "python",
        "title": "High-Throughput Lead Enrichment & Verification Pipeline",
        "category": "Automation Scripts",
        "description": "Asynchronous Python pipeline for validating company websites, DNS MX records, phone carrier classification, and lead scoring.",
        "prompt": "Write an asynchronous Python pipeline script using httpx and asyncio to concurrently verify 100 business websites, check SSL cert validity, extract meta tags, and compute a qualification score."
    }
]


class PersonalAIFileCreatorService:
    """Orchestrates AI generation, template matching, editing, and multi-format rendering."""

    def get_templates(self) -> List[Dict[str, Any]]:
        """Returns the list of ready-to-use professional templates."""
        return PRESET_TEMPLATES

    async def list_files(
        self,
        db: AsyncSession,
        file_type: Optional[str] = None,
        category: Optional[str] = None,
        query: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """Lists generated files with optional filtering."""
        stmt = select(PersonalAIGeneratedFile).order_by(desc(PersonalAIGeneratedFile.updated_at))
        if file_type and file_type != "all":
            stmt = stmt.where(PersonalAIGeneratedFile.file_type == file_type)
        if category and category != "all":
            stmt = stmt.where(PersonalAIGeneratedFile.category == category)
        
        res = await db.execute(stmt.limit(limit))
        files = res.scalars().all()

        results = []
        for f in files:
            if query and query.strip().lower() not in f.title.lower() and query.strip().lower() not in (f.category or "").lower():
                continue
            meta = {}
            if f.metadata_json:
                try:
                    meta = json.loads(f.metadata_json)
                except Exception:
                    pass

            results.append({
                "id": f.id,
                "title": f.title,
                "file_type": f.file_type,
                "format": f.format,
                "category": f.category,
                "word_count": len(f.content.split()) if f.content else 0,
                "slides_count": len(meta.get("slides", [])) if f.file_type == "presentation" else 0,
                "rows_count": len(meta.get("rows", [])) if f.file_type == "spreadsheet" else 0,
                "exported_url": f.exported_url,
                "export_format": f.export_format,
                "storage_asset_id": f.storage_asset_id,
                "ai_prompt": f.ai_prompt,
                "ai_model_used": f.ai_model_used,
                "template_id": f.template_id,
                "created_at": f.created_at.isoformat() if f.created_at else None,
                "updated_at": f.updated_at.isoformat() if f.updated_at else None,
            })
        return results

    async def get_file(self, db: AsyncSession, file_id: str) -> Optional[Dict[str, Any]]:
        """Fetches full file record with content and parsed metadata."""
        stmt = select(PersonalAIGeneratedFile).where(PersonalAIGeneratedFile.id == file_id)
        res = await db.execute(stmt)
        f = res.scalar_one_or_none()
        if not f:
            return None

        meta = {}
        if f.metadata_json:
            try:
                meta = json.loads(f.metadata_json)
            except Exception:
                meta = {}

        return {
            "id": f.id,
            "title": f.title,
            "file_type": f.file_type,
            "format": f.format,
            "category": f.category,
            "content": f.content,
            "metadata": meta,
            "exported_url": f.exported_url,
            "export_format": f.export_format,
            "storage_asset_id": f.storage_asset_id,
            "ai_prompt": f.ai_prompt,
            "ai_model_used": f.ai_model_used,
            "template_id": f.template_id,
            "created_at": f.created_at.isoformat() if f.created_at else None,
            "updated_at": f.updated_at.isoformat() if f.updated_at else None,
        }

    async def create_or_generate_file(
        self,
        db: AsyncSession,
        prompt: Optional[str],
        file_type: str = "document",
        format_type: str = "pdf",
        title: Optional[str] = None,
        category: Optional[str] = None,
        template_id: Optional[str] = None,
        initial_content: Optional[str] = None,
        preferred_provider: str = "gemini"
    ) -> Dict[str, Any]:
        """
        Uses Gemini or Groq Brain to reason, structure, and generate high-grade content
        for documents, presentation decks, spreadsheets, or code.
        """
        file_id = f"{file_type[:4]}_{uuid.uuid4().hex[:10]}"
        final_title = title or f"New {file_type.capitalize()}"
        final_category = category or "General"
        metadata: Dict[str, Any] = {}
        content_text = initial_content or ""
        model_used = "Manual Entry"

        # Apply template preset if selected
        if template_id:
            tpl = next((t for t in PRESET_TEMPLATES if t["id"] == template_id), None)
            if tpl:
                final_title = title or tpl["title"]
                final_category = category or tpl["category"]
                file_type = tpl["file_type"]
                format_type = tpl["format"]
                if not prompt:
                    prompt = tpl["prompt"]

        # If an AI prompt is provided, run generation via AI Brain
        if prompt and prompt.strip():
            logger.info(f"Generating {file_type} via AI Brain ({preferred_provider}): '{prompt[:60]}...'")
            groq_key, gemini_key = await personal_ai_brain._resolve_brain_keys(db)

            brain_call = None
            if preferred_provider == "gemini" and gemini_key:
                brain_call = "gemini"
            elif preferred_provider == "groq" and groq_key:
                brain_call = "groq"
            elif gemini_key:
                brain_call = "gemini"
            elif groq_key:
                brain_call = "groq"

            if not brain_call:
                # Fallback to local default outline if no keys are found
                content_text = f"# {final_title}\n\n*Created on {datetime.now().strftime('%B %d, %Y')}*\n\nPrompt: {prompt}\n\n## Overview\nContent draft ready for editing."
                metadata = self._build_default_metadata(file_type, final_title)
            else:
                ai_result = await self._generate_with_brain(
                    prompt=prompt,
                    file_type=file_type,
                    format_type=format_type,
                    title=final_title,
                    provider=brain_call,
                    groq_key=groq_key,
                    gemini_key=gemini_key
                )
                content_text = ai_result.get("content", "")
                metadata = ai_result.get("metadata", {})
                if not title and ai_result.get("suggested_title"):
                    final_title = ai_result["suggested_title"]
                model_used = ai_result.get("model_used", brain_call)

        else:
            if not content_text:
                content_text = f"# {final_title}\n\nDraft content..."
            metadata = self._build_default_metadata(file_type, final_title)

        new_file = PersonalAIGeneratedFile(
            id=file_id,
            title=final_title,
            file_type=file_type,
            format=format_type,
            category=final_category,
            content=content_text,
            metadata_json=json.dumps(metadata),
            ai_prompt=prompt,
            ai_model_used=model_used,
            template_id=template_id
        )
        db.add(new_file)
        await db.commit()
        await db.refresh(new_file)

        return await self.get_file(db, file_id)

    async def update_file(
        self,
        db: AsyncSession,
        file_id: str,
        title: Optional[str] = None,
        category: Optional[str] = None,
        content: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        format_type: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """Updates file title, content, or structured metadata."""
        stmt = select(PersonalAIGeneratedFile).where(PersonalAIGeneratedFile.id == file_id)
        res = await db.execute(stmt)
        f = res.scalar_one_or_none()
        if not f:
            return None

        if title is not None:
            f.title = title
        if category is not None:
            f.category = category
        if content is not None:
            f.content = content
        if format_type is not None:
            f.format = format_type
        if metadata is not None:
            f.metadata_json = json.dumps(metadata)

        f.updated_at = utcnow()
        await db.commit()
        return await self.get_file(db, file_id)

    async def delete_file(self, db: AsyncSession, file_id: str) -> bool:
        """Deletes a file record."""
        stmt = select(PersonalAIGeneratedFile).where(PersonalAIGeneratedFile.id == file_id)
        res = await db.execute(stmt)
        f = res.scalar_one_or_none()
        if not f:
            return False
        await db.delete(f)
        await db.commit()
        return True

    # -------------------------------------------------------------------------
    # EXPORTING & RENDERING
    # -------------------------------------------------------------------------
    async def export_file(
        self,
        db: AsyncSession,
        file_id: str,
        target_format: Optional[str] = None,
        sync_to_drive: bool = True
    ) -> Dict[str, Any]:
        """
        Renders the file into a downloadable binary format:
        - PDF: Clean ReportLab PDF with headers, page numbers, styled tables.
        - DOCX: Native python-docx document.
        - XLSX: Formatted openpyxl workbook with styled headers and autowidths.
        - CSV: Standard CSV file.
        - HTML/Slides: Presentation interactive slide deck or code file.
        Also automatically registers the exported file into HAR-PERSONAL-AI/Documents/ or Exports/.
        """
        stmt = select(PersonalAIGeneratedFile).where(PersonalAIGeneratedFile.id == file_id)
        res = await db.execute(stmt)
        f = res.scalar_one_or_none()
        if not f:
            raise ValueError(f"File '{file_id}' not found.")

        out_fmt = (target_format or f.format or "pdf").lower()
        clean_title = "".join(c for c in f.title if c.isalnum() or c in (" ", "-", "_")).strip() or "Untitled"
        clean_title = clean_title.replace(" ", "_")
        filename = f"{clean_title}_{f.id[:8]}.{self._format_extension(out_fmt)}"
        out_filepath = os.path.join(BASE_DOC_DIR, filename)

        metadata = {}
        if f.metadata_json:
            try:
                metadata = json.loads(f.metadata_json)
            except Exception:
                pass

        # Dispatch rendering
        if out_fmt == "pdf":
            self._render_pdf(f.title, f.content, metadata, out_filepath)
        elif out_fmt in ("docx", "doc"):
            self._render_docx(f.title, f.content, metadata, out_filepath)
        elif out_fmt in ("xlsx", "excel"):
            self._render_xlsx(f.title, metadata, out_filepath)
        elif out_fmt == "csv":
            self._render_csv(metadata, out_filepath)
        elif out_fmt in ("pptx_slides", "html_slides", "slides"):
            self._render_html_slides(f.title, metadata, out_filepath)
        elif out_fmt in ("python", "py", "javascript", "js", "html", "css", "sql", "json", "markdown", "md", "txt"):
            self._render_plain_code(f.content, out_filepath)
        else:
            # Default to PDF
            self._render_pdf(f.title, f.content, metadata, out_filepath)
            out_fmt = "pdf"

        exported_url = f"/uploads/personal_ai/documents/{filename}"
        f.exported_url = exported_url
        f.export_format = out_fmt

        # Register with Google Drive / Personal AI Storage hierarchy
        storage_asset_id = None
        if sync_to_drive:
            try:
                subfolder = "Documents"
                if f.file_type == "presentation":
                    subfolder = "Documents"
                elif f.file_type == "code":
                    subfolder = "Documents"
                elif f.file_type == "spreadsheet":
                    subfolder = "Documents"

                asset = await personal_ai_storage.save_generated_asset(
                    db=db,
                    folder_name=subfolder,
                    filename=filename,
                    file_bytes=open(out_filepath, "rb").read(),
                    mime_type=self._mime_for_format(out_fmt),
                    source_prompt=f.ai_prompt or f"Phase 9 File Creator: {f.title}"
                )
                storage_asset_id = asset.get("id")
                f.storage_asset_id = storage_asset_id
            except Exception as e:
                logger.warning(f"Could not automatically sync to personal storage: {e}")

        await db.commit()

        return {
            "success": True,
            "file_id": f.id,
            "filename": filename,
            "exported_url": exported_url,
            "export_format": out_fmt,
            "storage_asset_id": storage_asset_id,
            "sync_to_drive": sync_to_drive,
            "message": f"Successfully exported '{f.title}' as {out_fmt.upper()}."
        }

    # -------------------------------------------------------------------------
    # INTERNAL GENERATION HELPERS (GEMINI & GROQ BRAIN)
    # -------------------------------------------------------------------------
    async def _generate_with_brain(
        self,
        prompt: str,
        file_type: str,
        format_type: str,
        title: str,
        provider: str,
        groq_key: Optional[str],
        gemini_key: Optional[str]
    ) -> Dict[str, Any]:
        """Calls Gemini or Groq to structure the document/presentation/spreadsheet/code."""
        system_instruction = f"""You are the Executive Chief Content Architect for Hafiz Ahmad Raza, Owner of HAR Web Solutions.
You produce elite, highly-structured, professional {file_type.upper()} deliverables.

REQUIREMENT FOR {file_type.upper()}:
- If file_type is 'document': Write a comprehensive, rich Markdown document with executive summary, clear hierarchical headers (##, ###), bullet lists, numerical breakdown, and strategic recommendations.
- If file_type is 'presentation': Return a valid JSON object containing:
  {{
    "suggested_title": "...",
    "slides": [
      {{
        "slide_number": 1,
        "title": "Slide Title",
        "subtitle": "Subtitle or tag",
        "bullets": ["Bullet 1", "Bullet 2", "Bullet 3"],
        "key_metric": "$15,000 / +140%",
        "speaker_notes": "What Hafiz Ahmad Raza should say on this slide."
      }}
    ]
  }}
- If file_type is 'spreadsheet': Return a valid JSON object containing:
  {{
    "suggested_title": "...",
    "headers": ["Item / Month", "Metric A", "Metric B", "Total", "Margin %"],
    "rows": [
      ["Row 1 Label", 12000, 4500, 16500, "27%"],
      ["Row 2 Label", 8500, 3100, 11600, "32%"]
    ],
    "summary_notes": "Key analytical findings and formula notes."
  }}
- If file_type is 'code': Write production-ready, beautifully formatted, commented code in the appropriate language ({format_type}). Include architectural explanations at the top.

Return your response formatted cleanly. If JSON is expected, output ONLY valid JSON without extra markdown wrapping, or inside ```json codeblocks.
"""
        user_prompt = f"File Goal: {prompt}\nCurrent Working Title: {title}\nRequested Format: {format_type}\nFile Type: {file_type}\n\nPlease generate the full high-grade content now."

        raw_text = ""
        model_name = ""
        try:
            if provider == "gemini" and gemini_key:
                raw_text = await personal_ai_brain._call_gemini_brain(
                    api_key=gemini_key,
                    model=personal_ai_brain.gemini_model,
                    system_prompt=system_instruction,
                    history=[],
                    current_message=user_prompt
                )
                model_name = personal_ai_brain.gemini_model
            elif provider == "groq" and groq_key:
                raw_text = await personal_ai_brain._call_groq_brain(
                    api_key=groq_key,
                    model=personal_ai_brain.groq_model,
                    system_prompt=system_instruction,
                    history=[],
                    current_message=user_prompt
                )
                model_name = personal_ai_brain.groq_model
        except Exception as e:
            logger.error(f"Brain generation error ({provider}): {e}")
            raw_text = f"# {title}\n\n*Error generating with {provider}: {str(e)}*\n\nDraft content..."

        # Parse structured output based on file_type
        if file_type == "presentation":
            slides_data = self._extract_json(raw_text)
            if isinstance(slides_data, dict) and "slides" in slides_data:
                return {
                    "suggested_title": slides_data.get("suggested_title", title),
                    "content": self._slides_to_markdown(slides_data.get("slides", [])),
                    "metadata": slides_data,
                    "model_used": model_name
                }
            else:
                default_slides = self._build_default_slides(title, prompt)
                return {
                    "suggested_title": title,
                    "content": raw_text,
                    "metadata": {"slides": default_slides},
                    "model_used": model_name
                }

        elif file_type == "spreadsheet":
            sheet_data = self._extract_json(raw_text)
            if isinstance(sheet_data, dict) and "headers" in sheet_data and "rows" in sheet_data:
                return {
                    "suggested_title": sheet_data.get("suggested_title", title),
                    "content": self._table_to_markdown(sheet_data["headers"], sheet_data["rows"]),
                    "metadata": sheet_data,
                    "model_used": model_name
                }
            else:
                default_sheet = self._build_default_sheet(title)
                return {
                    "suggested_title": title,
                    "content": raw_text,
                    "metadata": default_sheet,
                    "model_used": model_name
                }

        elif file_type == "code":
            # Strip markdown code blocks if wrapped
            clean_code = raw_text.strip()
            if clean_code.startswith("```"):
                lines = clean_code.splitlines()
                if len(lines) >= 2 and lines[-1].strip() == "```":
                    clean_code = "\n".join(lines[1:-1])
            return {
                "suggested_title": title,
                "content": clean_code,
                "metadata": {"language": format_type, "syntax": "valid"},
                "model_used": model_name
            }

        else:
            # Standard Document (Markdown/PDF/DOCX)
            return {
                "suggested_title": title,
                "content": raw_text,
                "metadata": {"reading_time_minutes": max(1, len(raw_text.split()) // 200)},
                "model_used": model_name
            }

    def _extract_json(self, text: str) -> Optional[Any]:
        """Extracts JSON object from response text, stripping markdown code fences."""
        cleaned = text.strip()
        if "```json" in cleaned:
            parts = cleaned.split("```json")
            if len(parts) > 1:
                cleaned = parts[1].split("```")[0].strip()
        elif "```" in cleaned:
            parts = cleaned.split("```")
            if len(parts) > 1:
                cleaned = parts[1].split("```")[0].strip()

        try:
            return json.loads(cleaned)
        except Exception:
            # Try to find substring between { and }
            start = text.find("{")
            end = text.rfind("}")
            if start != -1 and end != -1 and end > start:
                try:
                    return json.loads(text[start:end+1])
                except Exception:
                    pass
        return None

    def _build_default_metadata(self, file_type: str, title: str) -> Dict[str, Any]:
        if file_type == "presentation":
            return {"slides": self._build_default_slides(title, "")}
        elif file_type == "spreadsheet":
            return self._build_default_sheet(title)
        elif file_type == "code":
            return {"language": "python", "created_by": "Hafiz Ahmad Raza"}
        return {"category": "Document"}

    def _build_default_slides(self, title: str, prompt: str) -> List[Dict[str, Any]]:
        return [
            {
                "slide_number": 1,
                "title": title,
                "subtitle": "HAR Web Solutions Executive Keynote",
                "bullets": ["Proprietary Digital Architecture", "Enterprise Security & Performance", "Executive Roadmap"],
                "key_metric": "HAR 2026",
                "speaker_notes": "Introduce the session and set the stage for Hafiz Ahmad Raza."
            },
            {
                "slide_number": 2,
                "title": "Problem Diagnosis & Opportunity",
                "subtitle": "Market & Technical Bottlenecks",
                "bullets": ["Legacy architecture creates latency", "Manual workflows limit scalability", "Fragmented conversion funnel"],
                "key_metric": "4.2x Growth Potential",
                "speaker_notes": "Highlight client pain points and why status quo is unsustainable."
            },
            {
                "slide_number": 3,
                "title": "The Strategic Solution",
                "subtitle": "Engineered for Rapid Velocity",
                "bullets": ["End-to-end fullstack platform modernization", "Automated AI workflows & client intelligence", "SLA-backed 99.99% uptime"],
                "key_metric": "99.99% Reliability",
                "speaker_notes": "Present HAR Web Solutions' unique methodology."
            },
            {
                "slide_number": 4,
                "title": "Implementation & Next Steps",
                "subtitle": "Phased Delivery Timeline",
                "bullets": ["Sprint 1: Architecture & core foundations", "Sprint 2: Module deployment & data migration", "Sprint 3: Launch, QA & continuous monitoring"],
                "key_metric": "3-4 Sprints",
                "speaker_notes": "Close with clear deliverables and call to action."
            }
        ]

    def _build_default_sheet(self, title: str) -> Dict[str, Any]:
        return {
            "title": title,
            "headers": ["Service / Item", "Q1 Revenue", "Q2 Revenue", "Q3 Revenue", "Q4 Revenue", "Total", "Net Margin"],
            "rows": [
                ["Enterprise Web Engineering", 45000, 52000, 61000, 75000, 233000, "68%"],
                ["AI Assistant & Automation", 18000, 26000, 39000, 54000, 137000, "82%"],
                ["Performance & Cloud Hosting", 9500, 11000, 13500, 16000, 50000, "74%"],
                ["Dedicated Retainers", 24000, 28000, 32000, 36000, 120000, "71%"]
            ],
            "summary_notes": "Consolidated fiscal projection prepared for Hafiz Ahmad Raza."
        }

    def _slides_to_markdown(self, slides: List[Dict[str, Any]]) -> str:
        md = []
        for s in slides:
            md.append(f"## Slide {s.get('slide_number', 1)}: {s.get('title', 'Untitled')}")
            if s.get("subtitle"):
                md.append(f"*{s.get('subtitle')}*\n")
            for b in s.get("bullets", []):
                md.append(f"- {b}")
            if s.get("key_metric"):
                md.append(f"\n> **Key Metric:** {s.get('key_metric')}")
            if s.get("speaker_notes"):
                md.append(f"\n*Speaker Notes:* {s.get('speaker_notes')}")
            md.append("\n---\n")
        return "\n".join(md)

    def _table_to_markdown(self, headers: List[str], rows: List[List[Any]]) -> str:
        md = ["| " + " | ".join(str(h) for h in headers) + " |"]
        md.append("| " + " | ".join(["---"] * len(headers)) + " |")
        for r in rows:
            md.append("| " + " | ".join(str(c) for c in r) + " |")
        return "\n".join(md)

    # -------------------------------------------------------------------------
    # NATIVE RENDERING IMPLEMENTATIONS
    # -------------------------------------------------------------------------
    def _render_pdf(self, title: str, content: str, metadata: Dict[str, Any], output_path: str):
        """Builds a beautiful, modern PDF document using ReportLab."""
        from reportlab.lib.pagesizes import letter
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch

        doc = SimpleDocTemplate(
            output_path,
            pagesize=letter,
            rightMargin=0.75 * inch,
            leftMargin=0.75 * inch,
            topMargin=0.75 * inch,
            bottomMargin=0.75 * inch
        )

        styles = getSampleStyleSheet()
        
        # Custom branded styles
        title_style = ParagraphStyle(
            'HAR_Title',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#0f172a'),
            spaceAfter=6
        )
        subtitle_style = ParagraphStyle(
            'HAR_Subtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            textColor=colors.HexColor('#64748b'),
            spaceAfter=14
        )
        h2_style = ParagraphStyle(
            'HAR_H2',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=14,
            leading=18,
            textColor=colors.HexColor('#1e293b'),
            spaceBefore=12,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            'HAR_Body',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=15,
            textColor=colors.HexColor('#334155'),
            spaceAfter=6
        )
        bullet_style = ParagraphStyle(
            'HAR_Bullet',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            leftIndent=15,
            textColor=colors.HexColor('#334155'),
            spaceAfter=4
        )

        elements = []
        # Header banner
        elements.append(Paragraph(title, title_style))
        elements.append(Paragraph(f"HAR Web Solutions • Executive Document • {datetime.now().strftime('%B %d, %Y')}", subtitle_style))
        elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#3b82f6'), spaceAfter=15))

        # Parse basic markdown lines
        lines = content.splitlines()
        for line in lines:
            line_str = line.strip()
            if not line_str:
                elements.append(Spacer(1, 6))
                continue
            
            if line_str.startswith("# "):
                elements.append(Paragraph(line_str[2:], title_style))
            elif line_str.startswith("## "):
                elements.append(Paragraph(line_str[3:], h2_style))
            elif line_str.startswith("### "):
                elements.append(Paragraph(line_str[4:], h2_style))
            elif line_str.startswith("- ") or line_str.startswith("* "):
                bullet_text = line_str[2:].replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                elements.append(Paragraph(f"• {bullet_text}", bullet_style))
            elif line_str.startswith("> "):
                callout = line_str[2:].replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                elements.append(Paragraph(f"<i>{callout}</i>", body_style))
            elif line_str.startswith("|") and line_str.endswith("|"):
                # Markdown table row - keep clean or ignore delimiters
                pass
            else:
                escaped = line_str.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                elements.append(Paragraph(escaped, body_style))

        # Check if structured table data exists in metadata
        if "headers" in metadata and "rows" in metadata:
            elements.append(Spacer(1, 10))
            elements.append(Paragraph("Tabular Data Breakdown", h2_style))
            table_data = [[Paragraph(f"<b>{h}</b>", body_style) for h in metadata["headers"]]]
            for r in metadata["rows"]:
                table_data.append([Paragraph(str(cell), body_style) for cell in r])

            t = Table(table_data)
            t.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f1f5f9')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#0f172a')),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ]))
            elements.append(t)

        doc.build(elements)

    def _render_docx(self, title: str, content: str, metadata: Dict[str, Any], output_path: str):
        """Generates a Microsoft Word .docx file using python-docx."""
        import docx
        from docx.shared import Inches, Pt, RGBColor

        doc = docx.Document()

        # Title
        p_title = doc.add_heading(title, level=0)
        p_title.style.font.name = 'Arial'
        
        # Subtitle
        p_sub = doc.add_paragraph(f"HAR Web Solutions • Executive Brief • {datetime.now().strftime('%B %d, %Y')}")
        p_sub.style.font.italic = True
        doc.add_paragraph("—" * 35)

        for line in content.splitlines():
            line_str = line.strip()
            if not line_str:
                continue
            if line_str.startswith("# "):
                doc.add_heading(line_str[2:], level=1)
            elif line_str.startswith("## "):
                doc.add_heading(line_str[3:], level=2)
            elif line_str.startswith("### "):
                doc.add_heading(line_str[4:], level=3)
            elif line_str.startswith("- ") or line_str.startswith("* "):
                doc.add_paragraph(line_str[2:], style='List Bullet')
            else:
                doc.add_paragraph(line_str)

        if "headers" in metadata and "rows" in metadata:
            doc.add_heading("Financial & Operational Matrix", level=2)
            headers = metadata["headers"]
            rows = metadata["rows"]
            table = doc.add_table(rows=1, cols=len(headers))
            table.style = 'Light Shading Accent 1'
            hdr_cells = table.rows[0].cells
            for idx, h in enumerate(headers):
                hdr_cells[idx].text = str(h)
            for r in rows:
                row_cells = table.add_row().cells
                for idx, val in enumerate(r):
                    if idx < len(row_cells):
                        row_cells[idx].text = str(val)

        doc.save(output_path)

    def _render_xlsx(self, title: str, metadata: Dict[str, Any], output_path: str):
        """Creates a professional styled spreadsheet using openpyxl."""
        import openpyxl
        from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Executive Overview"

        # Headers
        headers = metadata.get("headers", ["Item", "Category", "Amount", "Status", "Notes"])
        rows = metadata.get("rows", [
            ["Client A Retainer", "Web Dev", 4500, "Active", "Monthly recurring"],
            ["Enterprise Platform", "Custom AI", 18500, "Pending", "Milestone 1"]
        ])

        # Title banner
        ws.merge_cells("A1:G1")
        title_cell = ws["A1"]
        title_cell.value = f"{title.upper()} — HAR WEB SOLUTIONS"
        title_cell.font = Font(name="Arial", size=14, bold=True, color="FFFFFF")
        title_cell.fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
        title_cell.alignment = Alignment(horizontal="center", vertical="center")
        ws.row_dimensions[1].height = 36

        # Subtitle
        ws.merge_cells("A2:G2")
        sub_cell = ws["A2"]
        sub_cell.value = f"Generated on {datetime.now().strftime('%B %d, %Y')} | Confidential & Proprietary"
        sub_cell.font = Font(name="Arial", size=9, italic=True, color="64748B")
        sub_cell.alignment = Alignment(horizontal="center", vertical="center")
        ws.row_dimensions[2].height = 20

        # Column headers row (Row 4)
        header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
        header_font = Font(name="Arial", size=11, bold=True, color="FFFFFF")
        border_thin = Border(
            left=Side(style='thin', color='CBD5E1'),
            right=Side(style='thin', color='CBD5E1'),
            top=Side(style='thin', color='CBD5E1'),
            bottom=Side(style='thin', color='CBD5E1')
        )

        for col_idx, h in enumerate(headers, 1):
            c = ws.cell(row=4, column=col_idx, value=str(h))
            c.font = header_font
            c.fill = header_fill
            c.alignment = Alignment(horizontal="center", vertical="center")
            c.border = border_thin
        ws.row_dimensions[4].height = 28

        # Data rows
        zebra_fill = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid")
        for row_idx, r in enumerate(rows, 5):
            for col_idx, val in enumerate(r, 1):
                c = ws.cell(row=row_idx, column=col_idx, value=val)
                c.font = Font(name="Arial", size=10)
                c.border = border_thin
                if row_idx % 2 == 0:
                    c.fill = zebra_fill
                # Numeric alignment
                if isinstance(val, (int, float)):
                    c.alignment = Alignment(horizontal="right", vertical="center")
                else:
                    c.alignment = Alignment(horizontal="left", vertical="center")
            ws.row_dimensions[row_idx].height = 22

        # Auto-adjust column widths
        from openpyxl.utils import get_column_letter
        for col_idx in range(1, len(headers) + 1):
            col_letter = get_column_letter(col_idx)
            max_len = len(str(headers[col_idx - 1]))
            for r in rows:
                if col_idx - 1 < len(r):
                    val_str = str(r[col_idx - 1] if r[col_idx - 1] is not None else "")
                    if len(val_str) > max_len:
                        max_len = len(val_str)
            ws.column_dimensions[col_letter].width = max(max_len + 4, 15)

        wb.save(output_path)

    def _render_csv(self, metadata: Dict[str, Any], output_path: str):
        """Generates standard CSV table file."""
        headers = metadata.get("headers", ["Item", "Value", "Notes"])
        rows = metadata.get("rows", [["Item 1", "100", "Sample"]])
        with open(output_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(headers)
            for r in rows:
                writer.writerow(r)

    def _render_html_slides(self, title: str, metadata: Dict[str, Any], output_path: str):
        """Generates a standalone, responsive, high-aesthetic HTML presentation deck."""
        slides = metadata.get("slides", self._build_default_slides(title, ""))
        slides_html = []
        for idx, s in enumerate(slides, 1):
            bullets_li = "".join(f"<li>{b}</li>" for b in s.get("bullets", []))
            metric_block = f'<div class="metric-badge">{s.get("key_metric")}</div>' if s.get("key_metric") else ""
            notes_block = f'<div class="speaker-notes"><strong>Speaker Notes:</strong> {s.get("speaker_notes")}</div>' if s.get("speaker_notes") else ""

            slides_html.append(f"""
            <section class="slide" id="slide-{idx}">
                <div class="slide-header">
                    <span class="slide-tag">Slide {idx} of {len(slides)}</span>
                    <span class="brand-tag">HAR Web Solutions</span>
                </div>
                <h2 class="slide-title">{s.get("title", "Untitled Slide")}</h2>
                {f'<h3 class="slide-subtitle">{s.get("subtitle")}</h3>' if s.get("subtitle") else ''}
                <div class="slide-content">
                    <ul class="bullet-list">{bullets_li}</ul>
                    {metric_block}
                </div>
                {notes_block}
            </section>
            """)

        full_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title} — HAR Web Solutions Keynote</title>
    <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }}
        body {{ background: #0b0f19; color: #f8fafc; padding: 2rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 2rem; }}
        header {{ text-align: center; max-width: 900px; margin-bottom: 1rem; }}
        header h1 {{ font-size: 2rem; color: #60a5fa; margin-bottom: 0.5rem; }}
        header p {{ color: #94a3b8; font-size: 0.95rem; }}
        .slide {{
            background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
            border: 1px solid #334155;
            border-radius: 1rem;
            width: 100%;
            max-width: 960px;
            aspect-ratio: 16 / 9;
            padding: 3rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
            page-break-after: always;
            position: relative;
        }}
        .slide-header {{ display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }}
        .slide-title {{ font-size: 2.2rem; font-weight: 700; color: #f1f5f9; margin-top: 1rem; }}
        .slide-subtitle {{ font-size: 1.15rem; color: #38bdf8; font-weight: 400; margin-top: 0.25rem; }}
        .slide-content {{ display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; gap: 2rem; flex-grow: 1; }}
        .bullet-list {{ list-style-type: disc; padding-left: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; font-size: 1.25rem; color: #cbd5e1; line-height: 1.5; }}
        .metric-badge {{
            background: rgba(59, 130, 246, 0.15);
            border: 1px solid #3b82f6;
            color: #60a5fa;
            font-size: 2rem;
            font-weight: 800;
            padding: 1.5rem 2rem;
            border-radius: 0.75rem;
            text-align: center;
            min-width: 200px;
        }}
        .speaker-notes {{
            background: rgba(15, 23, 42, 0.7);
            border-top: 1px solid #334155;
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
            font-size: 0.85rem;
            color: #94a3b8;
        }}
        @media print {{
            body {{ background: #fff; color: #000; padding: 0; }}
            .slide {{ box-shadow: none; border: 1px solid #ddd; background: #fff; color: #000; page-break-after: always; }}
            .slide-title {{ color: #000; }}
            .bullet-list {{ color: #333; }}
        }}
    </style>
</head>
<body>
    <header>
        <h1>{title}</h1>
        <p>HAR Web Solutions • Private AI Presentation Deck • {datetime.now().strftime('%B %d, %Y')}</p>
    </header>
    {"".join(slides_html)}
</body>
</html>
"""
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(full_html)

    def _render_plain_code(self, content: str, output_path: str):
        """Writes plain text code to disk."""
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(content)

    def _format_extension(self, fmt: str) -> str:
        fmt = fmt.lower()
        mapping = {
            "pdf": "pdf",
            "docx": "docx",
            "doc": "docx",
            "xlsx": "xlsx",
            "excel": "xlsx",
            "csv": "csv",
            "pptx_slides": "html",
            "html_slides": "html",
            "slides": "html",
            "python": "py",
            "javascript": "js",
            "html": "html",
            "css": "css",
            "sql": "sql",
            "json": "json",
            "markdown": "md",
            "txt": "txt"
        }
        return mapping.get(fmt, "txt")

    def _mime_for_format(self, fmt: str) -> str:
        fmt = fmt.lower()
        mapping = {
            "pdf": "application/pdf",
            "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "csv": "text/csv",
            "html": "text/html",
            "py": "text/x-python",
            "python": "text/x-python",
            "javascript": "application/javascript",
            "json": "application/json",
            "sql": "text/plain",
            "markdown": "text/markdown",
            "txt": "text/plain"
        }
        return mapping.get(fmt, "application/octet-stream")


personal_ai_file_creator = PersonalAIFileCreatorService()
