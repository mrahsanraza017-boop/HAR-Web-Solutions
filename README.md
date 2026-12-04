# AI Business Lead Research Agent

> Autonomous AI-powered agent discovering legitimate, operational businesses via Google Maps that do not have their own official websites, specifically engineered for client acquisition in web development and digital agency services.

---

## 🌟 Key Capabilities

- **Google Maps Research Engine**: Primary discovery pipeline utilizing Google Places API (New & Legacy textSearch / placeDetails) with compliant autonomous open discovery fallbacks (Nominatim & localized public registry querying).
- **Multi-Signal Website Verification Engine**: Strict multi-stage verification that tests Google Maps website fields, checks directory listings (Yelp, YellowPages, Checkatrade, Gelbe Seiten, etc.), verifies social media profiles (Facebook, Instagram, LinkedIn), and validates domain status.
- **Continuous Unlimited Business Discovery**: No artificial 50 or 100 limit. Automatically cycles across cities, regions, and niches until manually stopped or paused. Automatically advances to subsequent geographic areas without getting trapped.
- **5 Supported International Markets**:
  1. 🇺🇸 **United States** (English)
  2. 🇬🇧 **United Kingdom** (English)
  3. 🇦🇺 **Australia** (English)
  4. 🇩🇪 **Germany** (German business keywords: *Dachdecker, Sanitär, Zahnarzt, Bauunternehmen, etc.*)
  5. 🇦🇪 **United Arab Emirates** (English & Arabic terminology: *مقاولات أسقف, سباكة, عيادة أسنان, etc.*)
- **12 Target Business Niches**:
  1. Roofing companies
  2. Plumbing companies
  3. Dental clinics
  4. Solar installation companies
  5. Construction companies
  6. Cleaning companies
  7. HVAC companies
  8. Real estate agencies
  9. Landscaping companies
  10. Auto repair shops
  11. Beauty and aesthetic clinics
  12. Interior design companies
  *(Plus custom categories & keywords)*
- **AI Lead Qualification System (0–100 Score)**:
  - No independent website verified: **+30**
  - Active business listing: **+10**
  - Public business phone: **+10**
  - Public business email: **+10**
  - Active social media presence: **+10**
  - Genuine customer reviews: **+10**
  - Strong customer-facing service offering: **+10**
  - Competitor market pressure: **+5**
  - Clear website opportunity: **+5**
- **AI Website Opportunity Dossier**: For each qualified prospect, synthesizes an executive client dossier:
  1. Why does this business need a website?
  2. What problems does it face without a website?
  3. What website archetype should be developed?
  4. Which features should the website include?
  5. What projected business benefits will it yield?
  6. Suggested sales outreach opening angle.
- **Deduplication Engine**: Multi-factor matching utilizing Place ID, normalized business name, phone number, and address prefix.
- **Export Center**: 1-click downloads of CSV and multi-sheet formatted Excel `.xlsx` reports (Full Database, High-Priority 80+ leads, Country-specific, and Niche-specific).
- **Premium Real-Time Dashboard**: Modern responsive UI with live Server-Sent Events (SSE) telemetry, real-time metrics, and deep-dive prospect modal.

---

## 🏗️ System Architecture

