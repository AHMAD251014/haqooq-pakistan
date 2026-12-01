import type {
  AnswerLanguage,
  AuthorityMatchResult,
  ExperienceMode,
  InputLanguage,
  JurisdictionId,
  LegalSource,
  SupportedLocale,
} from '../../src/types/legal';

export type VoiceName = 'Kore' | 'Charon' | 'Puck' | 'Fenrir' | 'Zephyr';

export type LanguageSpeechSupport = 'verified' | 'experimental' | 'unavailable';

export interface VoiceTranscriptionInput {
  audioBuffer: Buffer;
  mimeType: string;
  durationSeconds?: number;
  inputLanguageHint?: InputLanguage;
}

export interface VoiceTranscriptionResult {
  transcript: string;
  detectedLanguage: InputLanguage;
  confidence: number | null;
  speechDetected: boolean;
  unclearAudio: boolean;
  qualityWarning: string | null;
  provider: string;
}

export interface VoiceSynthesizeInput {
  text: string;
  language: AnswerLanguage;
  voiceName?: VoiceName;
  styleHint?: string;
}

export interface VoiceSynthesizeResult {
  available: boolean;
  audioBase64: string | null;
  mimeType: string | null;
  voiceUsed: VoiceName | null;
  languageSupportStatus: LanguageSpeechSupport;
  provider: string;
  unavailableReason: string | null;
}

export interface SpeechRecognitionProvider {
  readonly name: string;
  isConfigured(): boolean;
  transcribeAudio(input: VoiceTranscriptionInput): Promise<VoiceTranscriptionResult>;
}

export interface TextToSpeechProvider {
  readonly name: string;
  isConfigured(): boolean;
  getLanguageSupport(lang: AnswerLanguage): {
    status: LanguageSpeechSupport;
    note: string;
  };
  synthesizeSpeech(input: VoiceSynthesizeInput): Promise<VoiceSynthesizeResult>;
}

export interface LiveVoiceProvider {
  readonly name: string;
  isConfigured(): boolean;
  getLiveConfigSummary(): {
    available: boolean;
    model: string;
    endpointPath: string;
  };
}

export interface VoiceAnswerSection {
  id: string;
  heading: string;
  text: string;
  speechText: string;
}

export interface VoiceSpeechSegmentMeta {
  sectionId: string;
  heading: string;
  speechText: string;
  languageSupportStatus: LanguageSpeechSupport;
}

export interface VoiceSessionTurn {
  role: 'user' | 'assistant';
  redactedSummary: string;
  language: string;
  jurisdiction: JurisdictionId;
  timestamp: string;
}

export interface VoiceSession {
  id: string;
  createdAt: number;
  lastActiveAt: number;
  expiresAt: number;
  interfaceLocale: SupportedLocale;
  inputLanguage: InputLanguage;
  outputLanguage: AnswerLanguage;
  jurisdiction: JurisdictionId;
  jurisdictionConfirmed: boolean;
  cityOrDistrict?: string;
  voiceName: VoiceName;
  mode: ExperienceMode;
  turns: VoiceSessionTurn[];
}

export interface VoiceQueryPayload {
  conversationId?: string;
  transcript: string;
  inputLanguage?: InputLanguage;
  detectedLanguage?: InputLanguage;
  outputLanguage: AnswerLanguage;
  interfaceLocale?: SupportedLocale;
  jurisdiction?: JurisdictionId;
  cityOrDistrict?: string;
  mode?: ExperienceMode;
  voiceName?: VoiceName;
}

export interface VoiceQueryResponse {
  conversation_id: string;
  input_language: InputLanguage;
  output_language: AnswerLanguage;
  transcript: string;
  transcript_confidence: number | null;
  jurisdiction: JurisdictionId | 'pending_clarification';
  jurisdiction_resolved: JurisdictionId;
  answer: {
    summary: string;
    sections: VoiceAnswerSection[];
    legal_sources: LegalSource[];
    authorities: Array<{
      id: string;
      name: string;
      rank: AuthorityMatchResult['rank'];
      helpline?: string;
      complaintPortal?: string;
      officialWebsite?: string;
    }>;
    clarification_required: boolean;
    clarification_question: string | null;
    emergency: boolean;
    disclaimer: string;
  };
  speech: {
    available: boolean;
    status: 'ready' | 'experimental_language' | 'unavailable';
    voice_name: VoiceName;
    language_support: LanguageSpeechSupport;
    language_notice: string | null;
    segments: VoiceSpeechSegmentMeta[];
  };
  meta: {
    retrievedCount: number;
    validatedCitationCount: number;
    aiUsed: boolean;
    promptInjectionFlagged: boolean;
  };
}
