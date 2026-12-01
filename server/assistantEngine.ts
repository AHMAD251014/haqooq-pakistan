import crypto from 'crypto';
import type {
  AnswerLanguage,
  AssistantStructuredResponse,
  InputLanguage,
  LegalClassificationResult,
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
  recordFailedRetrievalCase,
  retrieveLegalEvidence,
  validateCitedSources,
} from './knowledgeStore';
import { classifyLegalQuery } from './legalClassifier';
import { validateGeneratedAnswer, validateRetrievalAlignment } from './legalAnswerValidator';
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
      } else if (/(?:^|\s)(تہاڈے|مینوں|کیہ|کر سکدا|سانبھ|اوہنوں|تسیں|سکدی اے|ساڈا)(?=\s|$|[؟.!،])/u.test(clean)) {
        detected = 'pa';
      } else if (/[a-zA-Z]{3,}/.test(clean)) {
        detected = 'mixed';
      } else {
        detected = 'ur';
      }
    } else if (
      /\b(kya|kaise|mera|meri|mujhe|nahi|karun|karna|chahta|wala|thana|paise|tankhwah|kiraya|makan|malik|shanakhti|ghar|bacha|gum|rishwat|dhamki|rok|sakta|hain|hai|hoon|hu|wirasat|talaq|nikah|cheque|kis|kiska|kiski|bijli)\b/i.test(
        clean
      )
    ) {
      detected = /\b(tuhada|mainu|kiwen|sada|assi|tussi|karo|nal|kiwein)\b/i.test(clean)
        ? 'roman_pa'
        : 'roman_ur';
    } else {
      detected = 'en';
    }
  }

  const expansions: string[] = [];

  if (/\b(?:gas|sui\s*gas|ssgc|sngpl|ogra|lpg|cng)\b|گیس|سوئی\s*گیس|اوگرا|گئس|ګاز/i.test(clean)) {
    expansions.push('ogra ordinance 2002 ssgc sngpl gas meter ownership connection transfer');
  }
  if (/\b(?:electricity|electric\s*meter|nepra|k-?electric|lesco|iesco|fesco|mepco|gepco|pesco|wapda|bijli)\b|بجلی|نیپرا|بجلي|برېښنا/i.test(clean)) {
    expansions.push('nepra electricity consumer service manual electric meter overbilling');
  }
  if (/\b(?:bank|atm|sbp|sunwai|banking\s*mohtasib|ibft|raast|easypaisa|jazzcash)\b|بینک|اے\s*ٹی\s*ایم|بئنڪ/i.test(clean)) {
    expansions.push('banking companies ordinance 1962 45 day sbp sunwai banking mohtasib');
  }
  if (/\b(?:phone|mobile|search|naka|checkpost|privacy|dignity)\b|فون|موبائل|موبایل|تلاشی/i.test(clean)) {
    expansions.push('constitution arrest 24 hours magistrate privacy dignity phone article 14');
  }
  if (/\b(?:arrest|detention|bail|warrant|habeas|491|103)\b|house search|lockup|گرفتاری|حراست|وارنٹ|ضمانت|نیول/i.test(clean)) {
    expansions.push('arrest magistrate 24 hours habeas corpus 491 103 54 61 crpc');
  }
  if (/\b(?:police|thana|thanedar|fir|refuse|22-?a|22-?b|154|155)\b|پولیس|تھانہ|ایف آئی آر|پوليس|تاڼه/i.test(clean)) {
    expansions.push('police fir 154 155 22-a 22-b justice of peace crpc');
  }
  if (/\b(?:cheque|bounce|dishonour|489-?f|406|420|506|fraud|amanat|threat)\b|چیک|باؤنس|فراڈ|دھوکہ|دھمکی/i.test(clean)) {
    expansions.push('489-f bounced cheque 406 420 506 ppc order 37 dishonoured');
  }
  if (/\b(?:cyber|peca|nccia|1799|1991|blackmail|hacked|whatsapp|facebook|instagram|tiktok)\b|بلیک میل|ہیک|سائبر|بليڪ ميل/i.test(clean)) {
    expansions.push('cybercrime peca 2016 nccia 1991 blackmail hacked online');
  }
  if (/\b(?:pta|sim|dirbs|ptcl|broadband|imei)\b|پی\s*ٹی\s*اے|سم/i.test(clean)) {
    expansions.push('pta telecommunication act 1996 sim blocking dirbs broadband');
  }
  if (/\b(?:evidence|screenshot|cctv|recording|audio|video|qso|164|qanoon)\b|ثبوت|اسکرین شاٹ|ویڈیو|آڈیو|گواہ/i.test(clean)) {
    expansions.push('qanun-e-shahadat 164 46-a 78 digital whatsapp cctv evidence');
  }
  if (/\b(?:harass\w*|workplace|office|boss|fospah|0800-00105)\b|ہراسانی|دفتر|کام کی جگہ|هراساني|ځورونه/i.test(clean)) {
    expansions.push('workplace harassment fospah ombudsperson 2010 2022');
  }
  if (/\b(?:salary|wage|wages|tankhwah|pagar|employer|overtime|eobi)\b|تنخواہ|پگهار|معاش|اجرت|مزدور/i.test(clean)) {
    expansions.push('salary wage employer payment of wages 5 15 labour');
  }
  if (/\b(?:landlord|tenant|kiraya|makan|deposit|evict\w*|rent)\b|کرایہ|مکان|مسواڙ|کرایه|بے دخلی/i.test(clean)) {
    expansions.push('landlord tenant rent deposit eviction controller punjab 2009 sindh 1979');
  }
  if (/\b(?:consumer|defective|warranty|refund|shopkeeper|overcharg\w*|15-day)\b|صارف|وارنٹی|ناقص|ریفنڈ/i.test(clean)) {
    expansions.push('consumer court defective warranty refund 15-day notice');
  }
  if (/\b(?:wirasat|inheritance|succession|deceased|father died|498-?a)\b|وراثت|فوت|جانشینی/i.test(clean)) {
    expansions.push('inheritance wirasat succession certificate nadra 498-a ppc');
  }
  if (/\b(?:nikah|nikahnama|mehr|haq mehr|maintenance|kharcha|khula|talaq|divorce|custody)\b|نکاح|حق مہر|نان نفقہ|خلع|طلاق/i.test(clean)) {
    expansions.push('mflo 1961 family court haq mehr maintenance khula talaq');
  }
  if (/\b(?:missing child|bacha gum|zainab alert|zarra|juvenile)\b|گمشدہ بچہ|بچہ گم/i.test(clean)) {
    expansions.push('zainab alert act 2020 missing child zarra juvenile justice');
  }
  if (/\b(?:nadra|cnic|b-?form|passport|dgip)\b|نادرا|شناختی کارڈ|پاسپورٹ/i.test(clean)) {
    expansions.push('nadra ordinance 2000 cnic passport act 1974 wafaqi mohtasib');
  }
  if (/\b(?:fbr|income tax|sales tax|tax refund|fto|iris)\b|ٹیکس|ایف بی آر/i.test(clean)) {
    expansions.push('income tax ordinance 2001 fbr federal tax ombudsman');
  }
  if (/\b(?:drap|hospital|medical negligence|quack|phc|shcc|medicine)\b|ہسپتال|دوائی/i.test(clean)) {
    expansions.push('drap act 2012 healthcare commission phc shcc medical negligence');
  }
  if (/\b(?:hec|university|degree|school fee)\b|یونیورسٹی|ڈگری/i.test(clean)) {
    expansions.push('hec ordinance 2002 university degree attestation');
  }
  if (/\b(?:contract|agreement|bayana|specific relief|stay order|stamp)\b|معاہدہ|بیعانہ|اسٹے آرڈر/i.test(clean)) {
    expansions.push('contract act 1872 breach specific relief bayana stay order');
  }
  if (/\b(?:bribe\w*|corruption|rishwat|mohtasib|ombudsman|1055|ace|nab|fia|civil servant|pension)\b|پینشن|رشوت|محتسب|بدانتظامی/i.test(clean)) {
    expansions.push('wafaqi mohtasib 1055 provincial ombudsman ace fia nab civil servants 1973');
  }
  if (/\b(?:rti|right to information|public record|information commission|article 19a)\b|حق معلومات|ریکارڈ|معلومات/i.test(clean)) {
    expansions.push('rti right to information 19a equality 25 public information officer');
  }

  const retrievalQuery = expansions.length > 0 ? `${clean} ${expansions.join(' ')}` : clean;
  return { detectedInputLanguage: detected, retrievalQuery };
}

