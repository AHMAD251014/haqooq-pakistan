# Legal Domain & Jurisdiction Coverage Report (37 × 8 Matrix)

Source: Live execution of `getLegalCoverageReport()` from `/server/knowledgeStore.ts` (surfaced in UI at `/admin` → *Coverage Matrix (37×8)* and API `GET /api/v1/admin/coverage`).

## 1. Aggregate Inventory Summary

| Metric | Measured Value |
| :--- | :---: |
| Total Legal Domains in Taxonomy | **37** |
| Total Registered Official Sources | **36** |
| Total Statutory Laws (`constitution`, `act`, `ordinance`, `amendment`) | **32** |
| Total Sections & Provisions Indexed | **38** |
| Total Regulations / Rules Indexed | **1** |
| Total Approved Standard Contracts & Consumer Manuals | **4** |
| Total Complaint Procedures | **1** |
| Verified & Published Documents | **37** |
| Pending Verification Documents | **1** (`sec-balochistan-draft`) |
| Superseded / Archived Documents | **0** |
| Failed Ingestion Jobs / Failed Retrieval Cases Recorded | **0 / 0** |

## 2. Provincial Jurisdiction Completeness

- **Federal Baseline**: `sources_verified` across all 26 core domains (`A`–`Z`) plus `AJ` (`local_government`).
- **Punjab**: Direct provincial verified statutes present for `property_land`, `consumer_protection`, `labour_employment`, and `agricultural_food`; federal baseline inherited (`domain_supported`) across remaining core domains.
- **Incomplete Provincial Jurisdictions (`directProvincialVerified < 2`)**:
  `sindh`, `kp`, `balochistan`, `ict`, `gb`, `ajk`
  *(Note: Gilgit-Baltistan [`gb`] and Azad Jammu & Kashmir [`ajk`] are explicitly flagged `coverage_incomplete` across core domains rather than assuming Pakistani federal statutes apply automatically without AJK/GB adaptation notices.)*

## 3. Domains With Missing Sources (`not_yet_researched` across all 8 jurisdictions)

10 specialized domains currently have **0** verified documents (`10 / 37`) and are transparently labeled `not_yet_researched`:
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

## 4. Per-Domain Verified Count (`A`–`AK`)

- **Core `A`–`Z` Verified Documents (`primary` or `secondary` domain mapping)**:
  `constitutional_public` (3), `criminal_law` (4), `civil_law` (3), `family_law` (2), `property_land` (4), `contract_commercial` (7), `energy_utilities` (6), `consumer_protection` (14), `banking_financial` (1), `labour_employment` (2), `cybercrime_digital` (3), `human_rights` (3), `womens_rights_protection` (1), `child_protection` (1), `healthcare_medical` (1), `education_law` (1), `taxation_revenue` (1), `corporate_company` (2), `immigration_nationality_identity` (1), `environmental_law` (1), `transport_traffic` (1), `intellectual_property` (1), `insurance_law` (1), `agricultural_food` (2), `religious_personal_inheritance` (1), `administrative_service_government` (8).
- **`local_government` (`AJ`)**: 1 verified cross-mapped document (`Federal` `sources_verified`, `GB/AJK` `coverage_incomplete`).
