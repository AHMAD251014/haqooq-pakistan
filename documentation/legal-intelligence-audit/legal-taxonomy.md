# Legal Taxonomy Report (37 Domains & 20 Document Types)

## 1. Taxonomy Architecture
Both TypeScript (`/src/lib/legal/taxonomy.ts`, `/src/types/legal.ts`) and Python (`/backend/app/legal/taxonomy.py`) share a synchronized **37-domain legal taxonomy** (`A`–`AK`) and **20-document-type authority hierarchy**.

- **Total Legal Domains**: `37` (`A` through `Z` = 26 Core Evaluated Domains; `AA` through `AK` = 11 Specialized Regulatory/Statutory Domains)
- **Total Document Types**: `20` ordered by legal authority rank

## 2. 20 Document Types & Authority Rank Hierarchy

| Rank | Document Type ID | Category Role |
| :---: | :--- | :--- |
| 100 | `constitution` | Supreme Constitutional Provision (Constitution of Pakistan, 1973) |
| 98 | `constitutional_amendment` / `amendment` | Constitutional / Statutory Amendment |
| 95 | `statute` | Codified Federal/Provincial Enactment (e.g., PPC, CrPC, CPC, MFLO) |
| 92 | `act` | Act of Parliament / Provincial Assembly |
| 90 | `ordinance` | Presidential / Governor Ordinance (e.g., OGRA Ordinance 2002) |
| 88 | `supreme_court_judgment` | Binding Supreme Court Precedent (Article 189) |
| 84 | `high_court_judgment` | High Court Precedent (Article 201) |
| 80 | `rules` | Statutory Rules framed under parent Act |
| 78 | `regulations` | Regulatory Authority Regulations (e.g., OGRA / NEPRA / SECP Regulations) |
| 75 | `gazette_notification` | Official Gazette Notification |
| 74 | `government_notification` | Ministry / Cabinet Notification |
| 72 | `rules_of_business` | Federal / Provincial Rules of Business |
| 70 | `regulatory_standard` | Technical / Service Quality Standard (NEPRA/OGRA) |
| 68 | `code_of_practice` | Statutory Code of Conduct / Practice |
| 66 | `licence_condition` | Utility / Licensee Licence Condition |
| 64 | `regulatory_decision` | Tribunal / Regulator Adjudication |
| 62 | `policy_directive` | Federal / Provincial Policy Directive |
| 60 | `circular` | Regulator Circular (e.g., SBP Circulars) |
| 55 | `approved_standard_contract` | Regulator-Approved Standard Consumer Contract |
| 50 | `consumer_service_manual` | Utility FAQ / Consumer Service Manual (`ssgc.com.pk`, `sngpl.com.pk`) |
| 48 | `complaint_procedure` | Statutory Ombudsperson / Portal Complaint Procedure |
| 46 | `departmental_procedure` | Departmental / Administrative Grievance Procedure |

## 3. All 37 Legal Domains (`A`–`AK`)

- **Core 26 Domains (`A`–`Z`)**:
  - `A`: `constitutional_public` (Constitutional & Public Law)
  - `B`: `criminal_law` (Criminal Law & Police Procedure)
  - `C`: `civil_law` (Civil Procedure & Remedies)
  - `D`: `family_law` (Family & Personal Status Law)
  - `E`: `property_land` (Property, Land Revenue & Tenancy)
  - `F`: `contract_commercial` (Contract & Commercial Law)
  - `G`: `energy_utilities` (Energy, Natural Gas, Electricity & Water Utilities)
  - `H`: `consumer_protection` (Consumer Protection & Defective Goods/Services)
  - `I`: `banking_financial` (Banking, FinTech & Financial Regulation)
  - `J`: `labour_employment` (Labour, Wages & Employment Law)
  - `K`: `cybercrime_digital` (Cybercrime, PECA & Telecom Regulation)
  - `L`: `human_rights` (Human Rights & Statutory Commissions)
  - `M`: `womens_rights_protection` (Women's Rights & Workplace Harassment)
  - `N`: `child_protection` (Child Protection & Juvenile Justice)
  - `O`: `healthcare_medical` (Healthcare, Patients' Rights & Drug Regulation)
  - `P`: `education_law` (Higher Education, HEC & School Regulation)
  - `Q`: `taxation_revenue` (Taxation, Customs & Federal Tax Ombudsman)
  - `R`: `corporate_company` (Corporate Governance & Companies Act 2017)
  - `S`: `immigration_nationality_identity` (CNIC, Passports & Citizenship Law)
  - `T`: `environmental_law` (Environmental Protection & EPA Enforcement)
  - `U`: `transport_traffic` (Traffic Laws, Motor Vehicles & Highways)
  - `V`: `intellectual_property` (Intellectual Property & IPO-Pakistan)
  - `W`: `insurance_law` (Insurance Ordinance 2000 & FIO)
  - `X`: `agricultural_food` (Agriculture, Food Safety & Tenancy)
  - `Y`: `religious_personal_inheritance` (Succession, Faraid & Section 498-A PPC)
  - `Z`: `administrative_service_government` (Civil Servants, Service Tribunals & Ombudsmen)
- **Extended 11 Specialized Domains (`AA`–`AK`)**:
  - `AA`: `maritime_shipping` | `AB`: `aviation_law` | `AC`: `election_law` | `AD`: `media_press` | `AE`: `competition_law` | `AF`: `bankruptcy_insolvency` | `AG`: `foreign_investment` | `AH`: `international_law` | `AI`: `military_defence_service` | `AJ`: `local_government` | `AK`: `public_infrastructure`
