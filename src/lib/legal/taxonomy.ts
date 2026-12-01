import type { LawCategoryId, LegalDocumentType, LegalDomainId } from '../../types/legal';

export interface LegalDocumentTypeMeta {
  id: LegalDocumentType;
  label: string;
  authorityRank: number; // Higher = stronger binding legal authority
  bindingNote: string;
}

export const LEGAL_DOCUMENT_TYPES: Record<LegalDocumentType, LegalDocumentTypeMeta> = {
  constitution: {
    id: 'constitution',
    label: 'Constitution',
    authorityRank: 100,
    bindingNote: 'Supreme constitutional law of Pakistan binding on all federal and provincial organs.',
  },
  act: {
    id: 'act',
    label: 'Act of Parliament / Provincial Assembly',
    authorityRank: 90,
    bindingNote: 'Primary enacted legislation passed by Parliament or a Provincial Assembly.',
  },
  ordinance: {
    id: 'ordinance',
    label: 'Ordinance',
    authorityRank: 86,
    bindingNote: 'Promulgated ordinance with statutory force subject to constitutional continuance/approval.',
  },
  amendment: {
    id: 'amendment',
    label: 'Statutory / Constitutional Amendment',
    authorityRank: 88,
    bindingNote: 'Formal amendment modifying an existing Constitution, Act, or Ordinance.',
  },
  judicial_decision: {
    id: 'judicial_decision',
    label: 'Official Judicial Decision / Judgment',
    authorityRank: 85,
    bindingNote: 'Reported judgment of the Supreme Court, High Courts, or statutory tribunals.',
  },
  rules: {
    id: 'rules',
    label: 'Statutory Rules',
    authorityRank: 80,
    bindingNote: 'Subordinate legislation notified by Federal or Provincial Government under an enabling Act.',
  },
  regulations: {
    id: 'regulations',
    label: 'Regulatory Authority Regulations',
    authorityRank: 78,
    bindingNote: 'Binding sector regulations issued by statutory regulators such as OGRA, NEPRA, SBP, PTA, or SECP.',
  },
  gazette_notification: {
    id: 'gazette_notification',
    label: 'Official Gazette Notification',
    authorityRank: 76,
    bindingNote: 'Statutory instrument or commencement/amendment notice published in the Gazette of Pakistan or Provincial Gazette.',
  },
  government_notification: {
    id: 'government_notification',
    label: 'Government Notification / S.R.O.',
    authorityRank: 74,
    bindingNote: 'Official executive notification issued by an authorized ministry or department.',
  },
  regulatory_standard: {
    id: 'regulatory_standard',
    label: 'Official Regulatory Performance & Service Standard',
    authorityRank: 72,
    bindingNote: 'Enforceable service quality, metering, safety, or reliability benchmarks set by a regulator.',
  },
  official_code: {
    id: 'official_code',
    label: 'Official Statutory / Regulatory Code',
    authorityRank: 72,
    bindingNote: 'Consolidated official code (e.g., Grid Code, Distribution Code, Pakistan Code compilation).',
  },
  licence_condition: {
    id: 'licence_condition',
    label: 'Utility / Operator Licence Condition',
    authorityRank: 70,
    bindingNote: 'Binding licence terms imposed by OGRA, NEPRA, or PTA on regulated utilities (e.g., SSGC, SNGPL, DISCOs).',
  },
  regulatory_decision: {
    id: 'regulatory_decision',
    label: 'Regulatory Determination / Decision',
    authorityRank: 68,
    bindingNote: 'Published order or tariff/dispute determination by a statutory regulator or Ombudsman.',
  },
  approved_standard_contract: {
    id: 'approved_standard_contract',
    label: 'Regulator-Approved Standard Supply Contract',
    authorityRank: 66,
    bindingNote: 'Standard consumer supply contract approved by a regulator (e.g., OGRA gas supply contract). Contractual terms govern equipment, rent, and connection duties.',
  },
  rules_of_business: {
    id: 'rules_of_business',
    label: 'Rules of Business',
    authorityRank: 64,
    bindingNote: 'Allocation of ministerial/departmental powers under the Constitution.',
  },
  official_circular: {
    id: 'official_circular',
    label: 'Official Regulator / Departmental Circular',
    authorityRank: 60,
    bindingNote: 'Formal operational directive issued by a regulator (e.g., SBP BPRD circular) or department.',
  },
  consumer_service_manual: {
    id: 'consumer_service_manual',
    label: 'Official Utility Consumer Service Manual / FAQ',
    authorityRank: 58,
    bindingNote: 'Utility company or regulator consumer service terms/FAQ. Represents the utility’s stated position and approved operating terms, distinct from an Act of Parliament.',
  },
  official_complaint_procedure: {
    id: 'official_complaint_procedure',
    label: 'Official Complaint & Escalation Procedure',
    authorityRank: 56,
    bindingNote: 'Verified procedural filing workflow published by a statutory complaint forum.',
  },
  government_policy: {
    id: 'government_policy',
    label: 'Official Government Policy',
    authorityRank: 52,
    bindingNote: 'Policy directive; guides executive discretion unless enacted as binding law/rules.',
  },
  departmental_procedure: {
    id: 'departmental_procedure',
    label: 'Departmental Procedure / SOP',
    authorityRank: 50,
    bindingNote: 'Internal administrative SOP guiding public office workflows.',
  },
};

