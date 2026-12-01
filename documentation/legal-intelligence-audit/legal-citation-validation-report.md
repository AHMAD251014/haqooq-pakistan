# Legal Citation & Output Validation Report

## 1. Validation Gates Implemented
Implemented identically in TypeScript (`/server/legalAnswerValidator.ts`) and Python (`/backend/app/legal/legal_validation.py`, `/backend/app/rag/generation.py`, `/backend/app/rag/pipeline.py`):

1. **Pre-Generation Retrieval Alignment (`validateRetrievalAlignment`)**:
   - Inspects retrieved chunks against `classification.primary_domain`, `secondary_domains`, `excluded_domains`, and `requestedJurisdiction`.
   - Rejects evidence batches containing excluded domains (e.g., `family_law` retrieved on `energy_utilities`).
   - Triggers automatic **strict-domain retry** (`strictDomainOnly: true`) if initial top candidates drift off-domain, followed by honest abstention if no verified aligned evidence remains.
2. **Post-Generation Output Guardrails (`validateGeneratedAnswer`)**:
   - **Zero Family Law Leak Guard**: Blocks mentions of `Nikah`, `Talaq`, `Khula`, `Haq Mehr`, `MFLO 1961`, or `Family Court` when answering non-family queries (unless explicit succession/inheritance context).
   - **SSGC Overgeneralization Guard**: Ensures SSGC Consumer FAQ (`https://www.ssgc.com.pk/web/?page_id=111824`) is explicitly scoped to SSGC's franchise territory (Sindh & Balochistan) and never attributed to Punjab/KP/ICT or presented as the Oil & Gas Regulatory Authority Ordinance, 2002 itself.
   - **Law-Maker Attribution Guard**: Prevents misstating OGRA Regulations/Contracts as SSGC internal policy or SSGC FAQs as Federal statutes.
3. **Strict Citation Filtering (`validateCitedSources`)**:
   - Filters `cited_sources` so only retrieved, allowlisted, non-excluded, verified documents survive into final API payloads.

## 2. Measured Validation Results
- **Gas Meter Reference Suite (`22 / 22`)**:
  - `alignmentPassed === true` on **22 / 22 (100%)**.
  - `hasFamilyLeak === false` on **22 / 22 (100%)**.
  - Every cited source strictly matches verified utility / property / succession statutes (`src-ogra-ordinance-2002`, `src-ogra-regulations-contracts`, `src-ssgc-faq-consumer`, `src-sngpl-consumer-terms`, `src-ogra-complaint-procedure`, plus cross-domain property/succession/damage statutes where applicable).
- **Multi-Domain Suite (`260 / 260`)**:
  - `validateRetrievalAlignment()` passed **260 / 260 (100%)** with **0 negative leaks**.
- **Python Unit Tests**:
  - `test_retrieval_alignment_rejects_family_law_leak` and `test_answer_validation_prevents_ssgc_overgeneralization_and_family_leak` both **PASS** (`backend/tests/test_classification_and_gas_meter.py`).
