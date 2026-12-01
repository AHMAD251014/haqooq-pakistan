import crypto from 'crypto';
import type {
  AnswerLanguage,
  AssistantStructuredResponse,
  InputLanguage,
  UserQuery,
} from '../src/types/legal';
import { getJurisdictionById } from '../src/lib/constants/jurisdictions';
import {
  analyzeProblemInput,
  matchAuthorityForAssistantTopic,
} from '../src/lib/services/authorityFinderService';
import { aiProvider, type RetrievedEvidenceChunk } from './aiProvider';
import {
  getPublishedSectionByDocumentId,
  retrieveLegalEvidence,
  validateCitedSources,
} from './knowledgeStore';
import { detectPromptInjection, sanitizeUserText } from './security';

export interface LanguageDetectionOutput {
  detectedInputLanguage: InputLanguage;
  retrievalQuery: string;
}

export function detectLanguageAndNormalize(
  text: string,
  explicitInputLang: InputLanguage = 'auto'
): LanguageDetectionOutput {
  const clean = text.trim();
  let detected: InputLanguage = explicitInputLang;

  if (detected === 'auto') {
    if (
      /[ٽٺٻڀڄڇڊڌڏڍڙڦڪڳڱڻ۾]/u.test(clean) ||
      /(?:^|\s)(منهنجو|توهان|توهانجو|آهي|آهن|سگهي|جيڪڏهن|هتي|رهي)(?=\s|$|[؟.!،])/u.test(clean)
    ) {
      detected = 'sd';
    } else if (/[ټڅځډږښګڼېۍ]/u.test(clean)) {
      detected = 'ps';
    } else if (/[\u0600-\u06FF]/.test(clean)) {
      if (/(?:^|\s)(زه|یم|تاسو|زموږ|ستاسو|کې|درولی|غواړم|کولی)(?=\s|$|[؟.!،])/u.test(clean)) {
        detected = 'ps';
      } else if (/\b(تہاڈے|مینوں|کیہ|کر سکدا|سانبھ|اوہنوں|تسیں|سکدی اے|ساڈا)\b/u.test(clean)) {
        detected = 'pa';
      } else if (/[a-zA-Z]{3,}/.test(clean)) {
        detected = 'mixed';
      } else {
        detected = 'ur';
      }
    } else if (
      /\b(kya|kaise|mera|meri|mujhe|nahi|karun|karna|chahta|wala|thana|paise|tankhwah|kiraya|makan|malik|shanakhti|ghar|bacha|gum|rishwat|dhamki|rok|sakta|hain|hai|hoon|hu|wirasat|talaq|nikah|cheque)\b/i.test(
        clean
      )
    ) {
      detected = /\b(tuhada|mainu|kiwen|sada|assi|tussi|karo|nal)\b/i.test(clean)
        ? 'roman_pa'
        : 'roman_ur';
    } else {
      detected = 'en';
    }
  }

  // Expand English / Urdu / Roman Urdu / Sindhi / Pashto / Punjabi colloquial terms across all 15 Pakistani statutory modules
  const expansions: string[] = [];
  if (/\b(?:phone|mobile|search|naka|checkpost|privacy|dignity)\b|فون|موبائل|موبایل|تلاشی/i.test(clean))
    expansions.push('constitution arrest 24 hours magistrate privacy dignity phone article 14');
  if (/\b(?:arrest|detention|bail|warrant|habeas|491|103)\b|house search|lockup|گرفتاری|حراست|وارنٹ|ضمانت|نیول/i.test(clean))
    expansions.push('arrest magistrate 24 hours habeas corpus 491 103 54 61 crpc');
  if (/\b(?:police|thana|thanedar|fir|refuse|22-?a|22-?b|154|155)\b|پولیس|تھانہ|ایف آئی آر|پوليس|تاڼه/i.test(clean))
    expansions.push('police fir 154 155 22-a 22-b justice of peace crpc');
  if (/\b(?:cheque|bounce|dishonour|489-?f|406|420|506|fraud|amanat|threat)\b|چیک|باؤنس|فراڈ|دھوکہ|دھمکی/i.test(clean))
    expansions.push('489-f bounced cheque 406 420 506 ppc order 37 dishonoured');
  if (/\b(?:cyber|peca|nccia|1799|blackmail|hacked|whatsapp|facebook|instagram|tiktok)\b|بلیک میل|ہیک|سائبر|بليڪ ميل/i.test(clean))
    expansions.push('cybercrime peca 2016 nccia 1799 blackmail hacked online');
  if (/\b(?:evidence|screenshot|cctv|recording|audio|video|qso|164|qanoon)\b|ثبوت|اسکرین شاٹ|ویڈیو|آڈیو|گواہ/i.test(clean))
    expansions.push('qanun-e-shahadat 164 46-a 78 digital whatsapp cctv evidence');
  if (/\b(?:harass\w*|workplace|office|boss|fospah|0800-00105)\b|ہراسانی|دفتر|کام کی جگہ|هراساني|ځورونه/i.test(clean))
    expansions.push('workplace harassment fospah ombudsperson 2010 2022');
  if (/\b(?:salary|wage|wages|tankhwah|pagar|employer|overtime|eobi)\b|تنخواہ|پگهار|معاش|اجرت|مزدور/i.test(clean))
    expansions.push('salary wage employer payment of wages 5 15 labour');
  if (/\b(?:landlord|tenant|kiraya|makan|deposit|evict\w*|rent)\b|کرایہ|مکان|مسواڙ|کرایه|بے دخلی/i.test(clean))
    expansions.push('landlord tenant rent deposit eviction controller punjab 2009 sindh 1979');
  if (/\b(?:consumer|defective|warranty|refund|shopkeeper|overcharg\w*|15-day)\b|صارف|وارنٹی|ناقص|ریفنڈ/i.test(clean))
    expansions.push('consumer court defective warranty refund 15-day notice');
  if (/\b(?:nikah|nikahnama|mehr|haq mehr|maintenance|kharcha|khula|talaq|divorce|custody|wirasat|inheritance|498-?a)\b|نکاح|حق مہر|نان نفقہ|خلع|طلاق|وراثت|ميراث/i.test(clean))
    expansions.push('mflo 1961 family court haq mehr maintenance khula talaq 498-a inheritance');
  if (/\b(?:contract|agreement|bayana|specific relief|stay order|stamp)\b|معاہدہ|بیعانہ|اسٹے آرڈر/i.test(clean))
    expansions.push('contract act 1872 breach specific relief bayana stay order');
  if (/\b(?:bribe\w*|corruption|rishwat|mohtasib|ombudsman|1055|ace|nab|fia)\b|پینشن|رشوت|محتسب|بدانتظامی/i.test(clean))
    expansions.push('wafaqi mohtasib 1055 provincial ombudsman ace fia nab bribery maladministration');
  if (/\b(?:rti|right to information|public record|information commission|article 19a)\b|حق معلومات|ریکارڈ|معلومات/i.test(clean))
    expansions.push('rti right to information 19a equality 25 public information officer');

  const retrievalQuery = expansions.length > 0 ? `${clean} ${expansions.join(' ')}` : clean;
  return { detectedInputLanguage: detected, retrievalQuery };
}

