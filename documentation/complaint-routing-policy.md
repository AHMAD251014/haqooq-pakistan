# Official Complaint Routing Policy

1. **Rule-Based Authority Selection**: LLMs may classify citizen issues, but final authority recommendations are strictly constrained by verified `complaint_authorities` and `complaint_rules` records.
2. **Mandatory Mandate Boundaries**:
   - **Cybercrime (PECA)**: Routes to **NCCIA** (`portal.nccia.gov.pk`), never FIA by default.
   - **Federal vs. Provincial Ombudsmen**: Provincial department maladministration in Punjab, Sindh, KP, or Balochistan routes to the respective Provincial Ombudsman and excludes Wafaqi Mohtasib unless a federal agency is specified.
   - **Banking Escalation**: Concerned Bank CMU (primary) -> SBP Sunwai (secondary) -> Banking Mohtasib (escalation).
   - **Electricity Escalation**: Relevant DISCO / K-Electric (primary) -> NEPRA (escalation).
   - **Healthcare Separation**: Medicine/counterfeit drug complaints route to **DRAP**; hospital/clinic negligence routes to provincial healthcare commissions (PHC, SHCC, KP-HCC, BHCC).
3. **No External Submissions**: Draft preparation tools format summaries locally and never submit complaints directly to government portals.
