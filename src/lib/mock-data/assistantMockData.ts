import type { AnswerLanguage, AssistantStructuredResponse, UserQuery } from '../../types/legal';
import { getJurisdictionById } from '../constants/jurisdictions';

export interface SampleQuestionItem {
  id: string;
  topicKey: 'police' | 'salary' | 'cyber' | 'tenant' | 'fraud';
  text: Record<'en' | 'ur' | 'sd' | 'ps' | 'pa' | 'roman_ur', string>;
}

export const SAMPLE_ASSISTANT_QUESTIONS: SampleQuestionItem[] = [
  {
    id: 'q-police-phone',
    topicKey: 'police',
    text: {
      en: 'Police stopped me and want to check my phone. What are my rights?',
      ur: 'پولیس نے مجھے روکا ہے اور میرا موبائل چیک کرنا چاہتی ہے، میرے کیا حقوق ہیں؟',
      sd: 'پوليس مون کي روڪيو آهي ۽ منهنجو موبائل چيڪ ڪرڻ گهري ٿي، منهنجا حق ڪهڙا آهن؟',
      ps: 'پولیسو زه درولی یم او غواړي زما موبایل وګوري، زما حقونه څه دي؟',
      pa: 'پولیس نے مینوں روکیا اے تے میرا فون چیک کرنا چاہندی اے، میرے کیہ حق نیں؟',
      roman_ur: 'Police wala mera phone check karna chahta hai, kya woh aisa kar sakta hai?',
    },
  },
  {
    id: 'q-salary',
    topicKey: 'salary',
    text: {
      en: 'My employer has not paid my salary for two months. What can I do?',
      ur: 'میرے آجر نے دو ماہ سے میری تنخواہ روک رکھی ہے، میں کیا کر سکتا ہوں؟',
      sd: 'منهنجي مالڪ ٻن مهينن کان پگهار ناهي ڏني، مان ڇا ڪري سگهان ٿو؟',
      ps: 'زما کارګمارونکي له دوو میاشتو معاش نه دی راکړی، زه څه کولی شم؟',
      pa: 'میرے مالک نے دو مہینیاں توں میری تنخواہ روک رکھی اے، میں کیہ کر سکدا آں؟',
      roman_ur: 'Mera employer 2 mahine se salary nahi de raha, kya legal rasta hai?',
    },
  },
  {
    id: 'q-cyber',
    topicKey: 'cyber',
    text: {
      en: 'Someone is threatening me online and trying to blackmail me.',
      ur: 'کوئی مجھے آن لائن دھمکیاں دے رہا ہے اور بلیک میل کرنے کی کوشش کر رہا ہے۔',
      sd: 'ڪو مون کي آن لائين ڌمڪيون ڏئي رهيو آهي ۽ بليڪ ميل ڪري رهيو آهي.',
      ps: 'یو څوک ما ته آنلاین ګواښونه کوي او د بلیک مېل هڅه کوي.',
      pa: 'کوئی مینوں آن لائن دھمکیاں دے رہیا اے تے بلیک میل کرن دی کوشش کر رہیا اے۔',
      roman_ur: 'Koi mujhe online blackmail aur threaten kar raha hai, kya karun?',
    },
  },
  {
    id: 'q-tenant',
    topicKey: 'tenant',
    text: {
      en: 'My landlord is refusing to return my security deposit after moving out.',
      ur: 'گھر خالی کرنے کے بعد مکان مالک میرا سیکیورٹی ڈپازٹ واپس نہیں کر رہا۔',
      sd: 'گهر خالي ڪرڻ کان پوءِ مڪان مالڪ سيڪيورٽي ڊپازٽ واپس نٿو ڪري.',
      ps: 'د کور له پرېښودو وروسته مالک زما د ضمانت پیسې نه راکوي.',
      pa: 'گھر خالی کرن مگروں مکان مالک میرا سیکیورٹی ڈپازٹ واپس نہیں کر رہیا۔',
      roman_ur: 'Makan malik ghar khali karne ke baad security deposit wapas nahi kar raha.',
    },
  },
  {
    id: 'q-fraud',
    topicKey: 'fraud',
    text: {
      en: 'Someone scammed me through a fake mobile banking call. How can I complain?',
      ur: 'جعلی بینک کال کے ذریعے مجھ سے مالی فراڈ ہوا ہے، شکایت کیسے کروں؟',
      sd: 'جعلي بئنڪ ڪال ذريعي مون سان فراڊ ٿيو آهي، شڪايت ڪيئن ڪريان؟',
      ps: 'د جعلي بانکي زنګ له لارې راسره مالي درغلي شوې، شکایت څنګه وکړم؟',
      pa: 'جعلی بینک کال راہیں میرے نال مالی فراڈ ہویا اے، شکایت کیویں کراں؟',
      roman_ur: 'Fake banking call se mere sath fraud ho gaya hai, complain kaise karun?',
    },
  },
];