function buildRetrievalOnlyResponse(params: {
  query: UserQuery;
  detectedTopic: string;
  isEmergency: boolean;
  evidence: RetrievedEvidenceChunk[];
  aiUnavailableNote?: string;
}): AssistantStructuredResponse {
  const jur = getJurisdictionById(params.query.jurisdiction);
  const lang = params.query.answerLanguage;
  const locKey: 'en' | 'ur' | 'sd' | 'ps' | 'pa' =
    lang === 'ur' || lang === 'sd' || lang === 'ps' || lang === 'pa' ? lang : 'en';

  const authorityMatch = matchAuthorityForAssistantTopic(params.query.text, params.query.jurisdiction);
  const verifiedSources = validateCitedSources(
    params.evidence.map((e) => e.sourceId),
    params.evidence
  );

  const citySuffix = params.query.cityOrDistrict?.trim() ? ` (${params.query.cityOrDistrict.trim()})` : '';
  const hasVerified = verifiedSources.length > 0;
  const topEvidence = params.evidence[0];
  const matchedSection = topEvidence ? getPublishedSectionByDocumentId(topEvidence.documentId) : undefined;
  const exp = matchedSection?.lawyerExplanation;

  const emergencyUrgentStep =
    lang === 'ur'
      ? 'اگر فوری جسمانی خطرہ یا گمشدگی کا معاملہ ہو تو فوری پولیس ایمرجنسی 15 یا انسانی حقوق ہیلپ لائن 1099 پر کال کریں۔'
      : lang === 'sd'
        ? 'جيڪڏهن فوري جسماني خطرو هجي ته فوري پوليس ايمرجنسي 15 يا 1099 تي ڪال ڪريو.'
        : lang === 'ps'
          ? 'که فوري خطر شتون ولري، سمدستي پولیس ایمرجنسي ۱۵ یا ۱۰۹۹ ته زنګ ووهئ.'
          : lang === 'pa'
            ? 'جے فوری خطرہ ہووے تاں پولیس ایمرجنسی 15 یا 1099 تے فوراً کال کرو۔'
            : 'If anyone faces immediate physical danger or a missing child emergency, call Police Emergency 15 or Human Rights Helpline 1099 immediately.';

  const channels: string[] = [];
  if (authorityMatch.primary) {
    channels.push(
      `${authorityMatch.primary.name}${authorityMatch.primary.helpline ? ` — Helpline: ${authorityMatch.primary.helpline}` : ''}${
        authorityMatch.primary.complaintPortal
          ? ` (${authorityMatch.primary.complaintPortal})`
          : authorityMatch.primary.officialWebsite
            ? ` (${authorityMatch.primary.officialWebsite})`
            : ''
      }`
    );
  }
  if (authorityMatch.secondary) {
    channels.push(`${authorityMatch.secondary.name}`);
  }
  if (channels.length === 0 && exp?.recommendedAuthorityLabel) {
    channels.push(exp.recommendedAuthorityLabel);
  }
  if (channels.length === 0) {
    channels.push(
      lang === 'ur'
        ? 'متعلقہ ضلعی شکایت ڈیسک یا سرکاری محتسب کا تصدیق شدہ فورم استعمال کریں۔'
        : 'Use the Find Complaint Authority tool to verify the applicable provincial or federal forum.'
    );
  }

  const understandingSituation = hasVerified
    ? exp?.howALawyerExplainsIt?.[locKey] ||
      matchedSection?.simpleExplanation?.[locKey] ||
      topEvidence.excerpt.split('\n')[0]
    : lang === 'ur'
      ? 'آپ کے سوال کے لیے قانونی نالج بیس میں تصدیق شدہ حوالہ تلاش کیا گیا ہے۔ براہِ کرم نوٹ کریں کہ مکمل تصدیق شدہ قانونی متن ابھی دستیاب نہیں ہے۔'
      : 'Your question was checked against the verified legal knowledge base. Sufficient verified statutory provisions were not matched for a definitive legal summary.';

  const relevantLawSummary = hasVerified
    ? `${topEvidence.title} (${topEvidence.provisionLabel}) — ${
        matchedSection?.originalText || topEvidence.excerpt.split('\n')[0]
      }${
        matchedSection?.simpleExplanation?.[locKey]
          ? `\n\n${matchedSection.simpleExplanation[locKey]}`
          : ''
      }`
    : lang === 'ur'
      ? 'اس مخصوص معاملے کے لیے فی الحال تصدیق شدہ قانونی حوالہ موجود نہیں؛ ہم غیر مصدقہ دفعات خود سے شامل نہیں کرتے۔'
      : 'No verified statutory section in the current database directly confirms this specific point; unverified provisions are intentionally withheld to avoid hallucination.';

  const possibleRights = hasVerified
    ? [
        ...(exp?.keyProvisions?.slice(0, 3).map((kp) => `${kp.section}: ${kp.meaning}`) || [
          matchedSection?.simpleExplanation?.[locKey] || topEvidence.excerpt.split('\n')[0],
        ]),
        lang === 'ur'
          ? 'متعلقہ صوبائی یا وفاقی دائرہ اختیار کے تحت باضابطہ شکایت اور قانونی مشورے کا حق۔'
          : 'Right to pursue formal complaint channels or seek qualified legal counsel within the applicable Pakistani jurisdiction.',
      ]
    : [
        lang === 'ur'
          ? 'تصدیق شدہ قانونی متن کی دستیابی تک کسی مستند وکیل یا قانونی امداد سے مشورہ کریں۔'
          : 'Consult a licensed Pakistani advocate or legal aid clinic where verified statutory coverage is pending review.',
      ];

  const nextSteps = hasVerified && exp?.realLifeExamples?.[0]?.stepByStepAdvice?.length
    ? [
        ...(params.isEmergency ? [emergencyUrgentStep] : []),
        ...exp.realLifeExamples[0].stepByStepAdvice,
      ]
    : [
        ...(params.isEmergency ? [emergencyUrgentStep] : []),
        lang === 'ur'
          ? 'تمام متعلقہ دستاویزات، تاریخیں، رسیدیں اور پیغامات محفوظ رکھیں۔'
          : 'Preserve exact dates, uncropped screenshots, written notices, receipts, and reference numbers.',
        lang === 'ur'
          ? 'متعلقہ سرکاری شکایت اتھارٹی کے پورٹل یا دفتر میں تحریری شکایت جمع کروائیں۔'
          : 'Review the recommended official complaint authority channel and prepare a written factual summary.',
      ];

  const preserveList = hasVerified && exp?.commonMistakes?.length
    ? [
        lang === 'ur'
          ? 'واقعے کی ترتیب وار تاریخیں، اصل رسیدیں، معاہدے اور مکمل اسکرین شاٹس محفوظ رکھیں۔'
          : 'Written chronological timeline, original receipts/agreements, and uncropped screenshots.',
        ...exp.commonMistakes.slice(0, 2).map((m) => `Avoid common mistake: ${m}`),
      ]
    : [
        lang === 'ur' ? 'تاریخ اور وقت کے ساتھ واقعے کا مختصر تحریری ریکارڈ' : 'Written timeline of events with dates and names',
        lang === 'ur' ? 'مکمل اسکرین شاٹس، رسیدیں یا سرکاری خطوط' : 'Uncropped screenshots, receipts, notices, or reference numbers',
      ];

  return {
    id: `resp-${crypto.randomUUID().slice(0, 8)}`,
    detectedTopic: params.detectedTopic,
    answerLanguage: lang,
    jurisdictionNote: `${jur.name[params.query.interfaceLocale] || jur.name.en}${citySuffix}${
      params.aiUnavailableNote ? ` — ${params.aiUnavailableNote}` : ''
    }`,
    requiresEmergencyBanner: params.isEmergency,
    understandingSituation,
    possibleRights,
    relevantLawSummary,
    advancedLegalNotes: hasVerified
      ? matchedSection?.advancedAnalysis?.[locKey] ||
        `Grounded retrieval (${topEvidence.verificationStatus}): ${topEvidence.title} — ${topEvidence.provisionLabel}.`
      : 'Grounded abstention: Zero verified legal chunks matched the query threshold. No statutory citations generated.',
    whatYouCanDoNext: nextSteps,
    possibleComplaintChannels: channels,
    documentsToPreserve: preserveList,
    whenToConsultLawyer:
      lang === 'ur'
        ? 'اگر معاملہ گرفتاری، ایف آئی آر، 22-A درخواست، جائیداد، فیملی کورٹ یا آرڈر 37 رقم وصولی سے متعلق ہو تو فوری طور پر مستند وکیل سے مشورہ کریں۔'
        : 'Consult a licensed Pakistani advocate promptly if arrest/detention, FIR or 22-A proceedings, court notices, property titles, family suits, or Order 37 financial recovery are involved.',
    sources: verifiedSources,
    isDemonstration: true,
    generatedAt: new Date().toISOString(),
  };
}

