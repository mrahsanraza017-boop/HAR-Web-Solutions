"""
Custom Python Document Intelligence Engine for HAR Web Solutions.
100% Local Execution — Consumes ZERO External API Quota.

Parses, inspects, and analyzes client-provided documents, specifications, PDFs,
spreadsheets, data schemas, code, and project briefs using deterministic
Python text extraction, regex heuristics, and domain-specific requirement parsing.
"""

import io
import re
import csv
import json
import logging
from typing import Dict, Any, Optional, List, Tuple

logger = logging.getLogger("ai_file_analyzer")


class AIFileAnalyzerEngine:
    """
    Custom Python Document Intelligence & Parsing Engine.
    Operates 100% on local server compute without consuming external API quota.
    """

    def __init__(self):
        self.engine_name = "Custom Python Document Intelligence Engine (0 API Quota)"

    async def analyze_file(
        self,
        file_bytes: bytes,
        filename: str = "uploaded_document.txt",
        user_prompt: str = ""
    ) -> Dict[str, Any]:
        """
        Extracts raw text and executes custom rule-based NLP extraction to identify
        project requirements, tech stack indicators, budgets, timelines, and scope.
        """
        if not file_bytes or len(file_bytes) < 4:
            return {
                "engine": self.engine_name,
                "filename": filename,
                "success": False,
                "doc_type": "Empty File",
                "error": "Empty or zero-byte file.",
                "analysis_text": f"File '{filename}' is empty or could not be read."
            }

        try:
            # 1. Multi-format text and structure extraction
            raw_text, doc_type, metadata = self._extract_text_and_meta(file_bytes, filename)
            file_size_kb = round(len(file_bytes) / 1024, 1)

            # 2. Custom Rule-Based NLP Analysis (0 API Quota)
            extracted_insights = self._extract_business_insights(raw_text, filename)

            # 3. Assemble Architectural Sales Analysis
            analysis_text = self._build_document_report(
                filename=filename,
                doc_type=doc_type,
                file_size_kb=file_size_kb,
                raw_text=raw_text,
                metadata=metadata,
                insights=extracted_insights,
                user_prompt=user_prompt
            )

            return {
                "engine": self.engine_name,
                "filename": filename,
                "success": True,
                "doc_type": doc_type,
                "analysis_text": analysis_text,
                "metrics": {
                    "doc_type": doc_type,
                    "size_kb": file_size_kb,
                    "word_count": len(raw_text.split()),
                    "requirements_detected": len(extracted_insights["requirements"]),
                    "tech_detected": extracted_insights["tech_stack"],
                    "complexity_tier": extracted_insights["complexity_tier"]
                }
            }

        except Exception as e:
            logger.error(f"Custom file analyzer failed on {filename}: {e}", exc_info=True)
            return {
                "engine": self.engine_name,
                "filename": filename,
                "success": False,
                "doc_type": "Unknown Document",
                "error": str(e),
                "analysis_text": f"File '{filename}' ({round(len(file_bytes)/1024, 1)} KB) received. File structure was indexed for technical review."
            }

    def _extract_text_and_meta(self, file_bytes: bytes, filename: str) -> Tuple[str, str, Dict[str, Any]]:
        """Extracts text content and metadata across all file extensions."""
        ext = filename.lower().split(".")[-1] if "." in filename else ""
        meta = {"extension": ext}

        # 1. PDF Parser via pypdf
        if ext == "pdf":
            try:
                from pypdf import PdfReader
                reader = PdfReader(io.BytesIO(file_bytes))
                num_pages = len(reader.pages)
                meta["pages"] = num_pages
                
                page_texts = []
                for idx, page in enumerate(reader.pages[:20]):  # read up to 20 pages
                    t = page.extract_text()
                    if t:
                        page_texts.append(f"[Page {idx+1}]\n{t.strip()}")
                
                full_text = "\n\n".join(page_texts)
                doc_type = f"PDF Specification Document ({num_pages} pages)"
                return full_text, doc_type, meta
            except Exception as e:
                logger.warning(f"pypdf extraction notice for {filename}: {e}")
                fallback = self._extract_printable_strings(file_bytes)
                return fallback, "PDF Document (Binary Stream)", meta

        # 2. CSV / TSV Tabular Parser
        elif ext in ["csv", "tsv"]:
            try:
                delimiter = "\t" if ext == "tsv" else ","
                decoded = file_bytes.decode("utf-8", errors="ignore")
                reader = csv.reader(io.StringIO(decoded), delimiter=delimiter)
                rows = list(reader)
                row_count = len(rows)
                meta["rows"] = row_count
                
                if rows:
                    headers = rows[0]
                    meta["columns"] = headers
                    summary_lines = [
                        f"CSV Columns ({len(headers)}): {', '.join(headers[:12])}",
                        f"Total Rows: {row_count}",
                        "Sample Records:"
                    ]
                    for r in rows[1:6]:
                        summary_lines.append(f"  - {', '.join(r[:8])}")
                    return "\n".join(summary_lines), f"CSV Spreadsheet ({row_count} rows)", meta
            except Exception:
                pass
            return file_bytes.decode("utf-8", errors="ignore")[:4000], "CSV Data File", meta

        # 3. JSON Data Document
        elif ext == "json":
            try:
                decoded = file_bytes.decode("utf-8", errors="ignore")
                data = json.loads(decoded)
                if isinstance(data, dict):
                    keys = list(data.keys())
                    meta["keys"] = keys
                    doc_summary = f"JSON Keys: {', '.join(keys[:15])}\n\nFormatted Content:\n{json.dumps(data, indent=2)[:3500]}"
                elif isinstance(data, list):
                    meta["item_count"] = len(data)
                    doc_summary = f"JSON Array ({len(data)} items)\nSample Item:\n{json.dumps(data[0] if data else {}, indent=2)[:3000]}"
                else:
                    doc_summary = json.dumps(data, indent=2)[:3500]
                return doc_summary, "JSON Data Structure", meta
            except Exception:
                return file_bytes.decode("utf-8", errors="ignore")[:3500], "JSON File", meta

        # 4. Text / Markdown / Code / Configuration
        elif ext in ["txt", "md", "markdown", "rst", "html", "htm", "js", "jsx", "ts", "tsx", "py", "css", "sql", "sh", "yml", "yaml", "xml", "env"]:
            decoded = file_bytes.decode("utf-8", errors="ignore")
            lines = decoded.splitlines()
            meta["lines"] = len(lines)
            
            if ext in ["md", "markdown"]:
                doc_type = "Markdown Project Specification"
            elif ext in ["js", "jsx", "ts", "tsx", "py", "html", "css", "sql"]:
                doc_type = f"Source Code ({ext.upper()})"
            elif ext in ["yml", "yaml", "xml", "env"]:
                doc_type = f"Configuration Specification ({ext.upper()})"
            else:
                doc_type = "Text Specification Document"

            return decoded[:8000], doc_type, meta

        # 5. Fallback for Word / binary documents
        else:
            extracted = self._extract_printable_strings(file_bytes)
            return extracted[:5000], f"{ext.upper() or 'Binary'} File", meta

    def _extract_printable_strings(self, data: bytes, min_len: int = 4) -> str:
        """Extracts readable text strings from binary doc streams."""
        res, curr = [], []
        for b in data:
            if 32 <= b <= 126 or b in [10, 13, 9]:
                curr.append(chr(b))
            else:
                if len(curr) >= min_len:
                    res.append("".join(curr))
                curr = []
        if len(curr) >= min_len:
            res.append("".join(curr))
        return "\n".join(res)

    def _extract_business_insights(self, text: str, filename: str) -> Dict[str, Any]:
        """Custom deterministic NLP rule-engine extracting client project indicators."""
        sentences = re.split(r'[\n\.\?\!]+', text)
        clean_sentences = [s.strip() for s in sentences if len(s.strip()) > 15]

        # 1. Requirements Detection
        req_triggers = [
            "need", "require", "feature", "want", "must", "should", "build", 
            "develop", "integrate", "support", "allow", "enable", "user can", 
            "admin can", "portal", "dashboard", "booking", "cart", "checkout", 
            "payment", "auth", "login", "database", "api", "responsive", "mobile"
        ]
        detected_requirements = []
        for s in clean_sentences:
            s_lower = s.lower()
            if any(re.search(rf"\b{t}\b", s_lower) for t in req_triggers):
                clean_req = re.sub(r'[\r\t]+', ' ', s).strip()
                if clean_req not in detected_requirements and len(detected_requirements) < 8:
                    detected_requirements.append(clean_req)

        # 2. Tech Stack Detection
        tech_keywords = [
            "React", "Next.js", "Vue", "Angular", "Node", "Node.js", "Python", 
            "FastAPI", "Django", "Flask", "WordPress", "Shopify", "Tailwind", 
            "Bootstrap", "PostgreSQL", "MySQL", "SQLite", "MongoDB", "Firebase", 
            "Stripe", "PayPal", "WhatsApp", "AI", "OpenAI", "Gemini", "Groq", 
            "LLM", "Docker", "AWS", "Vercel", "Hostinger"
        ]
        detected_tech = []
        for tech in tech_keywords:
            if re.search(rf"\b{re.escape(tech)}\b", text, re.IGNORECASE):
                if tech not in detected_tech:
                    detected_tech.append(tech)

        # 3. Budget & Timeline Indicators
        budget_matches = re.findall(r'(\$\s*\d+[\d,]*|\b\d+[\d,]*\s*(?:USD|PKR|EUR|GBP)\b)', text, re.IGNORECASE)
        timeline_triggers = ["asap", "urgent", "deadline", "timeline", "week", "weeks", "month", "months", "days"]
        detected_timeline = []
        for s in clean_sentences:
            s_lower = s.lower()
            if any(re.search(rf"\b{t}\b", s_lower) for t in timeline_triggers):
                if len(detected_timeline) < 3:
                    detected_timeline.append(s)

        # 4. Complexity Tier Calculation
        score = len(detected_requirements) * 1.5 + len(detected_tech) * 1.0
        if score <= 3:
            complexity_tier = "Starter / Essential Tier (High-Converting Landing Page or Business Site)"
            suggested_solution = "HAR Essential Web Development Plan (Starts from $80, free deployment on client's host)"
        elif score <= 8:
            complexity_tier = "Growth / Dynamic Tier (Full Business Website with CMS & Interactive Features)"
            suggested_solution = "HAR Business Web Development Suite ($140) + Custom AI Chatbot ($120) with 10% Bundle Discount"
        else:
            complexity_tier = "Enterprise / Custom Solution Tier (Advanced Web Application, Customer Portal, or Automated AI Agents)"
            suggested_solution = "HAR Custom Web Application + Autonomous AI Agent Architecture ($200+) with 15% to 25% Multi-Service Bundle Discount"

        return {
            "requirements": detected_requirements,
            "tech_stack": detected_tech,
            "budgets": budget_matches[:3],
            "timeline": detected_timeline,
            "complexity_tier": complexity_tier,
            "suggested_solution": suggested_solution
        }

    def _build_document_report(
        self,
        filename: str,
        doc_type: str,
        file_size_kb: float,
        raw_text: str,
        metadata: Dict[str, Any],
        insights: Dict[str, Any],
        user_prompt: str
    ) -> str:
        """Assembles a structured technical analysis report for the Senior Sales Manager Brain."""
        words_count = len(raw_text.split())
        tech_list = ", ".join(insights["tech_stack"]) if insights["tech_stack"] else "Modern React & Python Stack"
        
        req_bullets = ""
        if insights["requirements"]:
            req_bullets = "\n".join(f"    - {r}" for r in insights["requirements"][:6])
        else:
            req_bullets = "    - General project overview and technical scope provided in document."

        budgets_str = ", ".join(insights["budgets"]) if insights["budgets"] else "Standard HAR Web Solutions Pricing Schedule Applies"
        timeline_str = insights["timeline"][0] if insights["timeline"] else "Standard agile delivery (1 to 2 weeks for core sites)"

        return (
            f"=== CUSTOM DOCUMENT INTELLIGENCE ANALYSIS (0 API QUOTA USED) ===\n"
            f"• Document Name: '{filename}' ({doc_type}, {file_size_kb} KB, ~{words_count} words)\n"
            f"• Scope Complexity Level: {insights['complexity_tier']}\n"
            f"• Key Functional Requirements Identified:\n{req_bullets}\n"
            f"• Target Technologies & Integrations: {tech_list}\n"
            f"• Budgetary References in Brief: {budgets_str}\n"
            f"• Delivery & Timeline Notes: {timeline_str}\n"
            f"• Client Remarks: '{user_prompt or 'Please review my specifications and provide pricing options.'}'\n"
            f"• Commercial Alignment: Recommended {insights['suggested_solution']}."
        )


# Global singleton instance
ai_file_analyzer = AIFileAnalyzerEngine()
