# Root Cause Analysis: Off-Domain Retrieval & Unchecked Citation Synthesis

## 1. Incident Summary
Queries regarding residential natural gas equipment ownership — specifically:
- `"Who owns the gas meter installed at my house?"` (`GM-01`)
- `"Gas meter kis ka hota hai?"` (`GM-02`)
- `"SSGC ka meter meri property hai ya company ki?"` (`GM-03`)

previously failed to route into `energy_utilities / natural_gas` and instead surfaced irrelevant Family Law, Criminal Procedure (`CrPC 103`), Workplace Harassment, or Cybercrime sources.

## 2. Diagnostic Breakdown (Before vs. After)

| Diagnostic Dimension | Before Fix | After Fix |
| :--- | :--- | :--- |
| **Raw Query** | `"Who owns the gas meter installed at my house?"` | `"Who owns the gas meter installed at my house?"` |
| **Detected Language & Normalization** | Basic regex tokenization without utility synonym expansion | `detectLanguageAndNormalize()` in `server/assistantEngine.ts` (and `backend/app/rag/pipeline.py`) normalizes EN/UR/Roman UR/SD/PS/PA and extracts gas utility keywords |
| **Classified Primary Domain** | None (unclassified flat search across `category` buckets) | `energy_utilities` (`server/legalClassifier.ts`, `backend/app/legal/classification_service.py`) |
| **Classified Subdomain & Topic** | Missing | `subdomain: natural_gas`, `topic: gas_meter_ownership` |
| **Secondary Domains** | None | `['consumer_protection', 'contract_commercial']` |
| **Excluded Domains** | None | `['family_law']` (dropped unless query explicitly raises inheritance/succession `SUCCESSION_RE`) |
| **Clarifications Triggered** | None | Prompts user to confirm utility (`SSGC` for Sindh/Balochistan vs. `SNGPL` for Punjab/KP/ICT) and province when omitted |
| **Retrieval Filter Applied** | Unbounded keyword + semantic similarity | Domain-gated + workflow/verification-status filter + supersession exclusion + regional boost |
| **Why Family Law Appeared Before** | Broad semantic vector match + substring matching on household terms (`house`, `property`) with `family_law` having high corpus density | Blocked by `excluded_domains: ['family_law']`, semantic score bounded to `<= 28`, and semantic credit gated on non-excluded domain/lexical overlap (`server/knowledgeStore.ts`) |
| **Why Utilities Were Missing Before** | Only broad `consumer` / `police` / `family` seeds existed; no OGRA Ordinance 2002, OGRA Approved Contracts, SSGC FAQ, or SNGPL Terms | Added verified utility sources (`src-ogra-ordinance-2002`, `src-ogra-regulations-contracts`, `src-ogra-complaint-procedure`, `src-ssgc-faq-consumer`, `src-sngpl-consumer-terms`, `src-nepra-electricity-framework`) |
| **Top Chunks After Fix (`GM-01`)** | Off-domain family/civil records | `src-ogra-ordinance-2002` (score `361`), `src-ssgc-faq-consumer` (score `294`) |
| **Validation Before Output** | Unchecked LLM/template answer synthesis | `validateRetrievalAlignment()` and `validateGeneratedAnswer()` (`server/legalAnswerValidator.ts`, `backend/app/legal/legal_validation.py`) with strict-domain retry |
| **SSGC Attribution Guardrail** | Risk of overgeneralizing SSGC policy to all Pakistan | Enforced rule: SSGC Consumer FAQ (`https://www.ssgc.com.pk/web/?page_id=111824`) applies to SSGC franchise areas (Sindh/Balochistan); OGRA Ordinance 2002 applies nationwide; SNGPL serves Punjab/KP/ICT |
| **Confidence Honesty** | Synthetic confidence numbers or uncalibrated heuristics | `classification_confidence: null` for deterministic classifier output |
| **Reference Suite Outcome** | 0/22 verified utility pass; frequent Family Law leaks | **22/22 passed (`100%`), 0 Family Law leaks** |
