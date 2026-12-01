import type { AnswerLanguage, DocumentAnalysis, DocumentAssistanceType } from '../../types/legal';

export const DOCUMENT_TYPE_LABELS: { id: DocumentAssistanceType; label: string }[] = [
  { id: 'explain_document', label: 'Explain a Legal Document' },
  { id: 'legal_notice', label: 'Understand a Legal Notice' },
  { id: 'agreement', label: 'Understand an Agreement / Contract' },
  { id: 'clause_review', label: 'Understand Important Clauses' },
  { id: 'complaint_draft', label: 'Prepare a Complaint Draft (Template)' },
  { id: 'application', label: 'Prepare an Application (Template)' },
  { id: 'request_letter', label: 'Prepare a Request Letter (Template)' },
];

export function buildDemoDocumentAnalysis(
  type: DocumentAssistanceType,
  text: string,
  fileName: string | null,
  outputLanguage: AnswerLanguage
): DocumentAnalysis {
  const previewSnippet = text.trim().slice(0, 160);
  const lower = text.toLowerCase();
  const sourceLabel = fileName ? `Local file selected: ${fileName} (not uploaded)` : 'Pasted text input';
  const isUrdu = outputLanguage === 'ur';

  // Detect Pakistani legal topic for authentic fallback guidance
  let topicContext = {
    enTopic: 'General Pakistani Civil / Civic Matter',
    urTopic: 'عمومی پاکستانی قانونی معاملہ',
    statuteHint: 'Constitution 1973, Contract Act 1872 & relevant provincial forums',
    urStatuteHint: 'آئین 1973، کنٹریکٹ ایکٹ 1872 اور متعلقہ صوبائی فورمز',
    watchItems: [
      'Check exact names, CNIC/registration identifiers (share only with verified authorities), dates, and monetary figures.',
      'Check limitation deadlines (e.g., 15-day consumer pre-suit notice, 30-day suit filing, 6-month workplace harassment filing).',
      'Watch out for unilateral penalty, forfeiture, or arbitration clauses before signing.',
    ],
    keySteps: [
      'Keep facts strictly chronological: exact date, time, location, amount, and specific relief requested.',
      'Attach only photocopies; retain signed originals and stamped receiving receipts.',
    ],
  };

  if (/rent|tenant|landlord|deposit|evict|کرایہ|مکان|سیکیورٹی/i.test(lower)) {
    topicContext = {
      enTopic: 'Tenancy / Rent Deposit & Eviction',
      urTopic: 'کرایہ داری / سیکیورٹی ڈپازٹ اور بے دخلی',
      statuteHint: 'Punjab Rented Premises Act 2009 (Secs. 5–9) / Sindh Rented Premises Ordinance 1979',
      urStatuteHint: 'پنجاب رینٹڈ پریمیسز ایکٹ 2009 / سندھ رینٹڈ پریمیسز آرڈیننس 1979',
      watchItems: [
        'Verify whether the tenancy agreement was registered with the Rent Registrar (in Punjab, unregistered agreements can incur statutory fine before tribunal filing).',
        'Check notice period, deposit refund deductions, and ban on cutting electricity/water/gas to force eviction.',
      ],
      keySteps: [
        'Record property condition photos/video at handover and obtain a signed key-handover + utility clearance acknowledgment.',
        'Serve a dated written refund notice before approaching the Rent Controller / Rent Tribunal.',
      ],
    };
  } else if (/defective|warranty|refund|consumer|product|وارنٹی|صارف|ناقص/i.test(lower)) {
    topicContext = {
      enTopic: 'Consumer Protection Claim',
      urTopic: 'صارف تحفظ اور رقم واپسی کا دعویٰ',
      statuteHint: 'Provincial Consumer Protection Acts (Punjab 2005 Sec. 28(1) 15-day notice / Sindh 2014 / KP 1997)',
      urStatuteHint: 'صوبائی کنزیومر پروٹیکشن ایکٹس (پنجاب دفعہ 28(1) کے تحت 15 دن کا پیشگی نوٹس)',
      watchItems: [
        'CRITICAL PROCEDURAL RULE: In Punjab and most provinces, you MUST serve a written 15-day notice on the seller/manufacturer before filing in the District Consumer Court.',
        'Check warranty exclusions and preserve the original invoice + courier/WhatsApp delivery proof of your notice.',
      ],
      keySteps: [
        'State the defect, purchase date, invoice number, and clear 15-day demand for repair, replacement, or refund.',
        'Send via registered post / courier with tracking so proof of service is undeniable in Consumer Court.',
      ],
    };
  } else if (/salary|wage|employer|fired|resign|تنخواہ|ملازمت|اجرت/i.test(lower)) {
    topicContext = {
      enTopic: 'Unpaid Salary / Labour Recovery',
      urTopic: 'تنخواہ کی عدم ادائیگی / لیبر کلیم',
      statuteHint: 'Provincial Payment of Wages Acts (Secs. 5 & 15) & Standing Orders',
      urStatuteHint: 'صوبائی پیمنٹ آف ویجز ایکٹس (دفعات 5 اور 15) اور اسٹینڈنگ آرڈرز',
      watchItems: [
        'Verify whether you fall within the Payment of Wages Authority or Labour Court vs Civil recovery (based on role and establishment).',
        'Do not sign a "full and final settlement" receipt until earned wages are actually credited.',
      ],
      keySteps: [
        'List unpaid months, exact agreed salary, bank statement showing prior salary credits, and written attendance/WhatsApp task logs.',
        'Send a polite dated demand email/letter first before filing with the Provincial Labour Department.',
      ],
    };
  } else if (/cyber|peca|nccia|blackmail|hacked|whatsapp|فون|بلیک میل|ہیک/i.test(lower)) {
    topicContext = {
      enTopic: 'Cybercrime / Online Harassment (PECA 2016)',
      urTopic: 'سائبر کرائم / آن لائن ہراسانی (پیکا 2016)',
      statuteHint: 'PECA 2016 (Secs. 14, 16, 20, 21 & 24) · NCCIA Helpline 1799 · QSO Art. 164',
      urStatuteHint: 'پیکا 2016 · این سی سی آئی اے ہیلپ لائن 1799 (complaint.nccia.gov.pk)',
      watchItems: [
        'Never delete chats or block the perpetrator before capturing full URLs, profile IDs, and uncropped screenshots.',
        'Preserve digital evidence under Article 164 Qanun-e-Shahadat 1984 and submit directly via NCCIA (1799).',
      ],
      keySteps: [
        'Document profile URL, mobile wallet/bank accounts demanded, and uncropped date/time screenshots.',
        'File immediately at complaint.nccia.gov.pk or call 1799 (replacing legacy FIA CCW 1991).',
      ],
    };
  } else if (/cheque|489-?f|bounce|dishonour|چیک|باؤنس/i.test(lower)) {
    topicContext = {
      enTopic: 'Dishonoured Cheque (Section 489-F PPC & Order 37 CPC)',
      urTopic: 'باؤنس چیک (دفعہ 489-F تعزیراتِ پاکستان اور آرڈر 37)',
      statuteHint: 'Section 489-F PPC (Criminal FIR) & Order XXXVII CPC (Summary Civil Recovery)',
      urStatuteHint: 'دفعہ 489-F تعزیراتِ پاکستان اور آرڈر 37 ضابطہ دیوانی',
      watchItems: [
        'Ensure the bank stamped Dishonour Memo states the date, cheque number, and reason ("Insufficient Funds" / "Account Closed").',
        'Verify the underlying consideration (loan/business invoice) so civil Order 37 recovery is also supported.',
      ],
      keySteps: [
        'Present the original cheque and stamped Bank Dishonour Memo at the local police station for Section 489-F FIR (or 22-A CrPC if refused).',
        'Consult an advocate promptly regarding filing a summary suit under Order 37 CPC.',
      ],
    };
  } else if (/fir|police|thana|22-?a|ایف آئی آر|پولیس|تھانہ/i.test(lower)) {
    topicContext = {
      enTopic: 'FIR Registration / Police Misconduct (CrPC Secs. 154 & 22-A)',
      urTopic: 'ایف آئی آر اندراج / پولیس کارروائی (دفعات 154 اور 22-A ضابطہ فوجداری)',
      statuteHint: 'Sections 154, 155, 22-A(6) & 22-B CrPC',
      urStatuteHint: 'دفعات 154، 155، 22-A(6) اور 22-B ضابطہ فوجداری',
      watchItems: [
        'Under Section 154 CrPC, police are legally bound to register an FIR for any cognizable offence.',
        'Before filing a Section 22-A(6) petition before the Sessions Judge (Ex-Officio Justice of Peace), keep proof that you approached the SHO and DPO/SP Complaints Cell (e.g., 1787 in Punjab).',
      ],
      keySteps: [
        'Write exact incident date, time, location, cognizable offence facts, and witnesses, and obtain a diary/receipt number from the PS Front Desk.',
        'Attach SP/DPO complaint proof if escalating under Section 22-A(6) CrPC.',
      ],
    };
  } else if (/nikah|mehr|maintenance|khula|talaq|wirasat|inheritance|498-?a|وراثت|نکاح|حق مہر|خلع/i.test(lower)) {
    topicContext = {
      enTopic: 'Family Law & Inheritance Protection',
      urTopic: 'عائلی قوانین اور خواتین کے وراثتی حقوق',
      statuteHint: 'Muslim Family Laws Ordinance 1961 (Secs. 5–9), Family Courts Act 1964 & PPC Sec. 498-A',
      urStatuteHint: 'مسلم فیملی لاز آرڈیننس 1961، فیملی کورٹس ایکٹ 1964 اور دفعہ 498-A PPC',
      watchItems: [
        'Verify Nikahnama Clauses 13–20 (Haq Mehr, delegated divorce Talaq-e-Tafweez, special conditions).',
        'Under PPC Sec. 498-A and Enforcement of Women’s Property Rights Acts, depriving female heirs of inheritance is punishable and remediable.',
      ],
      keySteps: [
        'Attach certified Nikahnama, NADRA Family Registration Certificate (FRC), or property Fard/death certificate.',
        'Submit to the District Family Court, Union Council Arbitration Council, or Provincial/Federal Ombudsperson.',
      ],
    };
  }

  if (type === 'complaint_draft' || type === 'application' || type === 'request_letter') {
    const draft = isUrdu
      ? `[قانونی رہنمائی مسودہ — ${topicContext.urTopic}]\nحوالہ قانون: ${topicContext.urStatuteHint}\n\nبخدمت: متعلقہ مجاز آفیسر / اتھارٹی\nموضوع: ${
          type === 'complaint_draft'
            ? `${topicContext.urTopic} سے متعلق باقاعدہ تحریری شکایت`
            : type === 'application'
              ? `${topicContext.urTopic} کے تحت تحریری درخواست`
              : `${topicContext.urTopic} کے سلسلے میں رسمی تحریری نوٹس / مطالبہ`
        }\n\nجناب عالی،\nمؤدبانہ گزارش ہے کہ سائل/سائلہ کی درخواست درج ذیل مصدقہ حقائق پر مبنی ہے:\n1. واقعہ کی ترتیب وار تفصیل: ${previewSnippet || '[یہاں تاریخ، وقت، مقام اور واجب الادا رقم کی تفصیل لکھیں]'}\n2. متعلقہ شواہد (مہر شدہ رسیدیں، معاہدہ، اسکرین شاٹس، میمو وغیرہ) کی مصدقہ نقول لف ہذا ہیں؛ اصل دستاویزات معائنے کے لیے دستیاب ہیں۔\n\nاستدعا:\nدرخواست ہے کہ متعلقہ پاکستانی قانون (${topicContext.urStatuteHint}) کے تحت حقائق کا جائزہ لے کر مقررہ مدت میں قانونی کارروائی عمل میں لائی جائے اور تاریخ شدہ رسید یا ٹریکنگ نمبر جاری کیا جائے۔\n\nعرض گزار:\n[مکمل نام و دستخط]\n[تاریخ] | [رابطہ تفصیلات — صرف سرکاری فورم میں جمع کرواتے وقت درج کریں]`
      : `[PAKISTANI LEGAL TEMPLATE DRAFT — ${topicContext.enTopic}]\nStatutory Context: ${topicContext.statuteHint}\n\nTo: The Concerned Competent Officer / Authority\nSubject: ${
          type === 'complaint_draft'
            ? `Formal Written Complaint Regarding ${topicContext.enTopic}`
            : type === 'application'
              ? `Application for Relief Regarding ${topicContext.enTopic}`
              : `Formal Written Request / Statutory Notice Regarding ${topicContext.enTopic}`
        }\n\nRespected Sir/Madam,\n\nI respectfully submit the following chronological facts for your lawful consideration:\n1. Facts & Background: ${previewSnippet || '[Insert exact dates, location, parties involved, and exact monetary amount or issue]'}\n2. Supporting Evidence: Photocopies of all supporting documents (agreements, receipts, stamped memos, uncropped screenshots, or prior complaints) are attached; originals are retained safely for inspection.\n\nPrayer / Relief Requested:\nKindly take cognizance under ${topicContext.statuteHint}, resolve this matter within the prescribed statutory period, and issue a dated receiving acknowledgment / tracking reference.\n\nSincerely,\n[Your Full Name]\n[Date] | [Contact Details — include only when submitting to the verified official authority]`;

    return {
      documentType: type,
      outputLanguage,
      summary: isUrdu
        ? `${topicContext.urTopic} (${sourceLabel}) کے لیے پاکستانی قوانین (${topicContext.urStatuteHint}) کی روشنی میں مسودہ تیار کیا گیا ہے۔ جمع کروانے سے پہلے اپنے حقائق اور تاریخیں لازمی چیک کریں۔`
        : `Prepared a structured Pakistani statutory template for ${topicContext.enTopic} (${topicContext.statuteHint}) based on your input (${sourceLabel}). Review and fill bracketed fields carefully before submission.`,
      keyPoints: [
        ...topicContext.keySteps,
        'Request a stamped receiving copy or official tracking reference number.',
      ],
      clausesToWatch: [
        ...topicContext.watchItems,
        'Never admit liability or sign blank settlement papers without advocate review.',
      ],
      generatedDraft: draft,
      isDemonstration: true,
    };
  }

  return {
    documentType: type,
    outputLanguage,
    summary: isUrdu
      ? `${topicContext.urTopic} (${sourceLabel}): متعلقہ پاکستانی قانون (${topicContext.urStatuteHint}) کے تحت اہم قانونی نکات اور احتیاطی شقیں نیچے دی گئی ہیں۔`
      : `Pakistani Statutory Clause & Notice Guidance — ${topicContext.enTopic} (${sourceLabel}): Grounded in ${topicContext.statuteHint}. Review critical deadlines, proof requirements, and risk clauses below.`,
    keyPoints: [
      previewSnippet
        ? `Reviewed text excerpt: "${previewSnippet}${text.length > 160 ? '...' : ''}"`
        : `No text body pasted yet — showing Pakistani statutory checklist for ${topicContext.enTopic}.`,
      ...topicContext.keySteps,
      'Verify exact party names, dates, amounts, and provincial court/forum jurisdiction before acting.',
    ],
    clausesToWatch: topicContext.watchItems,
    generatedDraft: isUrdu
      ? `اہم قانونی مشورہ (${topicContext.urStatuteHint}): کسی بھی معاہدے، دستبرداری نامے یا قانونی نوٹس پر دستخط یا جواب دینے سے پہلے مکمل دستاویز لائسنس یافتہ پاکستانی وکیل کو ضرور دکھائیں۔`
      : `Legal Guidance (${topicContext.statuteHint}): Always have the complete contract, settlement deed, or legal notice reviewed by a licensed Pakistani advocate before signing or sending an official reply.`,
    isDemonstration: true,
  };
}
