# Haqooq Pakistan — Backend Architecture

## Overview
Haqooq Pakistan Phase 2 separates concerns across distinct layers:
1. **API Layer (`app/api/v1/`)**: FastAPI versioned endpoints (`/api/v1/*`) with Pydantic v2 validation, sliding-window rate limiting, and restricted CORS.
2. **Service Layer (`app/services/`)**: Orchestrates legal search, rule-based complaint authority routing, review workflows, and the RAG assistant pipeline.
3. **AI Abstraction (`app/ai/`)**: `AIProvider` and `EmbeddingProvider` decouple Gemini (`google-genai`) from retrieval logic, allowing future provider swaps and an `AI_ENABLED=false` retrieval-only mode.
4. **RAG & Ingestion (`app/rag/`)**: Multi-format extraction (PDF/DOCX/HTML/TXT/JSON), section-aware chunking, hybrid lexical + pgvector retrieval, jurisdiction filtering, and strict citation validation.
5. **Security & Governance (`app/security/`, `app/legal/`)**: Prompt injection detection, PII redaction in logs, official-domain allowlisting, scrypt password hashing, RBAC (`super_admin`, `legal_reviewer`, `content_editor`, `source_verifier`), and immutable audit logging.
