# Gas Meter Ownership & Natural Gas Reference Test Report

Test Suite: `/tests/legal-intelligence/gasMeterReferenceSuite.ts` (22 cases: 18 natural-gas utility + 4 cross-domain disputes) executed via `npx tsx tests/legal-intelligence/runAuditSuite.ts`.

## 1. Aggregate Results

| Metric | Measured Result |
| :--- | :---: |
| Total Cases Executed | **22** (`GM-01`..`GM-18`, `GM-CD-01`..`GM-CD-04`) |
| Total Passed | **22 / 22 (100.00%)** |
| Family Law Leaks | **0 / 22 (0.00%)** |
| Alignment Validation Passed | **22 / 22 (100.00%)** |

## 2. Case-by-Case Execution Table

| ID | Lang | Jurisdiction | Domain / Subdomain | Topic | Cross-Domain | Family Leak | Top Retrieved Sources (Score) | Result |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| `GM-01` | `en` | `federal` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (361), `src-ssgc-faq-consumer` (294) | **PASS** |
| `GM-02` | `roman_ur` | `federal` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (427), `src-ssgc-faq-consumer` (342) | **PASS** |
| `GM-03` | `roman_ur` | `sindh` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (375), `src-ssgc-faq-consumer` (322) | **PASS** |
| `GM-04` | `en` | `punjab` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (377), `src-sngpl-consumer-terms` (316) | **PASS** |
| `GM-05` | `ur` | `federal` | `energy_utilities/natural_gas` | `natural_gas_regulation_and_consumer_rights` | No | No | `src-ogra-ordinance-2002` (433), `src-ssgc-faq-consumer` (358) | **PASS** |
| `GM-06` | `en` | `federal` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (469), `src-ogra-regulations-contracts` (417) | **PASS** |
| `GM-07` | `en` | `sindh` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (407), `src-ogra-regulations-contracts` (389) | **PASS** |
| `GM-08` | `en` | `federal` | `energy_utilities/natural_gas` | `natural_gas_regulation_and_consumer_rights` | No | No | `src-ogra-ordinance-2002` (447), `src-ogra-regulations-contracts` (307) | **PASS** |
| `GM-09` | `en` | `kp` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (425), `src-ogra-regulations-contracts` (379) | **PASS** |
| `GM-10` | `en` | `punjab` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (395), `src-ogra-regulations-contracts` (341) | **PASS** |
| `GM-11` | `roman_ur` | `balochistan` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (483), `src-ogra-regulations-contracts` (355) | **PASS** |
| `GM-12` | `sd` | `sindh` | `energy_utilities/natural_gas` | `natural_gas_regulation_and_consumer_rights` | No | No | `src-ogra-ordinance-2002` (397), `src-ogra-regulations-contracts` (263) | **PASS** |
| `GM-13` | `ps` | `kp` | `energy_utilities/natural_gas` | `natural_gas_regulation_and_consumer_rights` | No | No | `src-ogra-ordinance-2002` (415), `src-ogra-regulations-contracts` (289) | **PASS** |
| `GM-14` | `en` | `ict` | `energy_utilities/natural_gas` | `natural_gas_regulation_and_consumer_rights` | No | No | `src-ogra-ordinance-2002` (409), `src-sngpl-consumer-terms` (296) | **PASS** |
| `GM-15` | `en` | `punjab` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (371), `src-sngpl-consumer-terms` (306) | **PASS** |
| `GM-16` | `en` | `sindh` | `energy_utilities/natural_gas` | `gas_meter_tenancy_and_access_dispute` | Yes | No | `src-ogra-ordinance-2002` (423), `src-ogra-regulations-contracts` (313) | **PASS** |
| `GM-17` | `en` | `federal` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (379), `src-ogra-regulations-contracts` (341) | **PASS** |
| `GM-18` | `roman_ur` | `punjab` | `energy_utilities/natural_gas` | `gas_meter_ownership` | No | No | `src-ogra-ordinance-2002` (409), `src-sngpl-consumer-terms` (324) | **PASS** |
| `GM-CD-01` | `en` | `sindh` | `energy_utilities/natural_gas` | `gas_meter_tenancy_and_access_dispute` | Yes | No | `src-ogra-ordinance-2002` (427), `src-ogra-regulations-contracts` (375) | **PASS** |
| `GM-CD-02` | `en` | `punjab` | `energy_utilities/natural_gas` | `gas_connection_transfer_on_property_sale` | Yes | No | `src-ogra-ordinance-2002` (395), `src-ogra-regulations-contracts` (323) | **PASS** |
| `GM-CD-03` | `en` | `federal` | `energy_utilities/natural_gas` | `gas_connection_succession_and_transfer` | Yes | No | `src-ogra-ordinance-2002` (401), `src-ogra-regulations-contracts` (365) | **PASS** |
| `GM-CD-04` | `en` | `federal` | `energy_utilities/natural_gas` | `gas_meter_third_party_damage` | Yes | No | `src-ogra-ordinance-2002` (361), `src-ogra-regulations-contracts` (289) | **PASS** |