```
                                  ┌──────────────────────────────┐
                                  │   Continuous Discovery Loop  │
                                  │   (US, UK, AU, DE, UAE)      │
                                  └──────────────┬───────────────┘
                                                 │
                                                 ▼
┌───────────────────────┐         ┌──────────────────────────────┐
│  Google Places API /  │ ──────> │   GoogleMapsDiscoveryEngine   │
│  Open Places Fallback │         └──────────────┬───────────────┘
└───────────────────────┘                        │
                                                 ▼
┌───────────────────────┐         ┌──────────────────────────────┐
│  Multi-Signal Search  │ <─────> │  WebsiteVerificationEngine   │
│  Social / Directory   │         └──────────────┬───────────────┘
└───────────────────────┘                        │
                                                 ▼
┌───────────────────────┐         ┌──────────────────────────────┐
│ Contact Extraction    │ ──────> │ Public Phone, Email, Socials │
└───────────────────────┘         └──────────────┬───────────────┘
                                                 │
                                                 ▼
┌───────────────────────┐         ┌──────────────────────────────┐
│ AI Opportunity Engine │ ──────> │ 0-100 Scoring & Dossier Gen  │
└───────────────────────┘         └──────────────┬───────────────┘
                                                 │
                                                 ▼
┌───────────────────────┐         ┌──────────────────────────────┐
│ SQLite Persistent DB  │ <─────> │ FastAPI Backend + SSE Stream │
└───────────────────────┘         └──────────────┬───────────────┘
                                                 │
                                                 ▼
                                  ┌──────────────────────────────┐
                                  │  React + Tailwind Dashboard  │
                                  └──────────────────────────────┘
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+ installed
- Node.js 18+ (already bundled into `frontend/dist`)

### Option A: 1-Click Launch (Windows)
Double-click `start.bat` in the project root:
```bat
start.bat
```
This automatically verifies dependencies, initializes the database, and launches the unified server at `http://127.0.0.1:8000`.

### Option B: Manual Command-Line Launch

1. **Install backend dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

2. **Initialize and seed database**:
   ```bash
   set PYTHONPATH=backend
   python backend/app/seed.py
   ```

3. **Start the unified FastAPI server**:
   ```bash
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --app-dir backend
   ```

4. **Access the application**:
   - Web Application Dashboard: **`http://127.0.0.1:8000`**
   - Interactive Swagger API Docs: **`http://127.0.0.1:8000/docs`**

---

## ⚙️ Environment Configuration

Copy `.env.example` to `.env`:
```env
PORT=8000
DATABASE_URL=sqlite+aiosqlite:///./leads.db

# Optional: Add your Google Places API Key to switch from open discovery to Google Places API
GOOGLE_MAPS_API_KEY=

# Optional: Add your Gemini API Key for LLM-powered sales proposal synthesis
GEMINI_API_KEY=

# Optional: SerpApi Key
SERPAPI_API_KEY=

DEFAULT_DELAY_SECONDS=1.0
VERIFICATION_STRICTNESS=strict
DEFAULT_MIN_SCORE=40
INCLUDE_SOCIAL_ONLY=true
```

### Connect Supabase PostgreSQL and migrate existing data

The app's current sign-in remains unchanged; client accounts and other app data
continue to use the existing backend authentication. The backend uses SQLite
until `DATABASE_URL` is set to a Supabase PostgreSQL connection URI.

1. In the Admin Settings page, open **Supabase Project & Storage**. Enter your
   Supabase project URL, publishable key, and PostgreSQL connection URI from the
   Supabase dashboard's **Connect** dialog. Keep the database password and any
   secret key in this local settings form or a server-side `.env` file; never
   put them in frontend variables or source control.
2. Select **Test Supabase** and save the settings. Stop both the primary app
   and WhatsApp agent before continuing. The database engines are initialized
   at startup, so a restart is required to use the newly configured database.
3. Before starting the app against Supabase for the first time, run this from
   the repository root to copy both project databases (`leads.db` and
   `whatsapp_agent.db`) into the configured PostgreSQL database:

   ```bash
   python backend/scripts/migrate_sqlite_to_supabase.py --source leads.db
   ```

   The migration creates the app schema and copies every table from both
   databases in foreign-key order, including existing client accounts, legacy
   app tables, WhatsApp leads, messages, and consent records. It does not modify
   either SQLite source, and it stops if a source column is absent from the
   current app schema or if any destination app table already contains rows.
   Back up both SQLite files first.
4. Put the same `DATABASE_URL` in `whatsapp-agent/.env` as in the backend
   `.env` files so the independent WhatsApp service also uses Supabase after
   restart. Start both services again. Existing sign-in stays on the app's
   current authentication flow.

Supabase Storage is optional and separate from the database switch. To enable
server-side uploads, set `SUPABASE_SECRET_KEY` only in the backend environment
and create the configured buckets (`avatars` and `client-projects`) with the
access policies your app needs.

---

## 🗄️ Database Schema

