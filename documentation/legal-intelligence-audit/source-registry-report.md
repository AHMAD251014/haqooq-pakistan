# Official Source Registry & Attribution Report

## 1. Domain Allowlist Enforcement
- Both Express (`/server/config.ts` → `SERVER_CONFIG.allowedOfficialDomains`) and FastAPI (`/backend/app/legal/source_registry.py`) enforce a strict **71-domain** official Pakistani government, statutory regulator, court, police, utility, and ombudsperson allowlist:
  - **Federal & Provincial Legislation Portals**: `pakistancode.gov.pk`, `na.gov.pk`, `senate.gov.pk`, `molaw.gov.pk`, `punjablaws.gov.pk`, `sindhlaws.gov.pk`, `kpcode.kp.gov.pk`, `balochistan.gov.pk`, `law.ajk.gov.pk`, `gilgitbaltistan.gov.pk`
  - **Courts & Ombudsmen**: `supremecourt.gov.pk`, `wafaqimohtasib.gov.pk`, `mohtasib.gov.pk`, `ombudsmanpunjab.gov.pk`, `ombudsperson.punjab.gov.pk`, `ombudsmansindh.gov.pk`, `ombudsmankp.gov.pk`, `ombudsmanbalochistan.gov.pk`, `fospah.gov.pk`, `fto.gov.pk`, `fio.gov.pk`, `bankingmohtasib.gov.pk`
  - **Utility Regulators & Gas/Power Companies**: `ogra.org.pk`, `nepra.org.pk`, `ssgc.com.pk`, `sngpl.com.pk`, `ke.com.pk`, `lesco.gov.pk`, `iesco.com.pk`, `fesco.gov.pk`, `mepco.gov.pk`, `gepco.gov.pk`, `pesco.gov.pk`, `hesco.gov.pk`, `sepco.com.pk`, `qesco.com.pk`
  - **Sector Regulators & Citizen Agencies**: `sbp.org.pk`, `sunwai.sbp.org.pk`, `pta.gov.pk`, `complaint.pta.gov.pk`, `nccia.gov.pk`, `portal.nccia.gov.pk`, `fia.gov.pk`, `fbr.gov.pk`, `secp.gov.pk`, `ipo.gov.pk`, `cc.gov.pk`, `drap.gov.pk`, `dra.gov.pk`, `hec.gov.pk`, `nadra.gov.pk`, `dgip.gov.pk`, `eobi.gov.pk`, `nchr.gov.pk`, `mohr.gov.pk`, `zarra.gov.pk`, `phc.org.pk`, `shcc.org.pk`, `ppra.org.pk`, `ecp.gov.pk`, `pemra.gov.pk`, `pfa.gop.pk`, `sfa.gos.pk`, `environment.gov.pk`, `epd.punjab.gov.pk`, `nab.gov.pk`, `citizenportal.gov.pk`, plus provincial police (`punjabpolice.gov.pk`, `sindhpolice.gov.pk`, `kppolice.gov.pk`, `islamabadpolice.gov.pk`).

## 2. Natural Gas & Utility Source Hierarchy & Attribution Audit
To resolve the gas-meter ownership hallucination and avoid attributing a regional FAQ to the wrong regulator or utility:

1. **Primary Statutory Authority (`authority_rank: 90`)**
   - `src-ogra-ordinance-2002`: **Oil and Gas Regulatory Authority Ordinance, 2002** (`ogra.org.pk` / `pakistancode.gov.pk`), jurisdiction `federal`. Governs licensing, metering standards, tariff setting, and consumer complaints across all licensed gas distribution companies in Pakistan.
2. **Binding Regulatory Rules & Approved Contracts (`authority_rank: 78 / 55`)**
   - `src-ogra-regulations-contracts`: **OGRA Natural Gas Regulatory Framework & Approved Gas Supply Contracts**, jurisdiction `federal`. Establishes that pipeline-to-meter distribution infrastructure, metering regulators, and official meters installed under licensee terms remain licensee/company property held on security/meter-rent terms unless explicitly transferred under approved tariff terms, while internal house piping downstream of the meter belongs to the consumer/owner.
3. **Regional Utility Consumer Manuals (`authority_rank: 50`)**
   - `src-ssgc-faq-consumer`: **Sui Southern Gas Company (SSGC) Consumer FAQ** (`https://www.ssgc.com.pk/web/?page_id=111824`), jurisdiction `sindh` (service territory: Sindh & Balochistan). Explicitly states consumer obligations vs. SSGC meter ownership/maintenance and prohibits tampering or unauthorized removal/shifting.
   - `src-sngpl-consumer-terms`: **Sui Northern Gas Pipelines Limited (SNGPL) Consumer Metering Terms** (`sngpl.com.pk`), jurisdiction `punjab` (service territory: Punjab, KP & ICT).
4. **Statutory Dispute Procedure (`authority_rank: 48`)**
   - `src-ogra-complaint-procedure`: **OGRA Complaint Resolution Procedure & Wafaqi Mohtasib Redressal**, jurisdiction `federal`.

## 3. PostgreSQL / FastAPI Sync Status
- Seed definitions in `/backend/app/admin/seed_data/seed.py` and ORM schema migration `/backend/migrations/versions/0002_legal_taxonomy_and_document_types.py` mirror these sources with idempotent upserts (`primary_domain`, `subdomain`, `topic`, `document_type`, `source_authority_rank`, `coverage_status`, `superseded_by_id`).
