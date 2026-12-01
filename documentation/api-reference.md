# API Reference (`/api/v1`)

## Health
- `GET /api/v1/health` — Service liveness.
- `GET /api/v1/db-health` — Database & pgvector readiness.
- `GET /api/v1/info` — AI provider and supported language metadata.

## AI Legal Assistant
- `POST /api/v1/assistant/query` — Grounded multilingual legal inquiry (`simple` / `advanced`, explicit input/output language & jurisdiction).
- `POST /api/v1/assistant/feedback` — Stateless feedback recording without sensitive personal details.

## Know Your Rights & Law Library
- `GET /api/v1/rights/categories`, `GET /api/v1/rights`, `GET /api/v1/rights/search`, `GET /api/v1/rights/{slug}`
- `GET /api/v1/laws`, `GET /api/v1/laws/search`, `GET /api/v1/laws/{id}`, `GET /api/v1/laws/{id}/sections`, `GET /api/v1/laws/sections/{section_id}`

## Official Complaint Authorities & Matching
- `GET /api/v1/authorities`, `GET /api/v1/authorities/search`, `GET /api/v1/authorities/categories`, `GET /api/v1/authorities/jurisdictions`
- `GET /api/v1/authorities/{slug}`, `GET /api/v1/authorities/{slug}/complaint-procedure`, `GET /api/v1/authorities/{slug}/sources`
- `POST /api/v1/complaints/match` — Rule-based authority matching & emergency flags.
- `POST /api/v1/complaints/prepare` — Local draft summary formatter only (never submits externally).

## Administration (JWT Bearer Required)
- `POST /api/v1/admin/auth/login`
- `GET /api/v1/admin/dashboard`
- `POST /api/v1/admin/sources`, `POST /api/v1/admin/documents`, `POST /api/v1/admin/documents/{id}/review`, `POST /api/v1/admin/documents/{id}/publish`
- `POST /api/v1/admin/authorities`, `PATCH /api/v1/admin/authorities/{id}`, `POST /api/v1/admin/authorities/{id}/verify`
- `POST /api/v1/admin/complaint-rules`, `GET /api/v1/admin/audit-logs`
