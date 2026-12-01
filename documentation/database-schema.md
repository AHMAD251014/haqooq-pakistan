# Database Schema

All schema changes are managed through Alembic migrations (`backend/migrations/`). Existing PostgreSQL volumes are never dropped automatically.

## Core Tables
- `jurisdictions` & `cities_districts`: Federal / National, Sindh, Punjab, KP, Balochistan, ICT, GB, AJK, plus district/tehsil metadata.
- `legal_sources`: Official provenance (`original_url`, `official_domain`, `verification_status`, `last_verified_date`, `reviewer_id`).
- `legal_documents` & `legal_sections`: Constitutions, Acts, Ordinances, Rules, Notifications, Gazettes with workflow statuses (`draft`, `extracted`, `needs_review`, `approved`, `published`, `superseded`, `archived`).
- `legal_chunks`: RAG retrieval units storing `chunk_content`, `page_reference`, `section_reference`, `embedding_model`, `embedding_dimensions`, and `embedding_vector` (pgvector), indexed for PostgreSQL full-text search.
- `complaint_authorities` + normalized child tables (`authority_contacts`, `authority_jurisdictions`, `authority_complaint_categories`, `authority_evidence_requirements`, `authority_escalation_paths`, `authority_official_sources`, `complaint_procedures`).
- `complaint_categories` & `complaint_rules`: Parent-child categories and rule-based routing priorities.
- `admin_users`, `verification_records`, `audit_logs`: RBAC accounts and full mutation audit trail.
