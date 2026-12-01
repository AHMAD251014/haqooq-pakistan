# AI Safety & Grounding Policy

1. **Strict Grounding & Abstention**: The AI assistant answers strictly from retrieved verified legal chunks. When evidence is missing or insufficient, it must abstain rather than fabricate section numbers or citations.
2. **Citation ID Verification**: All `source_id` references returned by the LLM are verified against the retrieved database records; unknown IDs are stripped.
3. **Prompt Injection Defense**: Both user questions and retrieved legal excerpts are wrapped in explicit untrusted-data delimiters (`<untrusted_user_query>`, `<retrieved_legal_evidence>`). Detected override patterns force safe retrieval-only processing.
4. **Emergency Separation**: Physical danger, abduction, and missing-child queries raise `emergency=true` and prioritize `15` / `1099` safety instructions ahead of procedural queues.
5. **Privacy by Design**: CNICs, phone numbers, emails, and Pakistani IBANs are redacted from operational logs. Raw sensitive user queries are not persisted by default.