export function normalizeDocumentType(rawType?: string): LegalDocumentType {
  if (!rawType) return 'act';
  if (rawType in LEGAL_DOCUMENT_TYPES) return rawType as LegalDocumentType;
  switch (rawType) {
    case 'gazette':
      return 'gazette_notification';
    case 'notification':
      return 'government_notification';
    case 'statute':
      return 'act';
    case 'complaint_procedure':
      return 'official_complaint_procedure';
    default:
      return 'act';
  }
}

export interface DomainTaxonomyDefinition {
  id: LegalDomainId;
  code: string;
  label: string;
  labelUr: string;
  categoryBucket: LawCategoryId;
  subdomains: string[];
  isCore26: boolean;
}

export const PAKISTAN_LEGAL_TAXONOMY: DomainTaxonomyDefinition[] = [
  {
    id: 'constitutional_public',
    code: 'A',
    label: 'Constitutional and Public Law',
    labelUr: 'آئینی اور عوامی قانون',
    categoryBucket: 'constitution',
    subdomains: [
      'constitution_of_pakistan',
      'fundamental_rights',
      'constitutional_remedies',
      'federal_provincial_powers',
      'judicial_review',
      'administrative_law',
      'government_accountability',
    ],
    isCore26: true,
  },
  {
    id: 'criminal_law',
    code: 'B',
    label: 'Criminal Law',
    labelUr: 'فوجداری قانون',
    categoryBucket: 'criminal',
    subdomains: [
      'general_criminal_law',
      'offences_against_persons',
      'theft_robbery_property_offences',
      'fraud_cheating_forgery',
      'criminal_defamation',
      'arrest_detention_bail',
      'fir_investigation_trial',
      'evidence_qso',
      'juvenile_criminal_justice',
    ],
    isCore26: true,
  },
  {
    id: 'civil_law',
    code: 'C',
    label: 'Civil Law',
    labelUr: 'دیوانی قانون',
    categoryBucket: 'civil',
    subdomains: [
      'civil_disputes',
      'compensation_damages',
      'injunctions_stay_orders',
      'civil_procedure',
      'recovery_claims',
      'specific_performance',
      'limitation_periods',
    ],
    isCore26: true,
  },
  {
    id: 'family_law',
    code: 'D',
    label: 'Family Law',
    labelUr: 'عائلی قانون',
    categoryBucket: 'family',
    subdomains: [
      'marriage_nikah',
      'divorce_khula',
      'dower_haq_mehr',
      'maintenance',
      'child_custody_guardianship',
      'family_courts_registration',
      'domestic_disputes',
    ],
    isCore26: true,
  },
  {
    id: 'property_land',
    code: 'E',
    label: 'Property and Land Law',
    labelUr: 'جائیداد، زمین اور کرایہ داری قانون',
    categoryBucket: 'property',
    subdomains: [
      'immovable_ownership_possession',
      'transfer_registration_mutation',
      'property_fraud_encroachment',
      'revenue_records',
      'housing_societies_authorities',
      'tenancy_rent_eviction',
      'easements_access_rights',
    ],
    isCore26: true,
  },
  {
    id: 'contract_commercial',
    code: 'F',
    label: 'Contract and Commercial Law',
    labelUr: 'معاہداتی اور تجارتی قانون',
    categoryBucket: 'civil',
    subdomains: [
      'written_oral_agreements',
      'breach_termination',
      'consumer_service_agreements',
      'utility_supply_agreements',
      'partnership_sales',
      'commercial_recovery',
    ],
    isCore26: true,
  },
  {
    id: 'energy_utilities',
    code: 'G',
    label: 'Energy and Utilities Law',
    labelUr: 'توانائی، گیس، بجلی اور یوٹیلیٹی قانون',
    categoryBucket: 'energy_utilities',
    subdomains: [
      'natural_gas',
      'electricity',
      'water_sewerage',
      'other_utilities',
    ],
    isCore26: true,
  },
  {
    id: 'consumer_protection',
    code: 'H',
    label: 'Consumer Protection Law',
    labelUr: 'تحفظِ صارفین قانون',
    categoryBucket: 'consumer',
    subdomains: [
      'defective_products_services',
      'misleading_advertising',
      'warranties_refunds_compensation',
      'consumer_courts_councils',
      'utility_consumer_disputes',
    ],
    isCore26: true,
  },
  {
    id: 'banking_financial',
    code: 'I',
    label: 'Banking and Financial Law',
    labelUr: 'بینکاری اور مالیاتی قانون',
    categoryBucket: 'banking_finance',
    subdomains: [
      'banking_regulation_accounts',
      'unauthorized_deductions_fraud',
      'electronic_fund_transfers',
      'credit_loans_islamic_banking',
      'remittances_payment_systems',
      'financial_consumer_complaints',
    ],
    isCore26: true,
  },
  {
    id: 'labour_employment',
    code: 'J',
    label: 'Labour and Employment Law',
    labelUr: 'محنت اور ملازمت کا قانون',
    categoryBucket: 'labour',
    subdomains: [
      'employment_contracts',
      'salary_minimum_wages_overtime',
      'termination_unfair_dismissal',
      'workplace_safety_compensation',
      'industrial_relations',
      'eobi_social_security',
    ],
    isCore26: true,
  },
  {
    id: 'cybercrime_digital',
    code: 'K',
    label: 'Cybercrime and Digital Law',
    labelUr: 'سائبر کرائم اور ڈیجیٹل قانون',
    categoryBucket: 'cybercrime',
    subdomains: [
      'peca_offences',
      'cyber_harassment_blackmail',
      'unauthorized_access_identity_theft',
      'electronic_evidence_transactions',
      'telecom_internet_regulation',
    ],
    isCore26: true,
  },
  {
    id: 'human_rights',
    code: 'L',
    label: 'Human Rights Law',
    labelUr: 'انسانی حقوق کا قانون',
    categoryBucket: 'human_rights',
    subdomains: [
      'fundamental_human_rights',
      'discrimination_minority_rights',
      'torture_custodial_ill_treatment',
      'trafficking_forced_labour',
      'human_rights_commissions',
    ],
    isCore26: true,
  },
  {
    id: 'womens_rights_protection',
    code: 'M',
    label: "Women's Rights and Protection",
    labelUr: 'خواتین کے حقوق اور تحفظ',
    categoryBucket: 'family',
    subdomains: [
      'workplace_harassment',
      'domestic_violence',
      'womens_property_inheritance',
      'marriage_dower_protection',
      'statutory_ombudsperson_forums',
    ],
    isCore26: true,
  },
  {
    id: 'child_protection',
    code: 'N',
    label: 'Child Protection Law',
    labelUr: 'بچوں کے تحفظ کا قانون',
    categoryBucket: 'human_rights',
    subdomains: [
      'child_abuse_exploitation',
      'child_labour',
      'missing_children_zainab_alert',
      'child_marriage_restraint',
      'juvenile_justice',
    ],
    isCore26: true,
  },
  {
    id: 'healthcare_medical',
    code: 'O',
    label: 'Healthcare and Medical Law',
    labelUr: 'صحت اور طبی قانون',
    categoryBucket: 'healthcare_medical',
    subdomains: [
      'patient_rights_records',
      'hospital_clinic_regulation',
      'medical_negligence_quackery',
      'medicines_drap_regulation',
    ],
    isCore26: true,
  },
  {
    id: 'education_law',
    code: 'P',
    label: 'Education Law',
    labelUr: 'تعلیمی قانون',
    categoryBucket: 'education',
    subdomains: [
      'schools_colleges_fees',
      'universities_hec_attestation',
      'examination_boards',
      'student_rights_grievances',
    ],
    isCore26: true,
  },
  {
    id: 'taxation_revenue',
    code: 'Q',
    label: 'Taxation and Revenue Law',
    labelUr: 'ٹیکس اور ریونیو قانون',
    categoryBucket: 'taxation_revenue',
    subdomains: [
      'income_tax_withholding',
      'sales_tax_provincial_services',
      'customs_excise',
      'property_tax_appeals',
    ],
    isCore26: true,
  },
  {
    id: 'corporate_company',
    code: 'R',
    label: 'Corporate and Company Law',
    labelUr: 'کارپوریٹ اور کمپنی قانون',
    categoryBucket: 'corporate_company',
    subdomains: [
      'incorporation_secp',
      'corporate_governance_directors',
      'shareholders_securities',
      'insolvency_compliance',
    ],
    isCore26: true,
  },
  {
    id: 'immigration_nationality_identity',
    code: 'S',
    label: 'Immigration, Nationality and Identity Law',
    labelUr: 'امیگریشن، شہریت اور شناختی قانون',
    categoryBucket: 'immigration_identity',
    subdomains: [
      'nadra_cnic_registration',
      'passports_dgip',
      'citizenship_nationality',
      'visas_foreigners',
    ],
    isCore26: true,
  },
  {
    id: 'environmental_law',
    code: 'T',
    label: 'Environmental Law',
    labelUr: 'ماحولیاتی قانون',
    categoryBucket: 'environmental',
    subdomains: [
      'air_water_noise_pollution',
      'waste_industrial_emissions',
      'eia_approvals_epa',
    ],
    isCore26: true,
  },
  {
    id: 'transport_traffic',
    code: 'U',
    label: 'Transport and Traffic Law',
    labelUr: 'ٹرانسپورٹ اور ٹریفک قانون',
    categoryBucket: 'transport_traffic',
    subdomains: [
      'motor_vehicle_registration_licences',
      'traffic_violations_challan',
      'public_transport_road_safety',
    ],
    isCore26: true,
  },
  {
    id: 'intellectual_property',
    code: 'V',
    label: 'Intellectual Property Law',
    labelUr: 'املاکِ دانش (کاپی رائٹ و ٹریڈ مارک)',
    categoryBucket: 'intellectual_property',
    subdomains: [
      'copyright_software',
      'trademarks_brands',
      'patents_industrial_designs',
      'ipo_disputes',
    ],
    isCore26: true,
  },
  {
    id: 'insurance_law',
    code: 'W',
    label: 'Insurance Law',
    labelUr: 'انشورنس (بیمہ) قانون',
    categoryBucket: 'insurance',
    subdomains: [
      'life_health_vehicle_insurance',
      'claim_rejection_ombudsman',
      'insurance_contracts_secp',
    ],
    isCore26: true,
  },
  {
    id: 'agricultural_food',
    code: 'X',
    label: 'Agricultural and Food Law',
    labelUr: 'زراعت اور خوراک کا قانون',
    categoryBucket: 'agricultural_food',
    subdomains: [
      'agricultural_land_tenancy',
      'food_safety_adulteration',
      'pesticides_livestock_licensing',
    ],
    isCore26: true,
  },
  {
    id: 'religious_personal_inheritance',
    code: 'Y',
    label: 'Religious, Personal and Inheritance Law',
    labelUr: 'شخصی، مذہبی اور وراثت کا قانون',
    categoryBucket: 'religious_inheritance',
    subdomains: [
      'inheritance_succession_faraid',
      'personal_laws',
      'waqf_religious_endowments',
    ],
    isCore26: true,
  },
  {
    id: 'administrative_service_government',
    code: 'Z',
    label: 'Administrative, Service and Government Law',
    labelUr: 'انتظامی، سروس اور سرکاری قانون',
    categoryBucket: 'administrative_service',
    subdomains: [
      'civil_servants_service_rules',
      'departmental_disciplinary_proceedings',
      'public_procurement_ppra',
      'ombudsmen_rti_tribunals',
    ],
    isCore26: true,
  },
  // Additional specialized domains
  {
    id: 'maritime_shipping',
    code: 'AA',
    label: 'Maritime and Shipping Law',
    labelUr: 'بحری اور شپنگ قانون',
    categoryBucket: 'government_regulations',
    subdomains: ['merchant_shipping', 'admiralty_ports'],
    isCore26: false,
  },
  {
    id: 'aviation_law',
    code: 'AB',
    label: 'Aviation Law',
    labelUr: 'ہوابازی قانون',
    categoryBucket: 'transport_traffic',
    subdomains: ['caa_passenger_rights', 'air_carriage'],
    isCore26: false,
  },
  {
    id: 'election_law',
    code: 'AC',
    label: 'Election Law',
    labelUr: 'انتخابی قانون',
    categoryBucket: 'constitution',
    subdomains: ['elections_act_2017', 'ecp_constituency_disputes'],
    isCore26: false,
  },
  {
    id: 'media_press',
    code: 'AD',
    label: 'Media and Press Regulation',
    labelUr: 'میڈیا اور پریس ضوابط',
    categoryBucket: 'government_regulations',
    subdomains: ['pemra_broadcasting', 'press_council'],
    isCore26: false,
  },
  {
    id: 'competition_law',
    code: 'AE',
    label: 'Competition Law',
    labelUr: 'مسابقتی قانون',
    categoryBucket: 'corporate_company',
    subdomains: ['ccp_cartels_deceptive_marketing'],
    isCore26: false,
  },
  {
    id: 'bankruptcy_insolvency',
    code: 'AF',
    label: 'Bankruptcy and Insolvency Law',
    labelUr: 'دیوالیہ پن کا قانون',
    categoryBucket: 'corporate_company',
    subdomains: ['corporate_restructuring', 'insolvency'],
    isCore26: false,
  },
  {
    id: 'foreign_investment',
    code: 'AG',
    label: 'Foreign Investment Law',
    labelUr: 'غیر ملکی سرمایہ کاری قانون',
    categoryBucket: 'corporate_company',
    subdomains: ['foreign_investment_protection', 'sez_boi'],
    isCore26: false,
  },
  {
    id: 'international_law',
    code: 'AH',
    label: 'International & Treaty Law',
    labelUr: 'بین الاقوامی قانون',
    categoryBucket: 'constitution',
    subdomains: ['treaties_extradition_arbitration'],
    isCore26: false,
  },
  {
    id: 'military_defence_service',
    code: 'AI',
    label: 'Military and Defence Service Law',
    labelUr: 'عسکری اور دفاعی سروس قانون',
    categoryBucket: 'administrative_service',
    subdomains: ['armed_forces_service_acts', 'cantonment_boards'],
    isCore26: false,
  },
  {
    id: 'local_government',
    code: 'AJ',
    label: 'Local Government Law',
    labelUr: 'بلدیاتی قانون',
    categoryBucket: 'government_regulations',
    subdomains: ['municipal_corporations_sanitation', 'union_councils'],
    isCore26: false,
  },
  {
    id: 'public_infrastructure',
    code: 'AK',
    label: 'Public Infrastructure Law',
    labelUr: 'عوامی انفراسٹرکچر قانون',
    categoryBucket: 'government_regulations',
    subdomains: ['ppp_roads_water_works'],
    isCore26: false,
  },
];

