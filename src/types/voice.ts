import type {
  AnswerLanguage,
  InputLanguage,
  JurisdictionId,
  LegalSource,
  SupportedLocale,
} from './legal';

export type VoiceName = 'Kore' | 'Charon' | 'Puck' | 'Fenrir' | 'Zephyr';

export type LanguageSpeechSupport = 'verified' | 'experimental' | 'unavailable';

export type VoiceAssistantState =
  | 'idle'
  | 'listening'
  | 'transcribing'
  | 'analyzing'
  | 'preparing'
  | 'speaking'
  | 'completed'
  | 'error';

export type VoiceInteractionMode = 'push_to_talk' | 'live';

export interface VoiceOptionMeta {
  id: VoiceName;
  label: string;
}

export interface VoiceConfigResponse {
  enabled: boolean;
  inputEnabled: boolean;
  outputEnabled: boolean;
  aiConfigured: boolean;
  provider: string;
  models: {
    transcription: string;
    tts: string;
    live: string;
  };
  defaultVoice: VoiceName;
  voices: VoiceOptionMeta[];
  limits: {
    maxDurationSeconds: number;
    maxFileSizeMb: number;
    sessionTimeoutSeconds: number;
    acceptedMimeTypes: string[];
  };
  languageSupport: Record<
    AnswerLanguage,
    {
      status: LanguageSpeechSupport;
      note: string;
    }
  >;
  liveMode: {
    available: boolean;
    model: string;
    endpointPath: string;
  };
  privacyDisclosure: string;
}

export interface VoiceSessionCreateResponse {
  conversation_id: string;
  expires_in_seconds: number;
  jurisdiction: JurisdictionId;
  input_language: InputLanguage;
  output_language: AnswerLanguage;
  voice_name: VoiceName;
  temporary_only: boolean;
}

export interface VoiceTranscribeResponse {
  transcript: string;
  detected_language: InputLanguage;
  confidence: number | null;
  speech_detected: boolean;
  unclear_audio: boolean;
  quality_warning: string | null;
  provider: string;
  audio_retained: boolean;
}

export interface VoiceAnswerSection {
  id: string;
  heading: string;
  text: string;
  speechText: string;
}

export interface VoiceMatchedAuthority {
  id: string;
  name: string;
  rank: 'primary' | 'secondary' | 'escalation';
  helpline?: string;
  complaintPortal?: string;
  officialWebsite?: string;
}

export interface VoiceSpeechSegmentMeta {
  sectionId: string;
  heading: string;
  speechText: string;
  languageSupportStatus: LanguageSpeechSupport;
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
    authorities: VoiceMatchedAuthority[];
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

export interface VoiceSynthesizeResponse {
  available: boolean;
  audio_base64: string | null;
  mime_type: string | null;
  voice_used: VoiceName | null;
  language_support_status: LanguageSpeechSupport;
  provider: string;
  unavailable_reason: string | null;
}

export interface VoiceTtsStreamChunk {
  index: number;
  sectionId: string;
  available: boolean;
  audio_base64: string | null;
  mime_type: string | null;
  voice_used: VoiceName | null;
  language_support_status: LanguageSpeechSupport;
  unavailable_reason: string | null;
}

export interface VoiceTurnRecord {
  id: string;
  question: string;
  detectedLanguage: InputLanguage;
  response: VoiceQueryResponse;
  createdAt: string;
}

export interface VoiceOpenOptions {
  initialQuestion?: string;
  interfaceLocale?: SupportedLocale;
  onResultReady?: (question: string, response: VoiceQueryResponse) => void;
}