function detectTopic(text: string): 'police' | 'salary' | 'cyber' | 'tenant' | 'fraud' | 'general' {
  const q = text.toLowerCase();
  if (/police|thana|arrest|phone|check|warrant|fir|پولیس|تھان|پوليس|پولیسو/.test(q)) {
    return 'police';
  }
  if (/salary|wage|employer|job|pay|tankhwah|تنخواہ|پگهار|معاش|نوکری/.test(q)) {
    return 'salary';
  }
  if (/online|blackmail|photo|cyber|harass|threat|دھمک|بلیک میل|ہراسانی|بليڪ ميل|ګواښ/.test(q)) {
    return 'cyber';
  }
  if (/landlord|tenant|deposit|rent|evict|makan|kiraya|کرایہ|مکان|مسواڙ|کرایه/.test(q)) {
    return 'tenant';
  }
  if (/fraud|scam|bank|easypaisa|jazzcash|cheque|فراڈ|فراڊ|درغلي|دھوکہ/.test(q)) {
    return 'fraud';
  }
  return 'general';
}

function detectEmergency(text: string): boolean {
  const q = text.toLowerCase();
  return /immediate danger|beating|kidnap|kill|weapon|lockup|abduct|جان کا خطرہ|تشدد|حراست|اغوا|خطرو|مرګ/.test(q);
}

function localizeAnswerText(
  lang: AnswerLanguage,
  map: Record<'en' | 'ur' | 'roman_ur' | 'sd' | 'ps' | 'pa', string>
): string {
  return map[lang] || map.en;
}