export const DOCUMENT_TYPE_BY_ID = new Map<LegalDocumentType, LegalDocumentTypeMeta>(
  Object.values(LEGAL_DOCUMENT_TYPES).map((d) => [d.id, d])
);

export const TAXONOMY_BY_ID = new Map<LegalDomainId, DomainTaxonomyDefinition>(
  PAKISTAN_LEGAL_TAXONOMY.map((d) => [d.id, d])
);

export function mapCategoryToPrimaryDomain(category: LawCategoryId): LegalDomainId {
  switch (category) {
    case 'constitution':
      return 'constitutional_public';
    case 'criminal':
      return 'criminal_law';
    case 'civil':
      return 'civil_law';
    case 'cybercrime':
      return 'cybercrime_digital';
    case 'labour':
      return 'labour_employment';
    case 'consumer':
      return 'consumer_protection';
    case 'family':
      return 'family_law';
    case 'property':
      return 'property_land';
    case 'human_rights':
      return 'human_rights';
    case 'energy_utilities':
      return 'energy_utilities';
    case 'banking_finance':
      return 'banking_financial';
    case 'healthcare_medical':
      return 'healthcare_medical';
    case 'education':
      return 'education_law';
    case 'taxation_revenue':
      return 'taxation_revenue';
    case 'corporate_company':
      return 'corporate_company';
    case 'immigration_identity':
      return 'immigration_nationality_identity';
    case 'environmental':
      return 'environmental_law';
    case 'transport_traffic':
      return 'transport_traffic';
    case 'intellectual_property':
      return 'intellectual_property';
    case 'insurance':
      return 'insurance_law';
    case 'agricultural_food':
      return 'agricultural_food';
    case 'religious_inheritance':
      return 'religious_personal_inheritance';
    case 'administrative_service':
      return 'administrative_service_government';
    case 'government_regulations':
    default:
      return 'administrative_service_government';
  }
}
