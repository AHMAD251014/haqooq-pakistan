export type SupportedLocale = 'en' | 'ur' | 'sd' | 'ps' | 'pa';

export type AnswerLanguage =
  | 'en'
  | 'ur'
  | 'sd'
  | 'ps'
  | 'pa'
  | 'roman_ur';

export type InputLanguage =
  | 'auto'
  | 'en'
  | 'ur'
  | 'sd'
  | 'ps'
  | 'pa'
  | 'roman_ur'
  | 'roman_pa'
  | 'mixed';

export type ExperienceMode = 'simple' | 'advanced';

export type ThemeMode = 'light' | 'dark' | 'system';

export type TextSizeSetting = 'normal' | 'large' | 'xlarge';

export type JurisdictionId =
  | 'federal'
  | 'sindh'
  | 'punjab'
  | 'kp'
  | 'balochistan'
  | 'ict'
  | 'gb'
  | 'ajk';

export type VerificationStatus =
  | 'demo_placeholder'
  | 'pending_verification'
  | 'verified_reference';

export interface Jurisdiction {
  id: JurisdictionId;
  name: Record<SupportedLocale, string>;
  scopeNote: Record<SupportedLocale, string>;
  sampleCities: string[];
}

export interface LanguagePreference {
  interfaceLocale: SupportedLocale;
  preferredAnswerLanguage: AnswerLanguage;
  questionInputLanguage: InputLanguage;
}

export interface LegalSource {
  id: string;
  title: string;
  provisionLabel: string;
  jurisdiction: JurisdictionId;
  sourceName: string;
  officialUrlPlaceholder: string | null;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
  documentType?: LegalDocumentType;
  authorityNotice?: string;
}

export interface RightsCategory {
  id: string;
  slug: string;
  iconName: string;
  title: Record<SupportedLocale, string>;
  simpleDescription: Record<SupportedLocale, string>;
  advancedDescription: Record<SupportedLocale, string>;
  featured?: boolean;
}

export interface RightItem {
  id: string;
  slug: string;
  categorySlug: string;
  popular: boolean;
  jurisdictions: JurisdictionId[];
  title: Record<SupportedLocale, string>;
  simpleIntro: Record<SupportedLocale, string>;
  advancedOverview: Record<SupportedLocale, string>;
  whyItMatters: Record<SupportedLocale, string>;
  whenItApplies: Record<SupportedLocale, string[]>;
  exampleSituation: Record<SupportedLocale, string>;
  potentialActions: Record<SupportedLocale, string[]>;
  evidenceToPreserve: Record<SupportedLocale, string[]>;
  sources: LegalSource[];
  relatedSlugs: string[];
  verificationStatus: VerificationStatus;
  lastUpdated: string;
}

export type LegalDocumentType =
  | 'constitution'
  | 'act'
  | 'ordinance'
  | 'rules'
  | 'regulations'
  | 'amendment'
  | 'gazette_notification'
  | 'government_notification'
  | 'regulatory_standard'
  | 'official_code'
  | 'licence_condition'
  | 'regulatory_decision'
  | 'approved_standard_contract'
  | 'consumer_service_manual'
  | 'official_complaint_procedure'
  | 'government_policy'
  | 'judicial_decision'
  | 'official_circular'
  | 'rules_of_business'
  | 'departmental_procedure';

export type LegalDomainId =
  | 'constitutional_public'
  | 'criminal_law'
  | 'civil_law'
  | 'family_law'
  | 'property_land'
  | 'contract_commercial'
  | 'energy_utilities'
  | 'consumer_protection'
  | 'banking_financial'
  | 'labour_employment'
  | 'cybercrime_digital'
  | 'human_rights'
  | 'womens_rights_protection'
  | 'child_protection'
  | 'healthcare_medical'
  | 'education_law'
  | 'taxation_revenue'
  | 'corporate_company'
  | 'immigration_nationality_identity'
  | 'environmental_law'
  | 'transport_traffic'
  | 'intellectual_property'
  | 'insurance_law'
  | 'agricultural_food'
  | 'religious_personal_inheritance'
  | 'administrative_service_government'
  | 'maritime_shipping'
  | 'aviation_law'
  | 'election_law'
  | 'media_press'
  | 'competition_law'
  | 'bankruptcy_insolvency'
  | 'foreign_investment'
  | 'international_law'
  | 'military_defence_service'
  | 'local_government'
  | 'public_infrastructure';

