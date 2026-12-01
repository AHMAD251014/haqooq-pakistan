# Multi-Domain Legal Classification Evaluation Report

Test Suite: `/tests/legal-intelligence/legalDomainsEvaluationDataset.ts` executed via `npx tsx tests/legal-intelligence/runAuditSuite.ts`.

## 1. Headline Measured Metrics

| Metric | Measured Result |
| :--- | :---: |
| Total Evaluation Queries | **260** (10 per domain) |
| Core Legal Domains Evaluated | **26 / 26** (`A`–`Z`) |
| Primary Domain Classification Accuracy | **260 / 260 (100.00%)** |
| Negative Off-Domain Leaks (`negativeNotDomain`) | **0 / 260 (0.00%)** |
| Confidence Honesty Check | `classification_confidence === null` across all rule classifications |
| Failure Count (`failures`) | **0** |

## 2. Per-Domain Classification Accuracy (`A`–`Z`)

| Domain ID | Queries | Classified Correctly | Excluded Leaks |
| :--- | :---: | :---: | :---: |
| `constitutional_public` (`A`) | 10 | **10 / 10** | 0 |
| `criminal_law` (`B`) | 10 | **10 / 10** | 0 |
| `civil_law` (`C`) | 10 | **10 / 10** | 0 |
| `family_law` (`D`) | 10 | **10 / 10** | 0 |
| `property_land` (`E`) | 10 | **10 / 10** | 0 |
| `contract_commercial` (`F`) | 10 | **10 / 10** | 0 |
| `energy_utilities` (`G`) | 10 | **10 / 10** | 0 |
| `consumer_protection` (`H`) | 10 | **10 / 10** | 0 |
| `banking_financial` (`I`) | 10 | **10 / 10** | 0 |
| `labour_employment` (`J`) | 10 | **10 / 10** | 0 |
| `cybercrime_digital` (`K`) | 10 | **10 / 10** | 0 |
| `human_rights` (`L`) | 10 | **10 / 10** | 0 |
| `womens_rights_protection` (`M`) | 10 | **10 / 10** | 0 |
| `child_protection` (`N`) | 10 | **10 / 10** | 0 |
| `healthcare_medical` (`O`) | 10 | **10 / 10** | 0 |
| `education_law` (`P`) | 10 | **10 / 10** | 0 |
| `taxation_revenue` (`Q`) | 10 | **10 / 10** | 0 |
| `corporate_company` (`R`) | 10 | **10 / 10** | 0 |
| `immigration_nationality_identity` (`S`) | 10 | **10 / 10** | 0 |
| `environmental_law` (`T`) | 10 | **10 / 10** | 0 |
| `transport_traffic` (`U`) | 10 | **10 / 10** | 0 |
| `intellectual_property` (`V`) | 10 | **10 / 10** | 0 |
| `insurance_law` (`W`) | 10 | **10 / 10** | 0 |
| `agricultural_food` (`X`) | 10 | **10 / 10** | 0 |
| `religious_personal_inheritance` (`Y`) | 10 | **10 / 10** | 0 |
| `administrative_service_government` (`Z`) | 10 | **10 / 10** | 0 |

## 3. Disambiguation & Parity Safeguards Verified
- **Utility vs. Property/Tenancy**: `"security deposit"` in gas context stays in `energy_utilities`, while landlord-tenant access disputes mark `cross_domain: true` with `secondary_domains: ['property_land', ...]`.
- **Succession vs. Banking/NADRA**: Deceased bank account / NADRA Succession Certificate (`Section 498-A`, `Succession Act`) routes to `religious_personal_inheritance`, not `banking_financial` or `family_law`.
- **Constitutional Rights vs. Generic Police**: Article `9 / 10 / 10A / 14 / 19A / 25 / 199` phone-search / naka queries route to `constitutional_public` (`fundamental_rights`) with `criminal_law` as secondary.
- **Urdu Substring Safety**: `"رجسٹریشن"` (company registration) does not trigger `"رجسٹری"` (property registry), and `"کاپی رائٹ کی خلاف ورزی"` (copyright infringement) routes to `intellectual_property` rather than `contract_commercial`.
- **Python Backend Parity**: `backend/app/legal/classification_service.py` mirrors all precedence rules and regexes and passes all 8 unit tests in `backend/tests/test_classification_and_gas_meter.py`.