function buildGasMeterDomainFallback(
  classification: LegalClassificationResult,
  locKey: 'en' | 'ur' | 'sd' | 'ps' | 'pa'
): { understanding: string; summary: string; steps: string[] } | null {
  if (classification.primary_domain !== 'energy_utilities' || classification.subdomain !== 'natural_gas') {
    return null;
  }

  if (locKey === 'ur') {
    return {
      understanding:
        'پاکستان میں قدرتی گیس کی فراہمی اور میٹر اوگرا (OGRA) آرڈیننس 2002، منظور شدہ گیس سپلائی معاہدوں اور متعلقہ گیس کمپنی (سندھ/بلوچستان میں SSGC اور پنجاب/کے پی/اسلام آباد میں SNGPL) کے ضوابط کے تحت آتی ہے۔ SSGC اپنے سرکاری FAQ میں واضح طور پر بیان کرتا ہے کہ صارف کے گھر پر نصب گیس میٹر SSGC کی ملکیت رہتا ہے—یہ صارف کی ذاتی جائیداد نہیں، اگرچہ گھر کی ملکیت اور کنکشن کے صارف حقوق الگ ہیں۔',
      summary:
        'اہم قانونی فرق: (1) فزیکل گیس میٹر کی ملکیت (گیس یوٹیلیٹی کمپنی / SSGC FAQ اور اوگرا منظور شدہ معاہدے)، (2) گھر یا زمین کی ملکیت (جائیداد کا مالک)، (3) کنکشن/اکاؤنٹ رجسٹریشن (رجسٹرڈ صارف)، (4) مرمت و میٹر کرایہ (اوگرا ٹیرف کے تحت سروس چارج، قسطِ خریداری نہیں)، اور (5) فروخت یا وفات پر ٹرانسفر (تحریری درخواست اور دستاویزات سے کنکشن ٹرانسفر)۔',
      steps: [
        'سب سے پہلے اپنے علاقے کی کمپنی کی تصدیق کریں: سندھ/بلوچستان میں SSGC اور پنجاب/کے پی/اسلام آباد میں SNGPL۔',
        'گیس میٹر کو خود ہرگز نہ ہٹائیں، فروخت نہ کریں اور نہ مہر توڑیں۔',
        'میٹر ٹیسٹنگ، خرابی، مالک مکان کی رکاوٹ یا نام ٹرانسفر کے لیے کمپنی سے شکایت نمبر لے کر اوگرا پورٹل (complaint.ogra.org.pk/complaint) پر رجوع کریں۔',
      ],
    };
  }

  return {
    understanding:
      'In Pakistan, natural gas meters and connections are regulated federally under the OGRA Ordinance 2002, OGRA Regulations / Approved Standard Gas Supply Contracts, and the rules of your regional licensed gas utility (SSGC in Sindh & Balochistan; SNGPL in Punjab, KP & ICT). SSGC explicitly states in its official Consumer FAQ that the gas meter installed at a customer’s premises is the property of SSGC (this is SSGC’s official utility FAQ position and should not be falsely over-generalized without referencing OGRA rules and SNGPL terms for other regions).',
    summary:
      'Key Pakistani legal distinctions: (1) Physical meter ownership remains with the utility under approved supply contracts / SSGC FAQ; (2) House/land ownership belongs to the property owner; (3) Connection/account registration is in the consumer’s name and does NOT auto-transfer on sale or death; (4) Monthly meter rent is an OGRA-regulated service charge (not installment purchase), and routine maintenance/testing is the utility’s duty while tampering or third-party damage triggers liability; (5) Unresolved utility complaints escalate to OGRA Consumer Affairs (complaint.ogra.org.pk/complaint).',
    steps: [
      'Confirm your licensed gas provider: SSGC (Sindh/Balochistan) or SNGPL (Punjab/KP/ICT), and keep your consumer reference number.',
      'Do not privately remove, sell, relocate, or break seals on the gas meter—submit a written work order to SSGC/SNGPL.',
      'If seeking connection transfer (after property sale or parent’s death), submit title deed / death certificate + NADRA FRC to the utility; escalate delays to OGRA (https://complaint.ogra.org.pk/complaint).',
    ],
  };
}