export function buildDemoAssistantResponse(query: UserQuery): AssistantStructuredResponse {
  const topic = detectTopic(query.text);
  const jurisdictionObj = getJurisdictionById(query.jurisdiction);
  const jurisdictionName = jurisdictionObj.name.en;
  const cityLabel = query.cityOrDistrict?.trim() ? ` (${query.cityOrDistrict.trim()})` : '';
  const lang = query.answerLanguage;
  const emergency = detectEmergency(query.text);

  const jurisdictionNote =
    lang === 'ur'
      ? `منتخب دائرہ اختیار: ${jurisdictionObj.name.ur}${cityLabel} — نوٹ: یہ فرنٹ اینڈ ڈیمو ہے؛ حتمی اطلاق کے لیے صوبائی و مقامی قوانین کی تصدیق ضروری ہے۔`
      : lang === 'roman_ur'
        ? `Selected Jurisdiction: ${jurisdictionName}${cityLabel} — Note: Yeh frontend demonstration hai; provincial aur local rules ki official tasdeeq zaroori hai.`
        : `Selected jurisdiction: ${jurisdictionName}${cityLabel}. Note: Laws and complaint authorities can vary across Pakistani provinces; this demo does not verify jurisdiction automatically.`;

  if (topic === 'police') {
    return {
      id: `resp-${Date.now()}`,
      detectedTopic: 'Police Stop / Device Search Safeguards',
      answerLanguage: lang,
      jurisdictionNote,
      requiresEmergencyBanner: emergency,
      understandingSituation: localizeAnswerText(lang, {
        en: 'You are asking whether police officers can stop you and inspect your personal mobile phone during a check, and what protections apply.',
        ur: 'آپ یہ جاننا چاہتے ہیں کہ چیکنگ کے دوران پولیس آپ کا ذاتی موبائل فون چیک کر سکتی ہے یا نہیں اور آپ کے بنیادی حقوق کیا ہیں۔',
        roman_ur: 'Aap pooch rahe hain ke checking ke dauran police wala aapka personal phone check kar sakta hai ya nahi, aur aapke buniyadi huqooq kya hain.',
        sd: 'توهان پڇي رهيا آهيو ته چيڪنگ دوران پوليس توهان جو ذاتي موبائل چيڪ ڪري سگهي ٿي يا نه.',
        ps: 'تاسو پوښتئ چې ایا پولیس کولی شي د پلټنې پر مهال ستاسو شخصي موبایل وګوري او ستاسو حقونه څه دي.',
        pa: 'تسیں پچھ رہے او کہ چیکنگ ویلے پولیس تہاڈا ذاتی فون چیک کر سکدی اے یا نہیں تے تہاڈے بنیادی حق کیہ نیں۔',
      }),
      possibleRights: [
        localizeAnswerText(lang, {
          en: 'Right to dignified treatment and to be informed of the lawful reason for being stopped or searched.',
          ur: 'باعزت سلوک اور روکنے یا تلاشی کی قانونی وجہ جاننے کا حق۔',
          roman_ur: 'Izzat ke sath sulook aur rokne ya talashi ki qanooni wajah jannay ka haq.',
          sd: 'عزت سان ورتاءُ ۽ روڪڻ جو قانوني سبب ڄاڻڻ جو حق.',
          ps: 'د درناوي چلند او د درولو د قانوني لامل د پوهېدو حق.',
          pa: 'عزت نال سلوک تے روکن دی قانونی وجہ جانن دا حق۔',
        }),
        localizeAnswerText(lang, {
          en: 'Personal devices contain private communications; routine roadside stops generally do not justify arbitrary browsing of personal data without lawful authority or warrant.',
          ur: 'ذاتی موبائل میں نجی معلومات ہوتی ہیں؛ معمول کی سڑک چیکنگ پر بغیر قانونی جواز یا وارنٹ کے ذاتی ڈیٹا دیکھنا عموماً جائز نہیں سمجھا جاتا۔',
          roman_ur: 'Personal phone mein private data hota hai; mamool ki checking par bina qanooni jawaz ya warrant ke private messages dekhna aam taur par jaiz nahi hota.',
          sd: 'ذاتي فون ۾ پرائيويٽ ڊيٽا هوندو آهي؛ بنا قانوني جواز جي ذاتي پيغام ڏسڻ مناسب ناهي.',
          ps: 'شخصي موبایل کې پټ معلومات وي؛ پرته له قانوني جواز د شخصي معلوماتو کتل سم نه دي.',
          pa: 'ذاتی موبائل وچ نجی معلومات ہوندیاں نیں؛ بناں قانونی وجہ یا وارنٹ دے ذاتی ڈیٹا ویکھنا عام طور تے جائز نہیں۔',
        }),
        localizeAnswerText(lang, {
          en: 'Right to inform a family member or consult a lawyer if detained or taken to a police station.',
          ur: 'حراست یا تھانے لے جانے کی صورت میں اہلِ خانہ اور وکیل سے رابطے کا حق۔',
          roman_ur: 'Hirasat ya thanay le jane ki surat mein family aur wakeel se rabta karne ka haq.',
          sd: 'حراست جي صورت ۾ گهرڀاتين ۽ وڪيل سان رابطي جو حق.',
          ps: 'د نیولو پر مهال له کورنۍ او وکیل سره د اړیکې حق.',
          pa: 'حراست دی صورت وچ گھر والیاں تے وکیل نال رابطے دا حق۔',
        }),
      ],
      relevantLawSummary: localizeAnswerText(lang, {
        en: 'Constitutional privacy/dignity safeguards and criminal search rules apply (exact section mapping pending Phase 2 verification for your selected province).',
        ur: 'آئینی تحفظاتِ وقار و رازداری اور فوجداری تلاشی کے قواعد لاگو ہوتے ہیں (متعلقہ دفعات کی تصدیق بیک اینڈ فیز 2 میں شامل ہوگی)۔',
        roman_ur: 'Constitutional privacy/dignity aur criminal search rules laagu hote hain (verified section numbers Phase 2 backend mein connect honge).',
        sd: 'آئيني وقار ۽ فوجداري تلاشي جا قاعدا لاڳو ٿين ٿا (تصديق ٿيل دفعات اڳئين مرحلي ۾ شامل ٿيندا).',
        ps: 'اساسي محرمیت او د پلټنې اصول پلي کېږي (دقیقې مادې به په دویم پړاو کې تایید شي).',
        pa: 'آئینی رازداری تے تلاشی دے اصول لاگو ہوندے نیں (تصدیق شدہ دفعات اگلے مرحلے وچ شامل ہون گیاں)۔',
      }),
      advancedLegalNotes:
        'Advanced Mode context (Demo): Inspection of electronic devices typically intersects with constitutional protections regarding dignity/privacy and procedural rules governing search and seizure of property/evidence. Verify provincial Police Rules and electronic crime seizure procedures with an advocate.',
      whatYouCanDoNext: [
        localizeAnswerText(lang, {
          en: 'Stay calm and respectful—do not escalate physically.',
          ur: 'پُرسکون اور شائستہ رہیں، کسی قسم کی تلخی یا تصادم سے گریز کریں۔',
          roman_ur: 'Pur-sukoon aur tameez se baat karein—behass ya jhagray se bachein.',
          sd: 'پرسڪون رهو ۽ تڪرار کان پاسو ڪريو.',
          ps: 'ارام پاتې شئ او له شخړې ډډه وکړئ.',
          pa: 'پرسکون رہوو تے تلخی یا جھگڑے توں بچو۔',
        }),
        localizeAnswerText(lang, {
          en: 'Politely ask: "May I know the reason for checking my personal phone, and under which legal order?"',
          ur: 'شائستگی سے پوچھیں: "کیا آپ بتا سکتے ہیں کہ میرا ذاتی فون کس وجہ سے چیک کیا جا رہا ہے؟"',
          roman_ur: 'Tameez se poochein: "Kya aap bata sakte hain ke mera personal phone kis wajah se check kiya ja raha hai?"',
          sd: 'شائستگي سان پڇو ته منهنجو ذاتي فون ڇو چيڪ ڪيو پيو وڃي؟',
          ps: 'په ادب وپوښتئ چې زما شخصي موبایل د کوم قانوني دلیل له مخې کتل کېږي؟',
          pa: 'نرمی نال پچھو کہ میرا ذاتی فون کس قانونی وجہ نال چیک کیتا جا رہیا اے؟',
        }),
        localizeAnswerText(lang, {
          en: 'Call or message a trusted family member with your live location if you feel unsafe.',
          ur: 'اگر غیر محفوظ محسوس کریں تو فوراً کسی قابلِ اعتماد گھر والے کو اپنی لوکیشن بھیج دیں۔',
          roman_ur: 'Agar unsafe mehsoos karein to foran kisi family member ko apni location bhej dein.',
          sd: 'جيڪڏهن غير محفوظ لڳي ته فوري گهرڀاتين کي لوڪيشن موڪليو.',
          ps: 'که ځان ناامنه احساسوئ، سمدستي کورنۍ ته خپل ځای ولېږئ.',
          pa: 'جے غیر محفوظ محسوس کرو تاں فوری گھر دے کسے فرد نوں اپنی لوکیشن بھیجو۔',
        }),
      ],
      possibleComplaintChannels: [
        'Senior police supervisory officer / District Police Complaint Desk (verified regional contacts pending Phase 2)',
        'Provincial Police Public Complaints Portal / Ombudsperson (verify active official channel)',
      ],
      documentsToPreserve: [
        'Exact time, date, and road/checkpoint location.',
        'Officer name, belt number, or police vehicle registration if visible safely.',
        'Names/contacts of any bystanders or companions.',
      ],
      whenToConsultLawyer:
        'Consult a criminal law advocate promptly if your device is seized, you are asked to appear at a police station, or any FIR/detention occurs.',
      sources: [
        {
          id: 'demo-src-police-1',
          title: 'Constitutional & Procedural Search Safeguards (Demo Placeholder)',
          provisionLabel: 'Pending Verified Statutory Citation',
          jurisdiction: query.jurisdiction,
          sourceName: 'Demo Placeholder — Official Text Integration Pending',
          officialUrlPlaceholder: null,
          lastVerifiedDate: '2026-11-30',
          verificationStatus: 'demo_placeholder',
        },
      ],
      isDemonstration: true,
      generatedAt: new Date().toISOString(),
    };
  }

  if (topic === 'salary') {
    return {
      id: `resp-${Date.now()}`,
      detectedTopic: 'Unpaid Salary & Workplace Wage Withholding',
      answerLanguage: lang,
      jurisdictionNote,
      requiresEmergencyBanner: emergency,
      understandingSituation: localizeAnswerText(lang, {
        en: 'Your earned salary has been withheld or delayed by your employer and you want to understand your lawful options.',
        ur: 'آپ کے آجر نے آپ کی کمائی ہوئی تنخواہ روک رکھی ہے اور آپ قانونی راستے جاننا چاہتے ہیں۔',
        roman_ur: 'Aapke employer ne aapki kamai hui salary rok rakhi hai aur aap qanooni options samajhna chahte hain.',
        sd: 'توهان جي مالڪ توهان جي پگهار روڪي ڇڏي آهي ۽ توهان قانوني رستا ڄاڻڻ گهرو ٿا.',
        ps: 'ستاسو کارګمارونکي ستاسو معاش بند کړی او تاسو غواړئ قانوني لارې وپېژنئ.',
        pa: 'تہاڈے مالک نے تہاڈی تنخواہ روک رکھی اے تے تسیں قانونی رستے جاننا چاہندے او۔',
      }),
      possibleRights: [
        localizeAnswerText(lang, {
          en: 'Entitlement to timely payment for completed work without arbitrary withholding.',
          ur: 'کیے گئے کام کے بدلے مقررہ وقت پر مکمل اجرت پانے کا حق۔',
          roman_ur: 'Kiye gaye kaam ke badlay waqt par poori tankhwah pane ka haq.',
          sd: 'ڪيل ڪم جي وقت سر مڪمل پگهار حاصل ڪرڻ جو حق.',
          ps: 'د ترسره شوي کار پر وړاندې پر خپل وخت د معاش ترلاسه کولو حق.',
          pa: 'کیتے گئے کم دے بدلے ویلے سر پوری تنخواہ لین دا حق۔',
        }),
        localizeAnswerText(lang, {
          en: 'Protection against undocumented or unauthorized salary deductions.',
          ur: 'بغیر اطلاع اور قانونی جواز کے کٹوتیوں سے تحفظ۔',
          roman_ur: 'Bina qanooni jawaz ke salary mein katoti se tahaffuz.',
          sd: 'بنا جواز پگهار مان ڪٽوتي خلاف تحفظ.',
          ps: 'د غیر قانوني کسراتو پر وړاندې خوندیتوب.',
          pa: 'بناں وجہ تنخواہ وچوں کٹوتی توں تحفظ۔',
        }),
      ],
      relevantLawSummary: localizeAnswerText(lang, {
        en: `Provincial wage payment and labour laws in ${jurisdictionName} apply depending on your workplace type and role (demo summary pending verified section references).`,
        ur: `${jurisdictionObj.name.ur} کے صوبائی محنت و اجرت کے قوانین کام کی نوعیت کے مطابق لاگو ہوتے ہیں (حوالہ تصدیق طلب)۔`,
        roman_ur: `${jurisdictionName} ke provincial labour aur payment of wages qawaneen aapki job aur idaray ki noiyat ke mutabiq laagu hote hain.`,
        sd: `${jurisdictionObj.name.sd} جا صوبائي مزدور قانون لاڳو ٿين ٿا.`,
        ps: `د ${jurisdictionObj.name.ps} ولایتي د کار قوانین پلي کېږي.`,
        pa: `${jurisdictionObj.name.pa} دے صوبائی مزدور قانون کم دی نوعیت مطابق لاگو ہوندے نیں۔`,
      }),
      advancedLegalNotes:
        'Advanced Mode context (Demo): Jurisdiction varies between the Authority under Provincial Payment of Wages enactments (for covered establishments/workers), Provincial Labour Courts, or Civil Courts (breach of employment contract) depending on supervisory status and establishment registration.',
      whatYouCanDoNext: [
        localizeAnswerText(lang, {
          en: 'Send a polite written message or email listing the unpaid months and exact amount.',
          ur: 'تحریری پیغام یا ای میل بھیجیں جس میں بقایا مہینوں اور رقم کی واضح تفصیل ہو۔',
          roman_ur: 'Ek tehreeri message ya email bhejein jismein baqaya mahinon aur raqam ki wazeh tafseel ho.',
          sd: 'باقي مهينن ۽ رقم جي تفصيل سان تحريري ياددهاني موڪليو.',
          ps: 'د پاتې میاشتو او پیسو له جزییاتو سره لیکلی یادښت واستوئ.',
          pa: 'لکھتی پیغام یا ای میل بھیجو جس وچ باقی مہینے تے رقم واضح ہووے۔',
        }),
        localizeAnswerText(lang, {
          en: 'Back up attendance logs, offer letters, salary slips, and work WhatsApp/email threads.',
          ur: 'حاضری ریکارڈ، اپائنٹمنٹ لیٹر، پچھلی سلپس اور کام کے پیغامات کا بیک اپ محفوظ کریں۔',
          roman_ur: 'Attendance record, offer letter, salary slips aur kaam ke WhatsApp/email messages save kar lein.',
          sd: 'حاضري، آفر ليٽر ۽ پگهار سلپون محفوظ ڪريو.',
          ps: 'د حاضري، دندې لیک او پخواني معاش اسناد خوندي کړئ.',
          pa: 'حاضری، آفر لیٹر، تنخواہ پرچیاں تے کم دے پیغام سانبھ کے رکھو۔',
        }),
      ],
      possibleComplaintChannels: [
        `Provincial Labour Department / Authority for Payment of Wages (${jurisdictionName} — verified address pending)`,
        'Civil Court recovery notice via a labour/civil advocate if outside statutory worker thresholds',
      ],
      documentsToPreserve: [
        'Appointment letter, ID card of employment, or job offer messages.',
        'Bank statements showing previous monthly salary credits.',
        'Attendance records, shift schedules, or written demands sent to HR/employer.',
      ],
      whenToConsultLawyer:
        'Consult a labour advocate if your written demand goes unanswered after 7–14 days or if the employer threatens false allegations.',
      sources: [
        {
          id: 'demo-src-salary-1',
          title: 'Provincial Payment of Wages Framework (Demo Placeholder)',
          provisionLabel: 'Provincial Labour Jurisdiction — Pending Verification',
          jurisdiction: query.jurisdiction,
          sourceName: 'Demo Placeholder — Official Provincial Code Pending',
          officialUrlPlaceholder: null,
          lastVerifiedDate: '2026-11-30',
          verificationStatus: 'pending_verification',
        },
      ],
      isDemonstration: true,
      generatedAt: new Date().toISOString(),
    };
  }

  if (topic === 'cyber') {
    return {
      id: `resp-${Date.now()}`,
      detectedTopic: 'Online Harassment & Digital Blackmail',
      answerLanguage: lang,
      jurisdictionNote,
      requiresEmergencyBanner: true,
      understandingSituation: localizeAnswerText(lang, {
        en: 'You are facing online threats, blackmail, or misuse of personal digital content and need safe, lawful steps.',
        ur: 'آپ کو آن لائن دھمکیوں، بلیک میلنگ یا ذاتی مواد کے غلط استعمال کا سامنا ہے اور آپ محفوظ قانونی قدم جاننا چاہتے ہیں۔',
        roman_ur: 'Aapko online dhamkiyon ya blackmail ka samna hai aur aap mehfooz qanooni qadam janna chahte hain.',
        sd: 'توهان کي آن لائين ڌمڪين يا بليڪ ميلنگ جو منهن ڏسڻو پئجي رهيو آهي.',
        ps: 'تاسو له آنلاین ګواښونو یا بلیک مېل سره مخ یاست او خوندي قانوني لار غواړئ.',
        pa: 'تہانوں آن لائن دھمکیاں یا بلیک میلنگ دا سامنا اے تے تسیں محفوظ قانونی قدم جاننا چاہندے او۔',
      }),
      possibleRights: [
        localizeAnswerText(lang, {
          en: 'Protection against cyber extortion, unauthorized sharing of intimate/private visuals, and online criminal intimidation.',
          ur: 'آن لائن بلیک میلنگ، ذاتی تصاویر کے غیر مجاز پھیلاؤ اور ڈیجیٹل دھمکیوں کے خلاف قانونی تحفظ۔',
          roman_ur: 'Online blackmail, personal photos ke ghair qanooni istemal aur dhamkiyon ke khilaf qanooni tahaffuz.',
          sd: 'آن لائين بليڪ ميلنگ ۽ ذاتي تصويرون پکيڙڻ خلاف قانوني تحفظ.',
          ps: 'د آنلاین بلیک مېل او د شخصي انځورونو د غیر قانوني خپرولو پر وړاندې ساتنه.',
          pa: 'آن لائن بلیک میلنگ تے ذاتی تصویراں پھیلاؤن خلاف قانونی تحفظ۔',
        }),
      ],
      relevantLawSummary: localizeAnswerText(lang, {
        en: 'Federal electronic crimes legislation governs online harassment, blackmail, and impersonation across Pakistan (exact sections pending verification).',
        ur: 'وفاقی الیکٹرانک جرائم کے قوانین پاکستان بھر میں آن لائن ہراسانی اور بلیک میلنگ کا احاطہ کرتے ہیں (دفعات تصدیق طلب)۔',
        roman_ur: 'Federal electronic crimes legislation poore Pakistan mein online harassment aur blackmail par laagu hoti hai.',
        sd: 'وفاقي اليڪٽرانڪ ڏوهن وارا قانون سڄي پاڪستان ۾ لاڳو ٿين ٿا.',
        ps: 'د برېښنايي جرمونو فدرالي قوانین په ټول پاکستان کې پلي کېږي.',
        pa: 'وفاقی الیکٹرانک جرائم دے قانون پورے پاکستان وچ آن لائن ہراسانی تے لاگو ہوندے نیں۔',
      }),
      advancedLegalNotes:
        'Advanced Mode context (Demo): Forensically usable evidence requires original digital artifacts (URLs, profile numeric IDs, unedited screenshots, payment account identifiers). Avoid deleting chats prematurely.',
      whatYouCanDoNext: [
        localizeAnswerText(lang, {
          en: 'Do not pay money to blackmailers—paying rarely ends threats.',
          ur: 'ہرگز رقم نہ دیں—پیسے دینے سے بلیک میلنگ ختم نہیں ہوتی۔',
          roman_ur: 'Bilkul paise na dein—paise dene se blackmailing khatam nahi hoti.',
          sd: 'بلڪل پئسا نه ڏيو—پئسا ڏيڻ سان بليڪ ميلنگ ختم نٿي ٿئي.',
          ps: 'هېڅکله پیسې مه ورکوئ—دا ستونزه نه حل کوي.',
          pa: 'بالکل پیسے نہ دیو—پیسے دین نال بلیک میلنگ مکدی نہیں۔',
        }),
        localizeAnswerText(lang, {
          en: 'Save uncropped screenshots with profile URLs, account IDs, and timestamps BEFORE blocking.',
          ur: 'بلاک کرنے سے پہلے پروفائل لنک، یوزر آئی ڈی اور وقت سمیت مکمل اسکرین شاٹس محفوظ کریں۔',
          roman_ur: 'Block karne se pehle profile URL, user ID aur time ke sath full screenshots save kar lein.',
          sd: 'بلاڪ ڪرڻ کان اڳ پروفائل لنڪ ۽ وقت سميت اسڪرين شاٽ محفوظ ڪريو.',
          ps: 'له بندولو مخکې بشپړ سکرین شاټونه او د پروفایل لینک خوندي کړئ.',
          pa: 'بلاک کرن توں پہلاں پروفائل لنک تے ویلے سمیت پورے سکرین شاٹ سانبھ لوو۔',
        }),
      ],
      possibleComplaintChannels: [
        'Federal Cybercrime Investigation Authority (official reporting portal & contact links pending verification)',
        'Local police station if physical threats or in-person stalking are involved',
      ],
      documentsToPreserve: [
        'Uncropped chat screenshots, voice messages, and call logs.',
        'Exact social media profile links / phone numbers used by the harasser.',
        'Any bank/mobile wallet numbers shared for extortion.',
      ],
      whenToConsultLawyer:
        'Seek legal advice or a trusted family/counsellor support person immediately if threats involve physical harm, minors, or ongoing extortion.',
      sources: [
        {
          id: 'demo-src-cyber-1',
          title: 'Federal Electronic Crimes Framework (Demo Placeholder)',
          provisionLabel: 'Pending Verified Statutory Citation',
          jurisdiction: 'federal',
          sourceName: 'Demo Placeholder — Official Text Verification Pending',
          officialUrlPlaceholder: null,
          lastVerifiedDate: '2026-11-30',
          verificationStatus: 'demo_placeholder',
        },
      ],
      isDemonstration: true,
      generatedAt: new Date().toISOString(),
    };
  }

  return {
    id: `resp-${Date.now()}`,
    detectedTopic: topic === 'tenant' ? 'Tenancy & Security Deposit' : topic === 'fraud' ? 'Financial Fraud / Scam' : 'General Citizen Legal Guidance (Demo)',
    answerLanguage: lang,
    jurisdictionNote,
    requiresEmergencyBanner: emergency,
    understandingSituation: localizeAnswerText(lang, {
      en: 'You have described a civil, tenancy, consumer, or financial dispute and want to understand your protections and practical next steps.',
      ur: 'آپ نے کرایہ داری، مالی معاملے یا شہری تنازعے کے بارے میں پوچھا ہے اور آپ اپنے حقوق اور عملی اقدامات جاننا چاہتے ہیں۔',
      roman_ur: 'Aapne kirayadari, mali muamlay ya shehri maslay ke baray mein poocha hai aur qanooni options janna chahte hain.',
      sd: 'توهان مسواڙداري، مالي يا شهري تڪرار بابت قانوني رهنمائي گهري آهي.',
      ps: 'تاسو د کرایې، مالي یا مدني شخړې په اړه د خپلو حقونو پوښتنه کړې ده.',
      pa: 'تسیں کرایہ داری، مالی معاملے یا شہری مسئلے بارے اپنے حق تے اگلے قدم پچھے نیں۔',
    }),
    possibleRights: [
      localizeAnswerText(lang, {
        en: 'Right to fair adherence to written agreements, transparent receipts, and lawful dispute resolution without intimidation.',
        ur: 'تحریری معاہدوں کی پاسداری، واضح رسیدوں اور بغیر دباؤ قانونی حل کا حق۔',
        roman_ur: 'Tehreeri muahiday ki pasdari, raseedon aur bina dhamki qanooni hal ka haq.',
        sd: 'معاهدي جي پابندي، رسيدن ۽ قانوني حل جو حق.',
        ps: 'د لیکلي تړون د درناوي، رسیدونو او قانوني حل حق.',
        pa: 'لکھتی معاہدے دی پابندی، رسیداں تے بناں دباؤ قانونی حل دا حق۔',
      }),
    ],
    relevantLawSummary: localizeAnswerText(lang, {
      en: `Depending on whether your issue involves tenancy, consumer services, or financial fraud, provincial and federal frameworks in ${jurisdictionName} may apply (demo summary).`,
      ur: `مسئلے کی نوعیت کے مطابق ${jurisdictionObj.name.ur} کے صوبائی یا وفاقی قوانین لاگو ہو سکتے ہیں (ڈیمو خلاصہ)۔`,
      roman_ur: `Maslay ki noiyat ke mutabiq ${jurisdictionName} ke provincial ya federal qawaneen laagu ho sakte hain (demo summary).`,
      sd: `مسئلي مطابق ${jurisdictionObj.name.sd} جا قانون لاڳو ٿي سگهن ٿا.`,
      ps: `د ستونزې له مخې د ${jurisdictionObj.name.ps} قوانین پلي کېږي.`,
      pa: `مسئلے مطابق ${jurisdictionObj.name.pa} دے صوبائی یا وفاقی قانون لاگو ہو سکدے نیں۔`,
    }),
    advancedLegalNotes:
      'Advanced Mode context (Demo): Distinguish civil breach/tenancy claims (Rent Controller or Civil Court) from criminal deception/cheating or banking fraud escalation channels.',
    whatYouCanDoNext: [
      localizeAnswerText(lang, {
        en: 'Write down a clear timeline with dates, amounts, and names of all parties involved.',
        ur: 'تاریخوں، رقم اور متعلقہ افراد کے ناموں کے ساتھ ایک واضح ٹائم لائن تحریر کریں۔',
        roman_ur: 'Tareekhon, raqam aur logon ke naamon ke sath ek saaf timeline likh lein.',
        sd: 'تاريخن، رقم ۽ ماڻهن جي نالن سان هڪ صاف رڪارڊ لکو.',
        ps: 'له نېټو، پیسو او اړوند کسانو سره روښانه مهالوېش ولیکئ.',
        pa: 'تاریخاں، رقم تے متعلقہ لوکاں دے ناواں نال اک صاف ریکارڈ لکھو۔',
      }),
      localizeAnswerText(lang, {
        en: 'Send a calm written notice/message requesting resolution within a clear timeframe.',
        ur: 'مسئلے کے حل کے لیے ایک واضح مدت کے ساتھ شائستہ تحریری نوٹس یا پیغام بھیجیں۔',
        roman_ur: 'Maslay ke hal ke liye ek munasib waqt de kar tehreeri notice ya message bhejein.',
        sd: 'مسئلي جي حل لاءِ مناسب وقت ڏئي تحريري نوٽيس موڪليو.',
        ps: 'د حل لپاره له مناسب وخت سره لیکلی خبرتیا واستوئ.',
        pa: 'مسئلے دے حل لئی واضح ویلے نال لکھتی نوٹس یا پیغام بھیجو۔',
      }),
    ],
    possibleComplaintChannels: [
      'Provincial Rent Controller / Consumer Court / Banking Dispute Helpline (verify official local portal in Phase 2)',
      'Local Legal Aid / Bar Council free legal aid desk if financial constraints prevent hiring private counsel',
    ],
    documentsToPreserve: [
      'Written agreements, receipts, bank transfer screenshots, and transaction IDs.',
      'Chat history or voice notes confirming terms or promises.',
      'Photos/videos of property handover or defective items if applicable.',
    ],
    whenToConsultLawyer:
      'Consult a qualified Pakistani advocate before signing any settlement waiver or initiating formal court/tribunal filings.',
    sources: [
      {
        id: 'demo-src-general-1',
        title: 'Provincial Civil, Tenancy & Fraud Reference (Demo Placeholder)',
        provisionLabel: 'Jurisdiction Verification Pending',
        jurisdiction: query.jurisdiction,
        sourceName: 'Demo Placeholder — Official Sources Pending',
        officialUrlPlaceholder: null,
        lastVerifiedDate: '2026-11-30',
        verificationStatus: 'pending_verification',
      },
    ],
    isDemonstration: true,
    generatedAt: new Date().toISOString(),
  };
}