### `businesses`
| Column | Type | Description |
|---|---|---|
| `id` | INTEGER (PK) | Unique record ID |
| `place_id` | VARCHAR | Google Maps Place ID or unique hash |
| `name` | VARCHAR | Official business name |
| `normalized_name` | VARCHAR | Lowercased & stripped entity name |
| `category_id` | VARCHAR | Category slug (e.g. `roofing`, `dental`) |
| `category_name` | VARCHAR | Full human-readable category name |
| `address` | VARCHAR | Full physical street address |
| `city` | VARCHAR | Target municipality |
| `country_code` | VARCHAR | 2-letter ISO code (`US`, `UK`, `AU`, `DE`, `UAE`) |
| `country_name` | VARCHAR | Full nation name |
| `phone` | VARCHAR | Public business phone |
| `phone_source_url` | VARCHAR | Provenance source URL for phone |
| `email` | VARCHAR | Verified public business email |
| `email_source_url` | VARCHAR | Provenance source URL for email |
| `google_maps_url` | VARCHAR | Direct link to Google Maps listing |
| `website_url` | VARCHAR | Discovered or social URL |
| `website_status` | VARCHAR | `NO_WEBSITE`, `SOCIAL_MEDIA_ONLY`, `WEBSITE_FOUND`, `UNCERTAIN` |
| `lead_score` | INTEGER | 0–100 Lead qualification score |
| `qualification_tier` | VARCHAR | `HIGH_PRIORITY`, `GOOD_PROSPECT`, `MODERATE_PROSPECT`, `LOW_PRIORITY` |
| `is_qualified` | BOOLEAN | Qualifies for outreach (no website + score >= 40) |
| `opportunity_dossier` | JSON | Full 6-point website sales analysis |
| `created_at` | DATETIME | Timestamp of initial discovery |

### `verification_evidence`
| Column | Type | Description |
|---|---|---|
| `id` | INTEGER (PK) | Audit item ID |
| `business_id` | INTEGER (FK) | Reference to `businesses.id` |
| `evidence_type` | VARCHAR | `GOOGLE_MAPS_FIELD_ANALYSIS`, `SEARCH_ENGINE_MATCH`, `DIRECTORY_FILTER`, etc. |
| `query_used` | VARCHAR | Search query executed |
| `source_url` | VARCHAR | Exact source URL of the signal |
| `finding` | TEXT | Detailed finding description |
| `verification_result` | VARCHAR | `CONFIRMED_ABSENT`, `CONFIRMED_SOCIAL`, `CONFIRMED_ACTIVE_WEBSITE` |

---

## 📡 API Endpoints

- `GET /api/stats/dashboard` — Live counts, country performance, niche breakdowns, qualification rate.
- `GET /api/prospects` — Filterable prospects list (Country, Niche, Tier, Status, Min Score, Search).
- `GET /api/prospects/{id}` — Full prospect details with verification evidence and opportunity dossier.
- `POST /api/research/start` — Start Unlimited Continuous Research or Targeted Batch.
- `POST /api/research/pause` — Pause active discovery loop.
- `POST /api/research/resume` — Resume paused discovery loop.
- `POST /api/research/stop` — Gracefully stop research and finalize job.
- `GET /api/research/status` — Live status, current city, current niche, session counters.
- `GET /api/research/events` — Server-Sent Events (SSE) live stream for dashboard telemetry.
- `GET /api/export/csv` — Export filtered prospects to CSV with full UTF-8 BOM.
- `GET /api/export/excel` — Export styled multi-sheet Excel `.xlsx` workbook.
- `GET /api/settings` — Read configuration settings (masked keys).
- `POST /api/settings` — Update API keys, strictness, and network delays.

---

## 🧪 Testing

Execute the comprehensive test suite with:
```bash
set PYTHONPATH=backend
python -m pytest backend/tests -v
```
All 9 unit tests validate:
- 0–100 Lead qualification scoring algorithm
- Multi-factor deduplication
- Social domain & directory detection
- Website normalization & URL cleaning
- CSV and styled multi-sheet Excel generation