function buildRetrievalOnlyResponse(params: {
  query: UserQuery;
  classification: LegalClassificationResult;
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
  const gasSpecial = hasVerified ? buildGasMeterDomainFallback(params.classification, locKey) : null;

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
    ? gasSpecial?.understanding ||
      exp?.howALawyerExplainsIt?.[locKey] ||
      matchedSection?.simpleExplanation?.[locKey] ||
      topEvidence.excerpt.split('\n')[1] ||
      topEvidence.excerpt.split('\n')[0]
    : lang === 'ur'
      ? 'آپ کے سوال کے لیے تصدیق شدہ قانونی نالج بیس چیک کیا گیا، تاہم اس مخصوص نکتے یا صوبے کے لیے مکمل تصدیق شدہ قانونی متن ابھی دستیاب نہیں ہے۔'
      : 'Your question was checked against our domain-verified Pakistani legal knowledge base. Verified statutory or regulatory coverage for this specific issue or province is incomplete or pending verification.';

  const relevantLawSummary = hasVerified
    ? gasSpecial?.summary ||
      `${topEvidence.title} [${topEvidence.documentType || 'act'}] (${topEvidence.provisionLabel}) — ${
        matchedSection?.originalText || topEvidence.excerpt
      }${
        matchedSection?.simpleExplanation?.[locKey]
          ? `\n\n${matchedSection.simpleExplanation[locKey]}`
          : ''
      }`
    : lang === 'ur'
      ? 'اس مخصوص معاملے کے لیے فی الحال تصدیق شدہ قانونی حوالہ موجود نہیں؛ غیر مصدقہ دفعات شامل نہیں کی جا سکتیں۔'
      : 'No verified legal document matching this specific domain/jurisdiction is currently available; unverified provisions are intentionally withheld.';

  const possibleRights = hasVerified
    ? [
        ...(exp?.keyProvisions?.slice(0, 3).map((kp) => `${kp.section}: ${kp.meaning}`) || [
          matchedSection?.simpleExplanation?.[locKey] || topEvidence.excerpt.split('\n')[0],
        ]),
        lang === 'ur'
          ? 'متعلقہ وفاقی یا صوبائی اتھارٹی کے سامنے باضابطہ شکایت اور قانونی مشورے کا حق۔'
          : 'Right to pursue formal regulatory/statutory complaint channels within the applicable Pakistani jurisdiction.',
      ]
    : [
        ...params.classification.required_clarifications,
        lang === 'ur'
          ? 'تصدیق شدہ قانونی متن کی دستیابی تک کسی مستند وکیل یا قانونی امداد سے مشورہ کریں۔'
          : 'Consult a licensed Pakistani advocate or verify your utility/authority portal directly where coverage is pending.',
      ];

  const nextSteps = hasVerified && gasSpecial
    ? [...(params.isEmergency ? [emergencyUrgentStep] : []), ...gasSpecial.steps]
    : hasVerified && exp?.realLifeExamples?.[0]?.stepByStepAdvice?.length
      ? [...(params.isEmergency ? [emergencyUrgentStep] : []), ...exp.realLifeExamples[0].stepByStepAdvice]
      : [
          ...(params.isEmergency ? [emergencyUrgentStep] : []),
          lang === 'ur'
            ? 'تمام متعلقہ دستاویزات، تاریخیں، رسیدیں اور پیغامات محفوظ رکھیں۔'
            : 'Preserve exact dates, uncropped screenshots, written notices, consumer bills, and reference numbers.',
          lang === 'ur'
            ? 'متعلقہ سرکاری شکایت اتھارٹی کے پورٹل یا دفتر میں تحریری شکایت جمع کروائیں۔'
            : 'Use the recommended official complaint authority channel and prepare a written factual summary.',
        ];

  const preserveList = hasVerified && exp?.commonMistakes?.length
    ? [
        lang === 'ur'
          ? 'واقعے کی ترتیب وار تاریخیں، اصل رسیدیں، بل، معاہدے اور مکمل اسکرین شاٹس محفوظ رکھیں۔'
          : 'Written chronological timeline, original receipts/bills/agreements, and uncropped screenshots.',
        ...exp.commonMistakes.slice(0, 2).map((m) => `Avoid common mistake: ${m}`),
      ]
    : [
        lang === 'ur' ? 'تاریخ اور وقت کے ساتھ واقعے کا مختصر تحریری ریکارڈ' : 'Written timeline of events with dates and names',
        lang === 'ur' ? 'مکمل اسکرین شاٹس، رسیدیں یا سرکاری خطوط' : 'Uncropped screenshots, receipts, notices, or reference numbers',
      ];

  const clarificationSuffix =
    params.classification.required_clarifications.length > 0
      ? ` · Clarification helpful: ${params.classification.required_clarifications[0]}`
      : '';

  return {
    id: `resp-${crypto.randomUUID().slice(0, 8)}`,
    detectedTopic: params.detectedTopic,
    answerLanguage: lang,
    jurisdictionNote: `${jur.name[params.query.interfaceLocale] || jur.name.en}${citySuffix}${clarificationSuffix}${
      params.aiUnavailableNote ? ` — ${params.aiUnavailableNote}` : ''
    }`,
    requiresEmergencyBanner: params.isEmergency,
    understandingSituation,
    possibleRights,
    relevantLawSummary,
    advancedLegalNotes: hasVerified
      ? `${matchedSection?.advancedAnalysis?.[locKey] || `Grounded retrieval (${topEvidence.title})`}\nDomain: ${
          params.classification.primary_domain
        } -> ${params.classification.subdomain} -> ${params.classification.topic}`
      : `Grounded abstention (${params.classification.primary_domain} / ${params.classification.subdomain}): Verified coverage not matched.`,
    whatYouCanDoNext: nextSteps,
    possibleComplaintChannels: channels,
    documentsToPreserve: preserveList,
    whenToConsultLawyer:
      lang === 'ur'
        ? 'اگر معاملہ گرفتاری، ایف آئی آر، 22-A درخواست، جائیداد، وراثت، فیملی کورٹ یا آرڈر 37 رقم وصولی سے متعلق ہو تو فوری طور پر مستند وکیل سے مشورہ کریں۔'
        : 'Consult a licensed Pakistani advocate promptly if arrest/detention, FIR or 22-A proceedings, court notices, property titles, inheritance disputes, family suits, or Order 37 recovery are involved.',
    sources: verifiedSources,
    isDemonstration: true,
    generatedAt: new Date().toISOString(),
  };
}

export async function processAssistantQuery(rawQuery: UserQuery): Promise<{
  response: AssistantStructuredResponse;
  meta: {
    detectedInputLanguage: InputLanguage;
    classification: LegalClassificationResult;
    retrievedCount: number;
    validatedCitationCount: number;
    aiUsed: boolean;
    promptInjectionFlagged: boolean;
    requiresClarification: boolean;
    clarificationQuestion: string | null;
    validationPassed: boolean;
    validationIssues: string[];
  };
}> {
  const cleanQuestion = sanitizeUserText(rawQuery.text, 2000);
  const injection = detectPromptInjection(cleanQuestion);
  const langInfo = detectLanguageAndNormalize(cleanQuestion, rawQuery.inputLanguage);
  const classification = classifyLegalQuery(cleanQuestion, rawQuery.jurisdiction);
  const problemAnalysis = analyzeProblemInput(langInfo.retrievalQuery);
  const detectedTopic = `${classification.primary_domain.replace(/_/g, ' ')} — ${classification.topic.replace(/_/g, ' ')}`;

  // 1. Prompt-injection safe retrieval-only path
  if (injection.flagged) {
    const safeEvidence = retrieveLegalEvidence({
      query: langInfo.retrievalQuery,
      jurisdiction: rawQuery.jurisdiction,
      classification,
      strictDomainOnly: true,
      includePendingFallback: false,
    });
    const safeResp = buildRetrievalOnlyResponse({
      query: rawQuery,
      classification,
      detectedTopic: 'Security-Filtered Legal Query',
      isEmergency: problemAnalysis.isEmergency,
      evidence: safeEvidence,
      aiUnavailableNote: 'Processed in strict safe retrieval mode',
    });
    return {
      response: safeResp,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        classification,
        retrievedCount: safeEvidence.length,
        validatedCitationCount: safeResp.sources.length,
        aiUsed: false,
        promptInjectionFlagged: true,
        requiresClarification: classification.required_clarifications.length > 0,
        clarificationQuestion: classification.required_clarifications[0] || null,
        validationPassed: safeEvidence.length > 0,
        validationIssues: [],
      },
    };
  }

  // 2. Domain-filtered Hybrid Retrieval + Alignment Check + Strict-Domain Retry
  const queryVector = aiProvider.isConfigured()
    ? await aiProvider.embedText(langInfo.retrievalQuery)
    : null;

  let evidence = retrieveLegalEvidence({
    query: langInfo.retrievalQuery,
    jurisdiction: rawQuery.jurisdiction,
    queryVector,
    classification,
    includePendingFallback: false,
  });

  let alignment = validateRetrievalAlignment({
    classification,
    evidence,
    requestedJurisdiction: rawQuery.jurisdiction,
  });

  if (alignment.action === 'retry_strict_domain') {
    evidence = retrieveLegalEvidence({
      query: langInfo.retrievalQuery,
      jurisdiction: rawQuery.jurisdiction,
      queryVector,
      classification,
      strictDomainOnly: true,
      includePendingFallback: false,
    });
    alignment = validateRetrievalAlignment({
      classification,
      evidence,
      requestedJurisdiction: rawQuery.jurisdiction,
    });
  }

  if (!alignment.passed || evidence.length === 0) {
    recordFailedRetrievalCase({
      query: cleanQuestion.slice(0, 120),
      detectedDomain: classification.primary_domain,
      reason: alignment.issues.join('; ') || 'No domain-aligned verified documents found',
    });
    if (alignment.action !== 'accept' && !alignment.domainAligned) {
      // Do not pass misaligned chunks into Gemini
      evidence = [];
    }
  }

  if (!aiProvider.isConfigured() || evidence.length === 0) {
    const fallbackResp = buildRetrievalOnlyResponse({
      query: rawQuery,
      classification,
      detectedTopic,
      isEmergency: problemAnalysis.isEmergency,
      evidence,
      aiUnavailableNote:
        evidence.length === 0
          ? 'No domain-verified sources matched; abstaining rather than guessing'
          : 'Retrieval-only mode (Gemini API key not active)',
    });
    return {
      response: fallbackResp,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        classification,
        retrievedCount: evidence.length,
        validatedCitationCount: fallbackResp.sources.length,
        aiUsed: false,
        promptInjectionFlagged: false,
        requiresClarification:
          evidence.length === 0 || classification.required_clarifications.length > 0,
        clarificationQuestion: classification.required_clarifications[0] || null,
        validationPassed: alignment.passed,
        validationIssues: alignment.issues,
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
      classification,
      evidence,
    });

    const validatedSources = validateCitedSources(aiPayload.citedSourceIds || [], evidence);
    const answerCheck = validateGeneratedAnswer({
      classification,
      answerTextSummary: `${aiPayload.detectedTopic} ${aiPayload.understandingSituation} ${aiPayload.relevantLawSummary}`,
      citedSources: validatedSources,
      evidence,
    });

    // Never allow Gemini to overwrite validation failure or hallucinate off-domain text
    if (!answerCheck.valid) {
      recordFailedRetrievalCase({
        query: cleanQuestion.slice(0, 120),
        detectedDomain: classification.primary_domain,
        reason: answerCheck.reason || 'Answer validation rejected Gemini output',
      });
      const safeFallback = buildRetrievalOnlyResponse({
        query: rawQuery,
        classification,
        detectedTopic,
        isEmergency: problemAnalysis.isEmergency,
        evidence,
        aiUnavailableNote: 'Validated deterministic legal synthesis enforced',
      });
      return {
        response: safeFallback,
        meta: {
          detectedInputLanguage: langInfo.detectedInputLanguage,
          classification,
          retrievedCount: evidence.length,
          validatedCitationCount: safeFallback.sources.length,
          aiUsed: false,
          promptInjectionFlagged: false,
          requiresClarification: classification.required_clarifications.length > 0,
          clarificationQuestion: classification.required_clarifications[0] || null,
          validationPassed: false,
          validationIssues: [answerCheck.reason || 'Answer validator fallback triggered'],
        },
      };
    }

    const jur = getJurisdictionById(rawQuery.jurisdiction);
    const citySuffix = rawQuery.cityOrDistrict?.trim() ? ` (${rawQuery.cityOrDistrict.trim()})` : '';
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
    const clarificationText =
      aiPayload.clarificationQuestion || classification.required_clarifications[0] || null;

    const structured: AssistantStructuredResponse = {
      id: `resp-${crypto.randomUUID().slice(0, 8)}`,
      detectedTopic: aiPayload.detectedTopic || detectedTopic,
      answerLanguage: rawQuery.answerLanguage,
      jurisdictionNote: `${jur.name[rawQuery.interfaceLocale] || jur.name.en}${citySuffix}${
        clarificationText ? ` — ${clarificationText}` : ''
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
        classification,
        retrievedCount: evidence.length,
        validatedCitationCount: validatedSources.length,
        aiUsed: true,
        promptInjectionFlagged: false,
        requiresClarification:
          Boolean(aiPayload.requiresClarification) ||
          classification.required_clarifications.length > 0,
        clarificationQuestion: clarificationText,
        validationPassed: true,
        validationIssues: [],
      },
    };
  } catch {
    const retrievalFallback = buildRetrievalOnlyResponse({
      query: rawQuery,
      classification,
      detectedTopic,
      isEmergency: problemAnalysis.isEmergency,
      evidence,
      aiUnavailableNote: 'AI synthesis temporarily unavailable; showing verified retrieval results',
    });
    return {
      response: retrievalFallback,
      meta: {
        detectedInputLanguage: langInfo.detectedInputLanguage,
        classification,
        retrievedCount: evidence.length,
        validatedCitationCount: retrievalFallback.sources.length,
        aiUsed: false,
        promptInjectionFlagged: false,
        requiresClarification: classification.required_clarifications.length > 0,
        clarificationQuestion: classification.required_clarifications[0] || null,
        validationPassed: alignment.passed,
        validationIssues: alignment.issues,
      },
    };
  }
}
