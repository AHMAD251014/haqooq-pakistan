import type {
  AnswerLanguage,
  AssistantStructuredResponse,
  InputLanguage,
  JurisdictionId,
} from '../../src/types/legal';
import { processAssistantQuery } from '../assistantEngine';
import { SERVER_CONFIG } from '../config';
import { sanitizeUserText } from '../security';
import { matchAuthorityForAssistantTopic } from '../../src/lib/services/authorityFinderService';
import {
  createVoiceSession,
  getVoiceSession,
  inferJurisdictionFromSpeech,
  updateVoiceSessionTurn,
} from './conversationService';
import { voiceProvider } from './geminiVoiceProvider';
import type {
  VoiceAnswerSection,
  VoiceName,
  VoiceQueryPayload,
  VoiceQueryResponse,
} from './types';

/**
 * Strips raw URLs, markdown markers, and internal IDs so spoken audio sounds clear
 * while keeping Pakistani statutory names and section numbers easy to understand.
 */
export function formatTextForSpeech(rawText: string): string {
  return rawText
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/www\.\S+/gi, '')
    .replace(/\[[^\]]+\]\([^)]+\)/g, '')
    .replace(/[#*_`>~]+/g, ' ')
    .replace(/\bsrc-[a-z0-9-]+\b/gi, '')
    .replace(/\bsec-[a-z0-9-]+\b/gi, '')
    .replace(/\bdoc-[a-z0-9-]+\b/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSectionHeadings(lang: AnswerLanguage) {
  switch (lang) {
    case 'ur':
      return {
        situation: 'صورتحال کی تفہیم',
        rights: 'ممکنہ قانونی حقوق',
        laws: 'متعلقہ پاکستانی قوانین',
        nextSteps: 'عملی اقدامات',
        authorities: 'متعلقہ شکایت ادارے',
        evidence: 'محفوظ کرنے کے لیے ثبوت',
        lawyer: 'وکالتی مشورہ اور حدود',
      };
    case 'sd':
      return {
        situation: 'صورتحال جي سمجھ',
        rights: 'ممڪن قانوني حق',
        laws: 'لاڳاپيل پاڪستاني قانون',
        nextSteps: 'عملي قدم',
        authorities: 'لاڳاپيل شڪايت ادارا',
        evidence: 'محفوظ رکڻ لاءِ ثبوت',
        lawyer: 'وڪيل جي صلاح ۽ حدون',
      };
    case 'ps':
      return {
        situation: 'د وضعیت درک',
        rights: 'احتمالي قانوني حقونه',
        laws: 'اړوند پاکستاني قوانین',
        nextSteps: 'عملي ګامونه',
        authorities: 'د شکایت اړوند ادارې',
        evidence: 'د ساتلو لپاره اسناد او شواهد',
        lawyer: 'قانوني مشوره او محدودیتونه',
      };
    case 'pa':
      return {
        situation: 'صورتحال دی سمجھ',
        rights: 'ممکنہ قانونی حق',
        laws: 'متعلقہ پاکستانی قانون',
        nextSteps: 'عملی قدم',
        authorities: 'متعلقہ شکایت ادارے',
        evidence: 'سنبھالن لئی ثبوت',
        lawyer: 'وکیل دی صلاح تے حدود',
      };
    default:
      return {
        situation: 'Understanding Your Situation',
        rights: 'Possible Legal Rights',
        laws: 'Applicable Pakistani Laws',
        nextSteps: 'Practical Next Steps',
        authorities: 'Official Complaint Authorities',
        evidence: 'Documents & Evidence to Preserve',
        lawyer: 'Warnings & Legal Counsel',
      };
  }
}

function buildSynchronizedSections(
  structured: AssistantStructuredResponse,
  lang: AnswerLanguage
): VoiceAnswerSection[] {
  const headings = getSectionHeadings(lang);
  const sections: VoiceAnswerSection[] = [
    {
      id: 'situation',
      heading: headings.situation,
      text: structured.understandingSituation,
      speechText: formatTextForSpeech(structured.understandingSituation),
    },
  ];

  if (structured.possibleRights.length > 0) {
    const rightsText = structured.possibleRights.join('\n• ');
    sections.push({
      id: 'rights',
      heading: headings.rights,
      text: `• ${rightsText}`,
      speechText: formatTextForSpeech(
        `${headings.rights}. ${structured.possibleRights.join('. ')}`
      ),
    });
  }

  if (structured.relevantLawSummary) {
    const lawFull = structured.advancedLegalNotes
      ? `${structured.relevantLawSummary}\n\n${structured.advancedLegalNotes}`
      : structured.relevantLawSummary;
    sections.push({
      id: 'laws',
      heading: headings.laws,
      text: lawFull,
      speechText: formatTextForSpeech(`${headings.laws}. ${structured.relevantLawSummary}`),
    });
  }

  if (structured.whatYouCanDoNext.length > 0) {
    const stepsText = structured.whatYouCanDoNext
      .map((s, i) => `${i + 1}. ${s}`)
      .join('\n');
    sections.push({
      id: 'next_steps',
      heading: headings.nextSteps,
      text: stepsText,
      speechText: formatTextForSpeech(
        `${headings.nextSteps}. ${structured.whatYouCanDoNext.join('. ')}`
      ),
    });
  }

  if (structured.possibleComplaintChannels.length > 0) {
    const authText = structured.possibleComplaintChannels.join('\n• ');
    sections.push({
      id: 'authorities',
      heading: headings.authorities,
      text: `• ${authText}`,
      speechText: formatTextForSpeech(
        `${headings.authorities}. ${structured.possibleComplaintChannels.join('. ')}`
      ),
    });
  }

  if (structured.documentsToPreserve.length > 0) {
    const evText = structured.documentsToPreserve.join('\n• ');
    sections.push({
      id: 'evidence',
      heading: headings.evidence,
      text: `• ${evText}`,
      speechText: formatTextForSpeech(
        `${headings.evidence}. ${structured.documentsToPreserve.join('. ')}`
      ),
    });
  }

  if (structured.whenToConsultLawyer) {
    sections.push({
      id: 'lawyer',
      heading: headings.lawyer,
      text: structured.whenToConsultLawyer,
      speechText: formatTextForSpeech(structured.whenToConsultLawyer),
    });
  }

  return sections.filter((s) => s.text.trim().length > 0);
}

export async function processVoiceLegalQuery(
  payload: VoiceQueryPayload
): Promise<VoiceQueryResponse> {
  const cleanTranscript = sanitizeUserText(payload.transcript, 2000);
  const existingSession = payload.conversationId
    ? getVoiceSession(payload.conversationId)
    : undefined;

  const session =
    existingSession ||
    createVoiceSession({
      interfaceLocale: payload.interfaceLocale || 'en',
      inputLanguage: payload.inputLanguage || 'auto',
      outputLanguage: payload.outputLanguage || 'en',
      jurisdiction: payload.jurisdiction || 'federal',
      cityOrDistrict: payload.cityOrDistrict,
      voiceName: payload.voiceName,
      mode: payload.mode || 'simple',
    });

  // Detect any newly spoken Pakistani province/city clarification (e.g., "Sindh mein")
  const inferred = inferJurisdictionFromSpeech(cleanTranscript);
  const effectiveJurisdiction: JurisdictionId =
    inferred.jurisdiction ||
    payload.jurisdiction ||
    session.jurisdiction ||
    'federal';
  const effectiveCity =
    inferred.cityOrDistrict || payload.cityOrDistrict || session.cityOrDistrict;
  const jurisdictionConfirmed =
    Boolean(inferred.jurisdiction) ||
    (payload.jurisdiction !== undefined && payload.jurisdiction !== 'federal') ||
    session.jurisdictionConfirmed;

  // Preserve recent user context for follow-ups (e.g., first query "unpaid salary", second "Sindh mein")
  const priorUserTurns = session.turns.filter((t) => t.role === 'user');
  const isShortFollowUp = cleanTranscript.split(/\s+/).length <= 7 && priorUserTurns.length > 0;
  const contextualQuestion =
    isShortFollowUp
      ? `Previous user context: "${priorUserTurns[priorUserTurns.length - 1].redactedSummary}". Follow-up clarification: "${cleanTranscript}".`
      : cleanTranscript;

  const ragResult = await processAssistantQuery({
    text: contextualQuestion,
    interfaceLocale: payload.interfaceLocale || session.interfaceLocale || 'en',
    inputLanguage: payload.inputLanguage || session.inputLanguage || 'auto',
    answerLanguage: payload.outputLanguage || session.outputLanguage || 'en',
    jurisdiction: effectiveJurisdiction,
    cityOrDistrict: effectiveCity,
    mode: payload.mode || session.mode || 'simple',
  });

  const structured = ragResult.response;
  const effectiveOutputLang = payload.outputLanguage || session.outputLanguage || 'en';
  const voiceName: VoiceName = SERVER_CONFIG.voice.allowedVoices.includes(
    (payload.voiceName || session.voiceName) as VoiceName
  )
    ? ((payload.voiceName || session.voiceName) as VoiceName)
    : ('Kore' as VoiceName);

  // Build synchronized written + spoken segments strictly from validated RAG output
  const sections = buildSynchronizedSections(structured, effectiveOutputLang);

  // Authority metadata for cards & links on screen (kept concise in spoken text)
  const authorityQuerySeed = `${cleanTranscript} ${structured.detectedTopic} ${structured.relevantLawSummary}`;
  const matchedAuthorities = matchAuthorityForAssistantTopic(
    authorityQuerySeed,
    effectiveJurisdiction
  );
  const authorities: VoiceQueryResponse['answer']['authorities'] = [];
  if (matchedAuthorities.primary) {
    authorities.push({
      id: matchedAuthorities.primary.id,
      name: matchedAuthorities.primary.name,
      rank: 'primary',
      helpline: matchedAuthorities.primary.helpline,
      complaintPortal: matchedAuthorities.primary.complaintPortal,
      officialWebsite: matchedAuthorities.primary.officialWebsite,
    });
  }
  if (matchedAuthorities.secondary) {
    authorities.push({
      id: matchedAuthorities.secondary.id,
      name: matchedAuthorities.secondary.name,
      rank: 'secondary',
      helpline: matchedAuthorities.secondary.helpline,
      complaintPortal: matchedAuthorities.secondary.complaintPortal,
      officialWebsite: matchedAuthorities.secondary.officialWebsite,
    });
  }

  // Record minimal PII-redacted turn in temporary in-memory session
  updateVoiceSessionTurn(session.id, {
    jurisdiction: effectiveJurisdiction,
    jurisdictionConfirmed,
    cityOrDistrict: effectiveCity,
    outputLanguage: effectiveOutputLang,
    inputLanguage: ragResult.meta.detectedInputLanguage,
    voiceName,
    mode: payload.mode || session.mode,
    turn: {
      role: 'user',
      redactedSummary: cleanTranscript,
      language: ragResult.meta.detectedInputLanguage,
      jurisdiction: effectiveJurisdiction,
    },
    assistantTurn: {
      role: 'assistant',
      redactedSummary: `${structured.detectedTopic}: ${structured.understandingSituation.slice(0, 180)}`,
      language: effectiveOutputLang,
      jurisdiction: effectiveJurisdiction,
    },
  });

  const langSupport = voiceProvider.getLanguageSupport(effectiveOutputLang);
  const ttsActive =
    voiceProvider.isConfigured() && SERVER_CONFIG.voice.outputEnabled;
  const speechStatus: VoiceQueryResponse['speech']['status'] = !ttsActive
    ? 'unavailable'
    : langSupport.status === 'experimental'
      ? 'experimental_language'
      : 'ready';

  const summarySentence =
    structured.understandingSituation.split(/(?<=[.!?۔؟])\s+/)[0] ||
    structured.understandingSituation.slice(0, 220);

  return {
    conversation_id: session.id,
    input_language: (payload.detectedLanguage ||
      ragResult.meta.detectedInputLanguage) as InputLanguage,
    output_language: effectiveOutputLang,
    transcript: cleanTranscript,
    transcript_confidence: null,
    jurisdiction: jurisdictionConfirmed ? effectiveJurisdiction : 'pending_clarification',
    jurisdiction_resolved: effectiveJurisdiction,
    answer: {
      summary: summarySentence,
      sections,
      legal_sources: structured.sources,
      authorities,
      clarification_required:
        ragResult.meta.requiresClarification ||
        (!jurisdictionConfirmed &&
          /tenan|rent|labour|wage|salary|consumer|harass|police|ombu|mohtasib/i.test(
            `${cleanTranscript} ${structured.detectedTopic}`
          )),
      clarification_question:
        ragResult.meta.clarificationQuestion ||
        (!jurisdictionConfirmed
          ? 'Which province or territory does your situation fall in (Punjab, Sindh, KP, Balochistan, or Islamabad)? Laws and complaint offices can differ by province.'
          : null),
      emergency: structured.requiresEmergencyBanner,
      disclaimer:
        'Legal Information Notice: Haqooq AI Voice Assistant translates verified Pakistani statutes into plain guidance for civic awareness. It is not a substitute for advice from a licensed advocate.',
    },
    speech: {
      available: ttsActive,
      status: speechStatus,
      voice_name: voiceName,
      language_support: ttsActive ? langSupport.status : 'unavailable',
      language_notice: !ttsActive
        ? 'AI voice synthesis is unavailable without an active server Gemini API key. Verified written guidance is shown.'
        : langSupport.status !== 'verified'
          ? langSupport.note
          : null,
      segments: sections.map((sec) => ({
        sectionId: sec.id,
        heading: sec.heading,
        speechText: sec.speechText,
        languageSupportStatus: ttsActive ? langSupport.status : 'unavailable',
      })),
    },
    meta: {
      retrievedCount: ragResult.meta.retrievedCount,
      validatedCitationCount: ragResult.meta.validatedCitationCount,
      aiUsed: ragResult.meta.aiUsed,
      promptInjectionFlagged: ragResult.meta.promptInjectionFlagged,
    },
  };
}