export type LawCategoryId =
  | 'constitution'
  | 'criminal'
  | 'civil'
  | 'cybercrime'
  | 'labour'
  | 'consumer'
  | 'family'
  | 'property'
  | 'human_rights'
  | 'government_regulations'
  | 'energy_utilities'
  | 'banking_finance'
  | 'healthcare_medical'
  | 'education'
  | 'taxation_revenue'
  | 'corporate_company'
  | 'immigration_identity'
  | 'environmental'
  | 'transport_traffic'
  | 'intellectual_property'
  | 'insurance'
  | 'agricultural_food'
  | 'religious_inheritance'
  | 'administrative_service';

export interface LegalClassificationResult {
  primary_domain: LegalDomainId;
  subdomain: string;
  topic: string;
  secondary_domains: LegalDomainId[];
  jurisdiction: JurisdictionId | null;
  respondent_type: string | null;
  required_clarifications: string[];
  classification_confidence: number | null;
  issue_types: string[];
  relevant_authorities: string[];
  excluded_domains: LegalDomainId[];
  cross_domain: boolean;
}

export interface LawSectionBreakdown {
  section: string;
  meaning: string;
}

export interface LawRealLifeExample {
  scenarioTitle: string;
  whatHappened: string;
  howLawApplies: string;
  stepByStepAdvice: string[];
}

export interface LawLawyerExplanation {
  advisorHeadline: Record<SupportedLocale, string>;
  howALawyerExplainsIt: Record<SupportedLocale, string>;
  keyProvisions: LawSectionBreakdown[];
  realLifeExamples: LawRealLifeExample[];
  commonMistakes: string[];
  recommendedAuthorityId?: string;
  recommendedAuthorityLabel?: string;
}

export interface LawDocument {
  id: string;
  title: string;
  shortTitle: string;
  category: LawCategoryId;
  primaryDomain?: LegalDomainId;
  subdomain?: string;
  topic?: string;
  secondaryDomains?: LegalDomainId[];
  documentType?: LegalDocumentType;
  jurisdiction: JurisdictionId;
  year: string;
  provisionReference: string;
  originalTextNotice: string;
  simpleExplanation: Record<SupportedLocale, string>;
  advancedAnalysis: Record<SupportedLocale, string>;
  practicalRelevance: Record<SupportedLocale, string>;
  relatedProvisions: string[];
  sourceName: string;
  officialUrlPlaceholder: string | null;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
  lawyerExplanation?: LawLawyerExplanation;
}

export interface UserQuery {
  text: string;
  interfaceLocale: SupportedLocale;
  inputLanguage: InputLanguage;
  answerLanguage: AnswerLanguage;
  jurisdiction: JurisdictionId;
  cityOrDistrict?: string;
  mode: ExperienceMode;
}

export interface AssistantStructuredResponse {
  id: string;
  detectedTopic: string;
  answerLanguage: AnswerLanguage;
  jurisdictionNote: string;
  requiresEmergencyBanner: boolean;
  understandingSituation: string;
  possibleRights: string[];
  relevantLawSummary: string;
  advancedLegalNotes: string;
  whatYouCanDoNext: string[];
  possibleComplaintChannels: string[];
  documentsToPreserve: string[];
  whenToConsultLawyer: string;
  sources: LegalSource[];
  isDemonstration: true;
  generatedAt: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  inputLanguage?: InputLanguage;
  structured?: AssistantStructuredResponse;
}

export interface AssistantConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: AssistantMessage[];
}

export interface ActionGuide {
  id: string;
  slug: string;
  iconName: string;
  title: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  understandSituation: string;
  possibleLegalIssue: string;
  relevantAuthorityNote: string;
  complaintProcessSteps: string[];
  documentsToPrepare: string[];
  officialChannelStatus: string;
  followUpSteps: string[];
  verificationStatus: VerificationStatus;
}

export interface ComplaintGuideInput {
  categoryId: string;
  jurisdiction: JurisdictionId;
  cityOrDistrict: string;
  authorityType: string;
}

export interface ComplaintGuide {
  issueDescription: string;
  responsibleAuthorityNote: string;
  jurisdictionReminder: string;
  preparationSteps: string[];
  documentsChecklist: string[];
  informationToRecord: string[];
  submissionChannelsNote: string;
  followUpGuidance: string[];
  professionalAssistanceAdvice: string;
  verificationStatus: VerificationStatus;
}