export async function processAssistantQuery(rawQuery: UserQuery): Promise<{
  response: AssistantStructuredResponse;
  meta: {
    detectedInputLanguage: InputLanguage;
    retrievedCount: number;
    validatedCitationCount: number;
    aiUsed: boolean;
    promptInjectionFlagged: boolean;
    requiresClarification: boolean;
    clarificationQuestion: string | null;
  };
}> {
  const cleanQuestion = sanitizeUserText(rawQuery.text, 2000);
  const injection = detectPromptInjection(cleanQuestion);
  const langInfo = detectLanguageAndNormalize(cleanQuestion, rawQuery.inputLanguage);
  const problemAnalysis = analyzeProblemInput(langInfo.retrievalQuery);

  // If injection pattern detected, proceed strictly in safe retrieval-only mode without sending untrusted override to LLM
  if (injection.flagged) {
    const safeEvidence = retrieveLegalEvidence({
      query: langInfo.retrievalQuery,
      jurisdiction: rawQuery.jurisdiction,
      includePendingFallback: false,
    });
    const safeResp = buildRetrievalOnlyResponse({
      query: rawQuery,
      detectedTopic: 'Security-Filtered Legal Query',
      isEmergency: problemAnalysis.isEmergency,
      evidence: safeEvidence,
      aiUnavailableNote: 'Processed in strict safe retrieval mode',
    });
    return {
      response: safeResp,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        retrievedCount: safeEvidence.length,
        validatedCitationCount: safeResp.sources.length,
        aiUsed: false,
        promptInjectionFlagged: true,
        requiresClarification: false,
        clarificationQuestion: null,
      },
    };
  }

  // Optional semantic vector retrieval when Gemini embeddings are configured
  const queryVector = aiProvider.isConfigured()
    ? await aiProvider.embedText(langInfo.retrievalQuery)
    : null;

  const evidence = retrieveLegalEvidence({
    query: langInfo.retrievalQuery,
    jurisdiction: rawQuery.jurisdiction,
    queryVector,
    includePendingFallback: false, // Never silently inject unverified/draft chunks
  });

  if (!aiProvider.isConfigured()) {
    const fallbackResp = buildRetrievalOnlyResponse({
      query: rawQuery,
      detectedTopic: problemAnalysis.detectedCategory
        ? `Legal Guidance (${problemAnalysis.detectedCategory.replace(/_/g, ' ')})`
        : 'Pakistani Legal Information',
      isEmergency: problemAnalysis.isEmergency,
      evidence,
      aiUnavailableNote: 'Retrieval-only mode (Gemini API key not active)',
    });
    return {
      response: fallbackResp,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        retrievedCount: evidence.length,
        validatedCitationCount: fallbackResp.sources.length,
        aiUsed: false,
        promptInjectionFlagged: false,
        requiresClarification: false,
        clarificationQuestion: null,
      },
    };
  }

  try {
    const aiPayload = await aiProvider.generateLegalAnalysis({
      question: cleanQuestion,
      detectedLanguage: langInfo.detectedInputLanguage,
      answerLanguage: rawQuery.answerLanguage,
      jurisdiction: rawQuery.jurisdiction,
      cityOrDistrict: rawQuery.cityOrDistrict,
      mode: rawQuery.mode,
      isEmergency: problemAnalysis.isEmergency,
      evidence,
    });

    // Strictly validate citedSourceIds against actually retrieved verified chunks
    const validatedSources = validateCitedSources(aiPayload.citedSourceIds || [], evidence);
    const jur = getJurisdictionById(rawQuery.jurisdiction);
    const citySuffix = rawQuery.cityOrDistrict?.trim() ? ` (${rawQuery.cityOrDistrict.trim()})` : '';

    // Enrich complaint channels from rule-based Official Complaint Authority store (never LLM guesses)
    const authorityMatch = matchAuthorityForAssistantTopic(cleanQuestion, rawQuery.jurisdiction);
    const ruleBasedChannels = [
      ...(authorityMatch.primary
        ? [
            `${authorityMatch.primary.name}${
              authorityMatch.primary.helpline ? ` (${authorityMatch.primary.helpline})` : ''
            }`,
          ]
        : []),
      ...(authorityMatch.secondary ? [`${authorityMatch.secondary.name}`] : []),
    ];

    const finalChannels =
      ruleBasedChannels.length > 0 ? ruleBasedChannels : aiPayload.possibleComplaintChannels;

    const structured: AssistantStructuredResponse = {
      id: `resp-${crypto.randomUUID().slice(0, 8)}`,
      detectedTopic: aiPayload.detectedTopic,
      answerLanguage: rawQuery.answerLanguage,
      jurisdictionNote: `${jur.name[rawQuery.interfaceLocale] || jur.name.en}${citySuffix}${
        aiPayload.clarificationQuestion ? ` — ${aiPayload.clarificationQuestion}` : ''
      }`,
      requiresEmergencyBanner: problemAnalysis.isEmergency,
      understandingSituation: aiPayload.understandingSituation,
      possibleRights: aiPayload.possibleRights,
      relevantLawSummary: aiPayload.insufficientEvidence
        ? `${aiPayload.relevantLawSummary} (Note: Verified statutory sources in the current knowledge base were insufficient for full citation.)`
        : aiPayload.relevantLawSummary,
      advancedLegalNotes: aiPayload.advancedLegalNotes,
      whatYouCanDoNext: aiPayload.whatYouCanDoNext,
      possibleComplaintChannels: finalChannels,
      documentsToPreserve: aiPayload.documentsToPreserve,
      whenToConsultLawyer: aiPayload.whenToConsultLawyer,
      sources: validatedSources,
      isDemonstration: true,
      generatedAt: new Date().toISOString(),
    };

    return {
      response: structured,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        retrievedCount: evidence.length,
        validatedCitationCount: validatedSources.length,
        aiUsed: true,
        promptInjectionFlagged: false,
        requiresClarification: Boolean(aiPayload.requiresClarification),
        clarificationQuestion: aiPayload.clarificationQuestion || null,
      },
    };
  } catch {
    const retrievalFallback = buildRetrievalOnlyResponse({
      query: rawQuery,
      detectedTopic: problemAnalysis.detectedCategory || 'Pakistani Legal Information',
      isEmergency: problemAnalysis.isEmergency,
      evidence,
      aiUnavailableNote: 'AI synthesis temporarily unavailable; showing verified retrieval results',
    });
    return {
      response: retrievalFallback,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        retrievedCount: evidence.length,
        validatedCitationCount: retrievalFallback.sources.length,
        aiUsed: false,
        promptInjectionFlagged: false,
        requiresClarification: false,
        clarificationQuestion: null,
      },
    };
  }
}
