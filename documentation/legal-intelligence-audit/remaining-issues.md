# Honest Remaining Gaps & Limitations Report

Per audit transparency requirements, unresolved gaps are explicitly documented rather than masked behind synthetic data or inflated completeness claims:

## 1. Unpopulated Specialized Legal Domains (`10 / 37`)
The following 10 specialized taxonomy categories currently have **0** verified statutes ingested (`coverage_status: not_yet_researched` across all 8 jurisdictions) and will abstain or require external statutory upload:
1. `maritime_shipping` (`AA`)
2. `aviation_law` (`AB`)
3. `election_law` (`AC`)
4. `media_press` (`AD`)
5. `competition_law` (`AE`)
6. `bankruptcy_insolvency` (`AF`)
7. `foreign_investment` (`AG`)
8. `international_law` (`AH`)
9. `military_defence_service` (`AI`)
10. `public_infrastructure` (`AK`)

## 2. Provincial Jurisdiction Gaps (`6 / 7` Provinces/Territories)
- `incompleteJurisdictions`: `['sindh', 'kp', 'balochistan', 'ict', 'gb', 'ajk']`.
- While Federal statutes cover baseline matters nationwide (`domain_supported`), **direct provincial statutes** remain thin outside Punjab (`< 2` directly verified provincial enactments per jurisdiction).
- **Gilgit-Baltistan (`gb`) & Azad Jammu & Kashmir (`ajk`)**: Marked `coverage_incomplete` across all populated domains because Federal Acts require explicit extension/adoption Orders/Acts to apply in GB and AJK.
- **Pending Review Draft**: 1 Balochistan item (`sec-balochistan-draft`) remains at `needs_review / pending_verification` and is excluded from public RAG citations until reviewer approval.

## 3. Multilingual Script Detection & Corpus Parity
- Legal Domain Classification is **100% (`260/260`)** across all 7 languages, but raw **script language tagging** achieved `3/4` on Pashto (`ps`) and `3/5` on Punjabi Shahmukhi (`pa`) because formal Perso-Arabic legal terms overlap heavily with Urdu vocabulary when no distinctive regional particles/characters (`ټ/ډ/ړ/ځ/څ` or `توں/نوں/دا`) appear in short queries.
- Sindhi (`sd`), Pashto (`ps`), and Punjabi (`pa`) static catalog summaries exist across core entries, whereas deeper full-statute translations still default to English/Urdu source texts.

## 4. Preview Container Runtime Notes
- **Python FastAPI / SQLAlchemy Runtime**: The current Node preview container includes `python3` (3.11.2), allowing syntax verification (`py_compile`) and pure-Python unit tests (`backend/tests/test_classification_and_gas_meter.py` → `8/8 OK`), but does **not** preinstall `fastapi`, `sqlalchemy`, `pgvector`, or `alembic`. Full FastAPI integration & PostgreSQL migration `0002_legal_taxonomy_and_document_types.py` execution must run in the Python/Postgres environment (Docker/Vercel FastAPI service).
- **Live Gemini Reasoning**: Live LLM synthesis (`gemini-4-hydrogen`) and embeddings (`gemini-embedding-2`) require a configured `GEMINI_API_KEY`; without it, `/server/assistantEngine.ts` uses deterministic statute-grounded structured legal extraction so zero unverified claims are emitted.
