import { GoogleGenAI, Type } from '@google/genai';
import type { AnswerLanguage, InputLanguage } from '../../src/types/legal';
import { SERVER_CONFIG } from '../config';
import { detectLanguageAndNormalize } from '../assistantEngine';
import type {
  LanguageSpeechSupport,
  LiveVoiceProvider,
  SpeechRecognitionProvider,
  TextToSpeechProvider,
  VoiceName,
  VoiceSynthesizeInput,
  VoiceSynthesizeResult,
  VoiceTranscriptionInput,
  VoiceTranscriptionResult,
} from './types';

const TRANSCRIPTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    transcript: { type: Type.STRING },
    detectedLanguage: {
      type: Type.STRING,
      enum: ['en', 'ur', 'sd', 'ps', 'pa', 'roman_ur', 'roman_pa', 'mixed'],
    },
    speechDetected: { type: Type.BOOLEAN },
    unclearAudio: { type: Type.BOOLEAN },
    qualityWarning: { type: Type.STRING, nullable: true },
  },
  required: ['transcript', 'detectedLanguage', 'speechDetected', 'unclearAudio'],
};

const LANGUAGE_SUPPORT_MATRIX: Record<
  AnswerLanguage,
  { status: LanguageSpeechSupport; note: string }
> = {
  en: {
    status: 'verified',
    note: 'AI speech generation is active for English.',
  },
  ur: {
    status: 'verified',
    note: 'AI speech generation is active for Urdu.',
  },
  roman_ur: {
    status: 'verified',
    note: 'AI speech generation is active for Roman Urdu / mixed Pakistani speech.',
  },
  sd: {
    status: 'experimental',
    note: 'Sindhi voice pronunciation is experimental on current AI speech models. Full verified Sindhi text is shown, and you may switch Answer Language to Urdu or English for clearer audio.',
  },
  ps: {
    status: 'experimental',
    note: 'Pashto voice pronunciation is experimental on current AI speech models. Full verified Pashto text is shown, and you may switch Answer Language to Urdu or English for clearer audio.',
  },
  pa: {
    status: 'experimental',
    note: 'Punjabi Shahmukhi voice pronunciation is experimental on current AI speech models. Full verified Punjabi text is shown, and you may switch Answer Language to Urdu or English for clearer audio.',
  },
};

function getVoiceStylePrompt(language: AnswerLanguage, customHint?: string): string {
  if (customHint) return customHint;
  switch (language) {
    case 'ur':
      return 'Calm, respectful, articulate Pakistani legal information advisor speaking clear standard Urdu at a steady, easy-to-follow pace.';
    case 'roman_ur':
      return 'Calm, respectful, articulate Pakistani legal advisor pronouncing natural Urdu and English legal terms clearly at a steady pace.';
    case 'sd':
    case 'ps':
    case 'pa':
      return 'Calm, clear, patient, respectful civic legal advisor reading accurately at a measured pace.';
    default:
      return 'Calm, respectful, empathetic civic legal information advisor speaking clear, plain English at a measured pace.';
  }
}

function createSharedClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: SERVER_CONFIG.geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class GeminiVoiceProvider
  implements SpeechRecognitionProvider, TextToSpeechProvider, LiveVoiceProvider
{
  readonly name = 'gemini';
  private client: GoogleGenAI | null = null;

  private getClient(): GoogleGenAI {
    if (!this.client) {
      this.client = createSharedClient();
    }
    return this.client;
  }

  isConfigured(): boolean {
    return (
      SERVER_CONFIG.voice.enabled &&
      SERVER_CONFIG.aiEnabled &&
      SERVER_CONFIG.geminiApiKey.length > 0
    );
  }

  getLanguageSupport(lang: AnswerLanguage): { status: LanguageSpeechSupport; note: string } {
    return LANGUAGE_SUPPORT_MATRIX[lang] || LANGUAGE_SUPPORT_MATRIX.en;
  }

  getLiveConfigSummary() {
    return {
      available:
        this.isConfigured() &&
        SERVER_CONFIG.voice.inputEnabled &&
        SERVER_CONFIG.voice.outputEnabled,
      model: SERVER_CONFIG.voice.liveModel,
      endpointPath: '/api/v1/voice/live',
    };
  }

  async transcribeAudio(input: VoiceTranscriptionInput): Promise<VoiceTranscriptionResult> {
    if (!SERVER_CONFIG.voice.inputEnabled) {
      throw new Error('VOICE_INPUT_DISABLED');
    }
    if (!this.isConfigured()) {
      throw new Error('VOICE_AI_UNCONFIGURED');
    }

    const ai = this.getClient();
    const hint =
      input.inputLanguageHint && input.inputLanguageHint !== 'auto'
        ? `User indicated spoken language hint: "${input.inputLanguageHint}".`
        : 'Language is set to auto-detect (may be English, Urdu, Sindhi, Pashto, Punjabi, Roman Urdu, Roman Punjabi, or mixed Urdu/English).';

    const instruction = [
      'You are an accurate multilingual audio transcription engine for Pakistani citizens asking legal questions.',
      'Transcribe the spoken words faithfully in their spoken language/script without translating or answering the question.',
      'Handle Pakistani names, cities (Karachi, Lahore, Islamabad, Peshawar, Quetta, Multan, Hyderabad), police/legal words (FIR, SHO, PECA, NCCIA, 22-A, Haq Mehr, Wirasat, Mohtasib), Roman Urdu, and mixed Urdu+English code-switching accurately.',
      'If there is silence, unintelligible background noise, or no human speech, set `speechDetected: false`, `transcript: ""`, and `unclearAudio: true` with a clear `qualityWarning`.',
      'If parts of the speech are heavily noisy or clipped, set `unclearAudio: true` and explain briefly in `qualityWarning`.',
      hint,
    ].join(' ');

    const audioPart = {
      inlineData: {
        mimeType: input.mimeType,
        data: input.audioBuffer.toString('base64'),
      },
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SERVER_CONFIG.voice.requestTimeoutMs);

    try {
      const response = await ai.models.generateContent({
        model: SERVER_CONFIG.voice.transcriptionModel,
        contents: {
          parts: [audioPart, { text: instruction }],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: TRANSCRIPTION_SCHEMA,
        },
      });

      const raw = (response.text || '').trim();
      const parsed = JSON.parse(raw) as {
        transcript: string;
        detectedLanguage: InputLanguage;
        speechDetected: boolean;
        unclearAudio: boolean;
        qualityWarning?: string | null;
      };

      const cleanTranscript = (parsed.transcript || '').trim();
      const heuristicLang = cleanTranscript
        ? detectLanguageAndNormalize(cleanTranscript, 'auto').detectedInputLanguage
        : parsed.detectedLanguage || 'en';

      return {
        transcript: cleanTranscript,
        detectedLanguage: parsed.detectedLanguage || heuristicLang,
        // Never fabricate synthetic confidence floats when the upstream model doesn't emit calibration scores
        confidence: null,
        speechDetected: Boolean(parsed.speechDetected && cleanTranscript.length > 0),
        unclearAudio: Boolean(parsed.unclearAudio || !cleanTranscript),
        qualityWarning:
          parsed.qualityWarning ||
          (!cleanTranscript
            ? 'No clear speech was detected in the recording. Please speak closer to the microphone or type your question.'
            : null),
        provider: this.name,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async synthesizeSpeech(input: VoiceSynthesizeInput): Promise<VoiceSynthesizeResult> {
    const langSupport = this.getLanguageSupport(input.language);
    const chosenVoice: VoiceName = SERVER_CONFIG.voice.allowedVoices.includes(
      (input.voiceName || SERVER_CONFIG.voice.defaultVoice) as VoiceName
    )
      ? ((input.voiceName || SERVER_CONFIG.voice.defaultVoice) as VoiceName)
      : ('Kore' as VoiceName);

    if (!SERVER_CONFIG.voice.enabled || !SERVER_CONFIG.voice.outputEnabled) {
      return {
        available: false,
        audioBase64: null,
        mimeType: null,
        voiceUsed: null,
        languageSupportStatus: 'unavailable',
        provider: this.name,
        unavailableReason: 'Voice output is disabled by server configuration. Please read the written legal guidance.',
      };
    }

    if (!this.isConfigured()) {
      return {
        available: false,
        audioBase64: null,
        mimeType: null,
        voiceUsed: null,
        languageSupportStatus: 'unavailable',
        provider: this.name,
        unavailableReason:
          'AI voice generation requires an active server Gemini API key. Full verified legal guidance is displayed on screen.',
      };
    }

    const cleanSpeechText = input.text.trim().slice(0, 2200);
    if (!cleanSpeechText) {
      return {
        available: false,
        audioBase64: null,
        mimeType: null,
        voiceUsed: null,
        languageSupportStatus: langSupport.status,
        provider: this.name,
        unavailableReason: 'No validated speech text was supplied.',
      };
    }

    const ai = this.getClient();
    try {
      const response = await ai.models.generateContent({
        model: SERVER_CONFIG.voice.ttsModel,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanSpeechText,
                speechMetadata: {
                  style: getVoiceStylePrompt(input.language, input.styleHint),
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: chosenVoice },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        return {
          available: false,
          audioBase64: null,
          mimeType: null,
          voiceUsed: null,
          languageSupportStatus: 'unavailable',
          provider: this.name,
          unavailableReason:
            'The speech model did not return audio data for this segment. Written guidance remains available.',
        };
      }

      return {
        available: true,
        audioBase64: base64Audio,
        mimeType,
        voiceUsed: chosenVoice,
        languageSupportStatus: langSupport.status,
        provider: this.name,
        unavailableReason: null,
      };
    } catch (err) {
      const msg = (err as Error)?.message || '';
      const isAuthError = /403|PERMISSION_DENIED|API_KEY_INVALID|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(msg);
      const isRateLimit = /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
      const isNotFound = /404|NOT_FOUND/i.test(msg);
      console.warn(
        `[VoiceTTS] Failed (${isAuthError ? 'auth_403' : isRateLimit ? 'quota_429' : isNotFound ? 'model_404' : 'upstream_error'})`
      );
      return {
        available: false,
        audioBase64: null,
        mimeType: null,
        voiceUsed: null,
        languageSupportStatus: 'unavailable',
        provider: this.name,
        unavailableReason: isAuthError
          ? 'Speech service authorization requires a valid Gemini API key in Settings > Secrets. Complete verified written legal guidance remains available.'
          : isRateLimit
            ? 'Voice synthesis quota is temporarily busy. Full verified written legal guidance remains available.'
            : isNotFound
              ? 'Configured speech model is unavailable on this API account. Please read the full verified written answer below.'
              : 'AI voice synthesis is temporarily unavailable. Please read the full verified written answer below.',
      };
    }
  }
}

export const voiceProvider = new GeminiVoiceProvider();
