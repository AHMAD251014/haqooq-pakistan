# Haqooq Pakistan — Phase 2 Backend

Modular Python 3.12 + FastAPI + PostgreSQL 16 + pgvector backend for Pakistan's multilingual legal intelligence engine and Official Complaint Authority system, alongside an Express `/api/v1` adapter for the AI Studio full-stack preview.

## Prerequisites
- Python 3.12+
- Docker Desktop (for local PostgreSQL 16 + pgvector)
- `GOOGLE GEMINI API KEY` (`GEMINI_API_KEY`) configured via environment variables (never exposed to browser JS)

## Setup & Local Execution (PostgreSQL + FastAPI)
```powershell
# 1. Start PostgreSQL 16 with pgvector (bound to 127.0.0.1:5432)
docker compose up -d postgres

# 2. Configure environment
cd backend
copy .env.example .env
# Edit .env with local DB credentials, GEMINI_API_KEY, and JWT_SECRET_KEY

# 3. Create virtual environment & install dependencies
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 4. Run Alembic database migrations (enables pgvector extension safely)
alembic upgrade head

# 5. Seed baseline jurisdictions, categories, verified sources, and complaint authorities
python -c "from app.core.database import SessionLocal; from app.admin.seed_data.seed import seed_reference_data; db = SessionLocal(); seed_reference_data(db); db.close()"

# 6. Create initial Super Admin interactively (no hardcoded default passwords)
python scripts/create_admin.py

# 7. Run API server on http://localhost:8000
uvicorn app.main:app --reload --port 8000
```

## Environment Variables
- `DATABASE_URL` — PostgreSQL 16 + Psycopg 3 URL (`postgresql+psycopg://...`)
- `GEMINI_API_KEY` — Server-side Gemini API key
- `GEMINI_CHAT_MODEL` — Configurable chat model (default `gemini-4-hydrogen`)
- `GEMINI_EMBEDDING_MODEL` — Configurable embedding model (default `gemini-embedding-2`)
- `EMBEDDING_DIMENSIONS` — Vector dimensions matching the selected embedding model (`768`)
- `AI_ENABLED` — Toggle AI synthesis (`true` / `false`; legal search & authority routing continue working when disabled)
- `CORS_ORIGINS` — Comma-separated allowed frontend origins (`http://localhost:3000`)
- `JWT_SECRET_KEY` — HS256 signing secret

## Running Automated Tests
```powershell
cd backend
pytest -v
```
Tests mock `AIProvider` and `EmbeddingProvider` so automated verification does not depend on live paid Gemini calls.