export type DocumentAssistanceType =
  | 'explain_document'
  | 'legal_notice'
  | 'agreement'
  | 'complaint_draft'
  | 'application'
  | 'request_letter'
  | 'clause_review';

export interface DocumentAnalysis {
  documentType: DocumentAssistanceType;
  outputLanguage: AnswerLanguage;
  summary: string;
  keyPoints: string[];
  clausesToWatch: string[];
  generatedDraft: string;
  isDemonstration: true;
}

export interface FeedbackSubmission {
  name: string;
  email: string;
  subject: string;
  category:
    | 'incorrect_info'
    | 'translation_correction'
    | 'accessibility'
    | 'general_question'
    | 'suggestion';
  message: string;
}

export type ComplaintCategoryId =
  | 'cybercrime'
  | 'police_law_enforcement'
  | 'crime_criminal'
  | 'government_departments'
  | 'corruption_misconduct'
  | 'human_rights'
  | 'workplace_harassment'
  | 'employment_labour'
  | 'consumer_complaints'
  | 'banking_finance'
  | 'electricity_power'
  | 'gas_petroleum'
  | 'telecom_internet'
  | 'property_land'
  | 'family_womens_rights'
  | 'child_protection'
  | 'education_universities'
  | 'healthcare_hospitals'
  | 'tax_revenue'
  | 'immigration_passport_id'
  | 'environment'
  | 'transport_traffic'
  | 'water_sanitation_municipal'
  | 'other_government';

export type RespondentType =
  | 'private_individual'
  | 'private_company'
  | 'govt_employee'
  | 'govt_department'
  | 'police_officer'
  | 'bank_financial'
  | 'utility_company'
  | 'online_platform'
  | 'employer'
  | 'landlord'
  | 'educational_institution'
  | 'other_org';

export type SubmissionMethod = 'online' | 'phone' | 'email' | 'in-person' | 'postal';

export type AuthorityVerificationStatus =
  | 'verified'
  | 'needs-review'
  | 'unavailable';

export interface ComplaintCategoryMeta {
  id: ComplaintCategoryId;
  iconName: string;
  title: Record<SupportedLocale, string>;
  shortDesc: Record<SupportedLocale, string>;
}

export interface ComplaintAuthority {
  id: string;
  name: string;
  shortName?: string;
  organizationType: string;
  level: 'federal' | 'provincial' | 'local';
  jurisdictions: JurisdictionId[];
  categories: ComplaintCategoryId[];
  respondentTypes: RespondentType[];
  acceptedIssues: string[];
  excludedIssues: string[];
  description: Record<SupportedLocale, string>;
  simpleExplanation: Record<SupportedLocale, string>;
  officialWebsite?: string;
  complaintPortal?: string;
  helpline?: string;
  email?: string;
  officeLocator?: string;
  externalPortalLanguages: string;
  submissionMethod: SubmissionMethod[];
  priorSteps?: string[];
  requiredDocuments?: string[];
  complaintProcedure: Record<SupportedLocale, string[]>;
  escalationOptions?: string[];
  relatedAuthorityIds?: string[];
  officialSources: string[];
  verificationStatus: AuthorityVerificationStatus;
  lastVerified?: string;
  notes?: string[];
}

export interface AuthorityMatchResult {
  authority: ComplaintAuthority;
  rank: 'primary' | 'secondary' | 'escalation';
  score: number;
  matchReason: Record<SupportedLocale, string>;
}

export interface AuthorityFinderQuery {
  problemText?: string;
  category?: ComplaintCategoryId | 'all';
  jurisdiction: JurisdictionId | 'all';
  cityOrDistrict?: string;
  tehsil?: string;
  respondentType?: RespondentType | 'any';
  level?: 'all' | 'federal' | 'provincial' | 'local';
  onlineOnly?: boolean;
  helplineOnly?: boolean;
  officeOnly?: boolean;
  verifiedOnly?: boolean;
  sortBy?: 'best_match' | 'jurisdiction' | 'online_portal';
}

export interface AuthorityComplaintDraft {
  subject: string;
  category: ComplaintCategoryId;
  jurisdiction: JurisdictionId;
  cityOrDistrict: string;
  respondentName: string;
  incidentDate: string;
  description: string;
  previousComplaintRef: string;
  checkedDocuments: string[];
}

