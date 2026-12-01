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
  | 'government_regulations';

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

