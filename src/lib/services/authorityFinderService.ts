import type {
  AuthorityFinderQuery,
  AuthorityMatchResult,
  ComplaintAuthority,
  ComplaintCategoryId,
  JurisdictionId,
  RespondentType,
  SupportedLocale,
} from '../../types/legal';
import { COMPLAINT_AUTHORITIES } from '../mock-data/complaintAuthoritiesData';
import { getComplaintCategoryById } from '../mock-data/complaintCategoriesData';

export interface AuthorityDetectionResult {
  detectedCategory: ComplaintCategoryId | null;
  suggestedRespondent: RespondentType | null;
  isEmergency: boolean;
  isMedicineIssue: boolean;
  isFederalDepartmentHint: boolean;
  confidence: 'high' | 'medium' | 'low';
  explanation: Record<SupportedLocale, string>;
}

export interface AuthorityMatchResponse {
  detection: AuthorityDetectionResult;
  results: AuthorityMatchResult[];
  emergencyReasons: string[];
}

interface CategoryRule {
  category: ComplaintCategoryId;
  respondent?: RespondentType;
  keywords: RegExp[];
  weight?: number;
}

const EMERGENCY_PATTERNS: RegExp[] = [
  /\b(missing\s+(?:a\s+)?(?:child|kid|son|daughter|boy|girl|minor)|(?:child|kid|son|daughter|boy|girl|minor)\s+(?:is|was|has\s+been|went)?\s*missing|abducted|kidnap|kidnapped|child abuse|sexual assault|rape|domestic violence beating|being attacked|active threat|kill me|murder threat|unlawful confinement|locked up|immediate danger|bleeding|medical emergency)\b/i,
  /(گمشدہ بچ|بچہ گم|بچی گم|اغوا|جان کو خطرہ|فوری خطرہ|تشدد ہو رہا|مار پیٹ|بند کر رکھا|قتل کی دھمکی|ہنگامی)/u,
  /(گم ٿيل ٻار|اغوا|فوري خطرو|تشدد)/u,
  /(ورک شوی ماشوم|تښتول|فوري خطر|تاوتریخوالی)/u,
  /(گمشدہ بال|اغوا|فوری خطرہ|مار کٹائی)/u,
  /\b(bacha gum|bachi gum|aghwa|jaan ka khatra|marne ki dhamki|fori khatra|tashaddud)\b/i,
];

const CATEGORY_RULES: CategoryRule[] = [
  {
    category: 'child_protection',
    respondent: 'private_individual',
    weight: 14,
    keywords: [
      /\b(missing\s+(?:a\s+)?(?:child|kid|son|daughter|boy|girl|minor)|(?:child|kid|son|daughter|boy|girl|minor)\s+(?:is|was|has\s+been|went)?\s*missing|child abuse|child labour|child labor|abducted child|zarra|zainab alert|child exploitation|minor abducted)\b/i,
      /(گمشدہ بچ|بچہ گم|بچی گم|بچوں پر تشدد|بچوں سے مشقت|چائلڈ لیبر|بچوں کا تحفظ)/u,
      /(گم ٿيل ٻار|ٻارن جي مزدوري|ٻارن جو تحفظ)/u,
      /(ورک شوی ماشوم|د ماشومانو کار|د ماشومانو ساتنه)/u,
      /(گمشدہ بال|بال مزدوری|بالاں دا تحفظ)/u,
      /\b(bacha gum|bachay ki gumshudgi|bachon par tashaddud|child labor)\b/i,
    ],
  },
  {
    category: 'cybercrime',
    respondent: 'online_platform',
    weight: 13,
    keywords: [
      /\b(cyber|cybercrime|nccia|peca|blackmail|extortion|fake account|fake profile|impersonation|hacked|hacking|whatsapp|instagram|facebook|tiktok|snapchat|leaked photo|intimate photo|online harassment|cyberstalking|morphed|phishing|scam link)\b/i,
      /(سائبر|بلیک میل|جعلی اکاؤنٹ|جعلی پروفائل|ہیک|واٹس ایپ|انسٹاگرام|فیس بک|آن لائن ہراسانی|تصاویر لیک)/u,
      /(سائبر|بليڪ ميل|جعلي اڪائونٽ|هيڪ|آن لائين هراساني)/u,
      /(سایبر|بلیک مېل|جعلي حساب|هک|آنلاین ځورونه)/u,
      /(سائبر|بلیک میل|جعلی اکاؤنٹ|ہیک|آن لائن ہراسانی)/u,
      /\b(blackmail kar|account hack|fake id|online dhamki|whatsapp par|facebook par|tasveerain leak|cyber crime)\b/i,
    ],
  },
  {
    category: 'police_law_enforcement',
    respondent: 'police_officer',
    weight: 13,
    keywords: [
      /\b(fir|refuse fir|refusing to register|thana|police|sho|constable|arrest|arrested|detention|warrant|police misconduct|police brutality|illegal detention|custodial|lockup|station house officer|challan abuse)\b/i,
      /(ایف آئی آر|تھانہ|پولیس|بدسلوکی|حراست|گرفتاری|وارنٹ|انکار)/u,
      /(ايف آءِ آر|ٿاڻو|پوليس|بدسلوڪي|انڪار|گرفتاري)/u,
      /(پولیس|تاڼه|ناوړه چلند|توقیف|نیول)/u,
      /(ایف آئی آر|تھانہ|پولیس|بدسلوکی|گرفتاری)/u,
      /\b(fir darj|fir nahi|thana|thanedar|police wala|police ne|giraftar|rashi police)\b/i,
    ],
  },
  {
    category: 'banking_finance',
    respondent: 'bank_financial',
    weight: 13,
    keywords: [
      /\b(bank|atm|debit card|credit card|sbp|state bank|sunwai|mohtasib|unauthorized deduction|deducted money|failed transfer|ibft|raast|easypaisa|jazzcash|sadapay|nayapay|bank account|loan app|remittance)\b/i,
      /(بینک|اے ٹی ایم|کٹوتی|اکاؤنٹ|اسٹیٹ بینک|پیسے کٹ|ٹرانسفر|مالیاتی فراڈ)/u,
      /(بئنڪ|ڪٽوتي|اڪائونٽ|اسٽيٽ بئنڪ|پيسا ڪٽ)/u,
      /(بانک|کسر|حساب|پیسې|لیږد)/u,
      /(بینک|اے ٹی ایم|کٹوتی|اکاؤنٹ|پیسے کٹ)/u,
      /\b(bank se paise|paise kat|atm ne paise|bank deduction|account freeze|unauthorized transaction)\b/i,
    ],
  },
  {
    category: 'electricity_power',
    respondent: 'utility_company',
    weight: 13,
    keywords: [
      /\b(electricity|electric|nepra|disco|lesco|iesco|fesco|mepco|gepco|pesco|tesco|hesco|sepco|qesco|k-electric|kelectric|wapda|meter fault|overbilling|load shedding|transformer|power outage)\b/i,
      /(بجلی|بل|میٹر|نیپرا|لیسکو|آئیسکو|کے الیکٹرک|واپڈا|لوڈشیڈنگ|ٹرانسفارمر)/u,
      /(بجلي|بل|ميٽر|لوڊشيڊنگ|ڪي اليڪٽرڪ)/u,
      /(برېښنا|بیل|میټر|پرچاوي)/u,
      /(بجلی|بل|میٹر|نیپرا|لیسکو|لوڈشیڈنگ)/u,
      /\b(bijli|bijli ka bill|meter kharab|wapda|over billing|light nahi)\b/i,
    ],
  },
  {
    category: 'gas_petroleum',
    respondent: 'utility_company',
    weight: 13,
    keywords: [
      /\b(gas|ogra|sngpl|ssgc|sui gas|low gas pressure|gas bill|gas leak|petrol|lpg|cng)\b/i,
      /(گیس|سوئی گیس|اوگرا|گیس پریشر|پیٹرول)/u,
      /(گئس|سوئي گئس|گئس پريشر)/u,
      /(ګاز|پټرول|د ګاز فشار)/u,
      /(گیس|سوئی گیس|گیس پریشر)/u,
      /\b(gas nahi|gas pressure|sui gas|gas bill)\b/i,
    ],
  },
  {
    category: 'telecom_internet',
    respondent: 'utility_company',
    weight: 12,
    keywords: [
      /\b(pta|sim|dirbs|mobile network|jazz|telenor|zong|ufone|ptcl|nayatel|stormfiber|internet|broadband|isp|spam call|spam sms|unregistered sim)\b/i,
      /(ٹیلی کام|پی ٹی اے|سم|موبائل نیٹ ورک|انٹرنیٹ|پی ٹی سی ایل|سپیم کال)/u,
      /(ٽيليڪام|سم|نيٽورڪ|انٽرنيٽ)/u,
      /(مخابرات|سیم کارت|انټرنیټ|شبکه)/u,
      /(ٹیلی کام|سم|موبائل نیٹ ورک|انٹرنیٹ|پی ٹی سی ایل)/u,
      /\b(sim band|network nahi|ptcl|internet bill|spam calls)\b/i,
    ],
  },
  {
    category: 'workplace_harassment',
    respondent: 'employer',
    weight: 13,
    keywords: [
      /\b(workplace harassment|harassment at work|fospah|sexual harassment|sexually harass\w*|hostile workplace|office harassment|boss harassing|colleague harassing|harassment ombudsperson|(?:harass\w*.*(?:workplace|office|at work|job))|(?:(?:manager|supervisor|boss|colleague|coworker).*harass\w*))\b/i,
      /(کام کی جگہ ہراسانی|دفتر میں ہراسانی|جنسی ہراسانی|فوسپا)/u,
      /(ڪم جي جاءِ تي هراساني|دفتر ۾ هراساني)/u,
      /(په کارځای کې ځورونه|د دفتر ځورونه)/u,
      /(کم دی تھاں ہراسانی|دفتر وچ ہراسانی)/u,
      /\b(office mein harassment|daftar mein haras|boss tang kar|workplace pe haras)\b/i,
    ],
  },
  {
    category: 'employment_labour',
    respondent: 'employer',
    weight: 12,
    keywords: [
      /\b(salary|unpaid salary|wages|unpaid wages|fired|termination|employer|labour|labor|overtime|eobi|pension|gratuity|minimum wage|factory worker)\b/i,
      /(تنخواہ|ملازمت|مزدور|برطرفی|آجر|ای او بی آئی|پینشن|اجرت)/u,
      /(پگهار|ملازمت|مزدور|برطرفي|پينشن)/u,
      /(معاش|کارګر|ګوښه کول|تقاعد)/u,
      /(تنخواہ|ملازمت|مزدوری|برطرفی|پنشن)/u,
      /\b(tankhwah|pagar|salary nahi|naukri se nikal|mazdoor|kam ke paise)\b/i,
    ],
  },
  {
    category: 'corruption_misconduct',
    respondent: 'govt_employee',
    weight: 12,
    keywords: [
      /\b(bribe|bribery|corruption|nab|anti-corruption|kickback|embezzlement|extorting money|demanding money|misuse of funds)\b/i,
      /(رشوت|بدعنوانی|کرپشن|نیب|اینٹی کرپشن|خرد برد)/u,
      /(رشوت|بدعنواني|ڪرپشن|نيب)/u,
      /(رشوت|فساد|اختلاس)/u,
      /(رشوت|بدعنوانی|کرپشن|نیب)/u,
      /\b(rishwat|paise maang|chaa pani|bribe demand|anti corruption)\b/i,
    ],
  },
  {
    category: 'healthcare_hospitals',
    respondent: 'private_company',
    weight: 12,
    keywords: [
      /\b(hospital|clinic|doctor|medical negligence|quack|unlicensed clinic|phc|shcc|drap|medicine|counterfeit drug|expired medicine|pharmacy|wrong treatment|patient)\b/i,
      /(ہسپتال|ڈاکٹر|کلینک|طبی غفلت|عطائی|ادویات|جعلی دوائی|ڈریپ)/u,
      /(اسپتال|ڊاڪٽر|ڪلينڪ|دوائون)/u,
      /(روغتون|ډاکټر|کلینیک|درمل)/u,
      /(ہسپتال|ڈاکٹر|کلینک|دوائی|جعلی دوائی)/u,
      /\b(hospital ne|doctor ne|ghalat ilaj|naqas dawai|fake medicine|clinic)\b/i,
    ],
  },
  {
    category: 'consumer_complaints',
    respondent: 'private_company',
    weight: 11,
    keywords: [
      /\b(defective product|warranty|refund|consumer court|overcharged|shopkeeper|broken product|online shopping scam|fake product|damaged item|seller refusing)\b/i,
      /(ناقص|وارنٹی|ریفنڈ|صارف عدالت|دکاندار|زائد قیمت|خراب چیز)/u,
      /(خراب شي|وارنٽي|صارف عدالت|دڪاندار)/u,
      /(خراب توکي|تضمین|مصرف کوونکي)/u,
      /(خراب شے|وارنٹی|صارف عدالت|دکاندار)/u,
      /\b(kharab cheez|warranty nahi|refund nahi|dukandar|consumer court|nakli saman)\b/i,
    ],
  },
  {
    category: 'education_universities',
    respondent: 'educational_institution',
    weight: 12,
    keywords: [
      /\b(university|hec|degree|attestation|equivalence|college|school|admission|exam board|bise|transcript|campus|teacher misconduct|tuition fee)\b/i,
      /(یونیورسٹی|ڈگری|تصدیق|جامعہ|اسکول|کالج|امتحانی بورڈ)/u,
      /(يونيورسٽي|ڊگري|اسڪول|ڪاليج)/u,
      /(پوهنتون|اسناد|تایید|ښوونځی)/u,
      /(یونیورسٹی|ڈگری|تصدیق|سکول|کالج)/u,
      /\b(degree attestation|university ne|hec|school fee|exam board)\b/i,
    ],
  },
  {
    category: 'property_land',
    respondent: 'landlord',
    weight: 11,
    keywords: [
      /\b(landlord|tenant|security deposit|rent|eviction|illegal occupation|land grabbing|qabza|fard|mutation|inteqal|patwari|board of revenue|property dispute|housing society)\b/i,
      /(مکان مالک|کرایہ|سیکیورٹی ڈپازٹ|قبضہ|اراضی|انتقال|فرد|پٹواری|جائیداد)/u,
      /(مڪان مالڪ|مسواڙ|قبضو|زمين|ملڪيت)/u,
      /(کرایه|ملکیت|ځمکه|غصب)/u,
      /(مکان مالک|کرایہ|قبضہ|زمین|انتقال|جائیداد)/u,
      /\b(makan malik|kiraya|security deposit|qabza|zameen|inteqal|patwari)\b/i,
    ],
  },
  {
    category: 'family_womens_rights',
    respondent: 'private_individual',
    weight: 11,
    keywords: [
      /\b(domestic violence|domestic abuse|women property|inheritance denial|women protection|nikah|khula|maintenance|dowry|harassment of women|shelter)\b/i,
      /(گھریلو تشدد|خواتین کے حقوق|وراثت|خواتین جائیداد|تحفظ نسواں|خرچہ|خلع)/u,
      /(گهريلو تشدد|عورتن جا حق|وراثت)/u,
      /(کورنی تاوتریخوالی|د ښځو حقونه|میراث)/u,
      /(گھریلو تشدد|عورتاں دے حق|وراثت)/u,
      /\b(gharelu tashaddud|wirasat|aurat ka haq|women rights|beating wife)\b/i,
    ],
  },
  {
    category: 'immigration_passport_id',
    respondent: 'govt_department',
    weight: 12,
    keywords: [
      /\b(nadra|cnic|b-form|crc|frc|passport|dgip|immigration|visa|poc|nicop|identity card|smart card)\b/i,
      /(نادرا|شناختی کارڈ|ب فارم|پاسپورٹ|امیگریشن|ویزا)/u,
      /(نادرا|سڃاڻپ ڪارڊ|پاسپورٽ)/u,
      /(نادرا|پېژندپاڼه|پاسپورټ|مهاجرت)/u,
      /(نادرا|شناختی کارڈ|ب فارم|پاسپورٹ)/u,
      /\b(shanakhti card|nadra|passport delay|b form|cnic block)\b/i,
    ],
  },
  {
    category: 'tax_revenue',
    respondent: 'govt_department',
    weight: 12,
    keywords: [
      /\b(fbr|tax|income tax|sales tax|tax refund|iris|pra|srb|kpra|ntn|customs|excise)\b/i,
      /(ایف بی آر|ٹیکس|انکم ٹیکس|سیلز ٹیکس|ریفنڈ|ریونیو)/u,
      /(ايف بي آر|ٽيڪس|روينيو)/u,
      /(مالیه|عواید|FBR)/u,
      /(ایف بی آر|ٹیکس|ریونیو)/u,
      /\b(fbr|tax refund|income tax|sales tax)\b/i,
    ],
  },
  {
    category: 'human_rights',
    respondent: 'govt_department',
    weight: 10,
    keywords: [
      /\b(human rights|nchr|mohr|1099|fundamental rights|discrimination|minority rights|torture|enforced disappearance|unlawful confinement|bonded labour)\b/i,
      /(انسانی حقوق|بنیادی حقوق|امتیازی سلوک|تشدد|جبری گمشدگی|اقلیت)/u,
      /(انساني حق|بنيادي حق|تشدد)/u,
      /(بشري حقونه|اساسي حقونه|تبعیض)/u,
      /(انسانی حق|بنیادی حق|تشدد|اقلیت)/u,
      /\b(insani huqooq|human rights|tashaddud|bonded labor)\b/i,
    ],
  },
  {
    category: 'water_sanitation_municipal',
    respondent: 'govt_department',
    weight: 11,
    keywords: [
      /\b(water supply|drinking water|sewerage|sewage|drain|garbage|waste collection|sanitation|wasa|kwsc|kw&sc|municipal|street light|katchra|gutter)\b/i,
      /(پانی|سیوریج|صفائی|کچرا|بلدیہ|واسا|گٹر|نالی)/u,
      /(پاڻي|سيوريج|صفائي|ڪچرو|بلديه)/u,
      /(اوبه|فاضلاب|پاکوالی|کثافات|ښاروالۍ)/u,
      /(پانی|سیوریج|صفائی|کچرا|بلدیہ|واسا)/u,
      /\b(pani nahi|gutter|sewerage|kachra|safai|wasa|municipal)\b/i,
    ],
  },
  {
    category: 'environment',
    respondent: 'private_company',
    weight: 11,
    keywords: [
      /\b(pollution|industrial smoke|air pollution|toxic waste|hazardous waste|noise pollution|epa|illegal dumping|factory smoke|brick kiln|deforestation)\b/i,
      /(آلودگی|دھواں|فیکٹری|ماحولیاتی|زہریلا فضلہ|شور)/u,
      /(آلودگي|دونهون|ماحولياتي)/u,
      /(ککړتیا|لوګی|چاپېریال)/u,
      /(آلودگی|دھواں|ماحولیاتی)/u,
      /\b(dhuan|aaloodgi|pollution|factory smoke|karkhana)\b/i,
    ],
  },
  {
    category: 'transport_traffic',
    respondent: 'govt_department',
    weight: 11,
    keywords: [
      /\b(traffic|traffic police|driving license|public transport|overcharging fare|bus fare|challan|road safety|rickshaw|transporter)\b/i,
      /(ٹریفک|لائسنس|پبلک ٹرانسپورٹ|کرایہ|چالان)/u,
      /(ٽريفڪ|لائسنس|ٽرانسپورٽ)/u,
      /(ترافیک|جواز|ترانسپورت)/u,
      /(ٹریفک|لائسنس|ٹرانسپورٹ|کرایہ)/u,
      /\b(traffic police|driving licence|kiraya zyada|challan)\b/i,
    ],
  },
  {
    category: 'government_departments',
    respondent: 'govt_department',
    weight: 9,
    keywords: [
      /\b(government department|government office|provincial department|federal department|mohtasib|ombudsman|citizen portal|pcp|maladministration|delay in file|public office|clerical delay)\b/i,
      /(سرکاری محکمہ|سرکاری دفتر|بدانتظامی|تاخیر|محتسب|سٹیزن پورٹل)/u,
      /(سرڪاري کاتو|بدانتظامي|محتسب|دير)/u,
      /(دولتي اداره|اداري ځنډ|محتسب)/u,
      /(سرکاری محکمہ|سرکاری دفتر|بدانتظامی|محتسب)/u,
      /\b(sarkari mahkama|sarkari daftar|kaam rok|delay kar raha|mohtasib)\b/i,
    ],
  },
  {
    category: 'crime_criminal',
    respondent: 'private_individual',
    weight: 9,
    keywords: [
      /\b(theft|robbery|snatching|fraud|cheating|assault|threat|kidnapping|blackmail offline|forgery|scam)\b/i,
      /(چوری|ڈکیتی|دھوکہ دہی|فراڈ|حملہ|دھمکی|جعلسازی)/u,
      /(چوري|فراڊ|حملو|ڌمڪي)/u,
      /(غلا|درغلي|برید|ګواښ)/u,
      /(چوری|دھوکہ|فراڈ|حملہ|دھمکی)/u,
      /\b(chori|dakaiti|dhoka|fraud ho gaya|hamla|dhamki de)\b/i,
    ],
  },
];

const FEDERAL_DEPARTMENT_HINT = /\b(federal|ministry|nadra|passport|dgip|fbr|railways|post|wapda|hec|nepra|ogra|pta|sbp|eobi|islamabad ministry|wafaqi|وفاقی|وفاقي|فدرالي)\b/i;
const MEDICINE_HINT = /\b(medicine|medicines|drug|drugs|tablet|syrup|vaccine|counterfeit|expired medicine|pharmacy|drap|دوائی|ادویات|دوائون|درمل|جعلی دوا|dawai)\b/i;

function getEmergencyReasons(text: string, category?: ComplaintCategoryId | 'all'): string[] {
  const reasons: string[] = [];
  if (category === 'child_protection') {
    reasons.push('Child safety / missing child reports require immediate Police Emergency (15) & MoHR (1099) contact alongside ZARRA.');
  }
  if (EMERGENCY_PATTERNS.some((re) => re.test(text))) {
    reasons.push('Immediate physical safety or missing-person indicators detected. Do not wait for slow online ticket queues.');
  }
  return reasons;
}

export function analyzeProblemInput(
  problemText: string,
  explicitCategory?: ComplaintCategoryId | 'all',
  explicitRespondent?: RespondentType | 'any'
): AuthorityDetectionResult {
  const clean = problemText.trim();
  const isMedicineIssue = MEDICINE_HINT.test(clean);
  const isFederalDepartmentHint = FEDERAL_DEPARTMENT_HINT.test(clean);

  if (!clean && (!explicitCategory || explicitCategory === 'all')) {
    return {
      detectedCategory: null,
      suggestedRespondent: explicitRespondent && explicitRespondent !== 'any' ? explicitRespondent : null,
      isEmergency: false,
      isMedicineIssue: false,
      isFederalDepartmentHint: false,
      confidence: 'low',
      explanation: {
        en: 'Enter a description of your issue or choose a complaint category to identify relevant official authorities.',
        ur: 'متعلقہ سرکاری ادارہ تلاش کرنے کے لیے اپنا مسئلہ تحریر کریں یا زمرہ منتخب کریں۔',
        sd: 'لاڳاپيل ادارو ڳولڻ لاءِ پنهنجو مسئلو لکو يا قسم چونڊيو.',
        ps: 'د اړوندې ادارې موندلو لپاره خپله ستونزه ولیکئ یا کټګوري وټاکئ.',
        pa: 'متعلقہ سرکاری ادارہ لبھن لئی اپنا مسئلہ لکھو یا قسم چُنو۔',
      },
    };
  }

  let bestCategory: ComplaintCategoryId | null =
    explicitCategory && explicitCategory !== 'all' ? explicitCategory : null;
  let suggestedRespondent: RespondentType | null =
    explicitRespondent && explicitRespondent !== 'any' ? explicitRespondent : null;
  let topScore = 0;

  if (!bestCategory && clean) {
    for (const rule of CATEGORY_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (kw.test(clean)) {
          score = Math.max(score, rule.weight || 10);
          break;
        }
      }
      if (score > topScore) {
        topScore = score;
        bestCategory = rule.category;
        if (!suggestedRespondent && rule.respondent) {
          suggestedRespondent = rule.respondent;
        }
      }
    }
  } else if (bestCategory && !suggestedRespondent) {
    const matchedRule = CATEGORY_RULES.find((r) => r.category === bestCategory);
    if (matchedRule?.respondent) {
      suggestedRespondent = matchedRule.respondent;
    }
  }

  // Disambiguate telecom vs cybercrime when WhatsApp/Facebook/blackmail is mentioned
  if (bestCategory === 'telecom_internet' && /\b(whatsapp|facebook|instagram|blackmail|hacked|fake profile|extortion|بلیک میل|ہیک|جعلی اکاؤنٹ)\b/i.test(clean)) {
    bestCategory = 'cybercrime';
    suggestedRespondent = 'online_platform';
    topScore += 15;
  }

  const hasExplicitCategory = Boolean(explicitCategory && explicitCategory !== 'all');

  // Disambiguate explicit bribery / corruption even when occurring in a land/govt/police context
  if (
    !hasExplicitCategory &&
    /(?:\b(?:bribe|bribery|rishwat|kickback|embezzlement|corruption|demanding bribe|asking for bribe)\b|رشوت|بدعنوانی|کرپشن)/iu.test(clean) &&
    bestCategory !== 'police_law_enforcement'
  ) {
    bestCategory = 'corruption_misconduct';
    suggestedRespondent = 'govt_employee';
    topScore = Math.max(topScore, 14);
  }

  // Disambiguate Section 489-F bounced / dishonoured cheques -> Police FIR (unless specifically reporting ATM/bank deduction)
  if (
    !hasExplicitCategory &&
    /(?:\b(?:489-?f|(?:bounced?|dishonour(?:ed)?)\s+cheque|cheque\s+(?:bounc\w*|dishonour\w*))\b|باؤنس\s*چیک|چیک\s*باؤنس)/iu.test(clean) &&
    !/\b(atm|debit card|credit card|unauthorized deduction|sunwai|raast|ibft|easypaisa|jazzcash)\b/i.test(clean)
  ) {
    bestCategory = 'police_law_enforcement';
    suggestedRespondent = 'private_individual';
    topScore = Math.max(topScore, 14);
  }

  // Disambiguate Right to Information (RTI) / Public Information Officer -> Government Departments & Information Commissions
  if (
    !hasExplicitCategory &&
    /(?:\b(?:rti|right to information|public information officer|information commission|article 19a)\b|حقِ?\s*معلومات)/iu.test(clean)
  ) {
    bestCategory = 'government_departments';
    suggestedRespondent = 'govt_department';
    topScore = Math.max(topScore, 14);
  }

  // Disambiguate inheritance / wirasat / 498-A / haq mehr / nikahnama / khula even in property context -> Family & Women's Rights
  if (
    !hasExplicitCategory &&
    /(?:\b(?:wirasat|inheritance|498-?a|nikahnama|haq\s+mehr|khula|talaq|nan\s+nafqa)\b|وراثت|حق\s*مہر|نکاح\s*نامہ|خلع|نان\s*نفقہ)/iu.test(clean)
  ) {
    bestCategory = 'family_womens_rights';
    suggestedRespondent = 'private_individual';
    topScore = Math.max(topScore, 14);
  }

  const isEmergency =
    bestCategory === 'child_protection' ||
    EMERGENCY_PATTERNS.some((re) => re.test(clean));

  const confidence: 'high' | 'medium' | 'low' =
    explicitCategory && explicitCategory !== 'all'
      ? 'high'
      : topScore >= 12
        ? 'high'
        : topScore > 0
          ? 'medium'
          : 'low';

  const catMeta = bestCategory ? getComplaintCategoryById(bestCategory) : null;

  return {
    detectedCategory: bestCategory,
    suggestedRespondent,
    isEmergency,
    isMedicineIssue,
    isFederalDepartmentHint,
    confidence,
    explanation: catMeta
      ? {
          en: `Matched category: ${catMeta.title.en}`,
          ur: `منتخب کردہ زمرہ: ${catMeta.title.ur}`,
          sd: `سڃاتل قسم: ${catMeta.title.sd}`,
          ps: `پېژندل شوې کټګوري: ${catMeta.title.ps}`,
          pa: `پچھانی گئی قسم: ${catMeta.title.pa}`,
        }
      : {
          en: 'Could not confidently map your description to a verified category. Try selecting a category manually.',
          ur: 'آپ کے بیان سے واضح زمرہ متعین نہیں ہو سکا۔ براہِ کرم دستی طور پر زمرہ منتخب کریں۔',
          sd: 'توهان جي بيان مان واضح قسم نه ملي سگهي. مهرباني ڪري دستي طور قسم چونڊيو.',
          ps: 'ستاسو له بیان څخه کټګوري ونه پېژندل شوه. مهرباني وکړئ په لاسي ډول یې وټاکئ.',
          pa: 'تہاڈے بیان توں واضح قسم نہیں لبھی۔ مہربانی کر کے ہتھ نال قسم چُنو۔',
        },
  };
}

function jurisdictionMatches(authority: ComplaintAuthority, jurisdiction: JurisdictionId | 'all'): boolean {
  if (jurisdiction === 'all') return true;
  return authority.jurisdictions.includes(jurisdiction);
}

function buildMatchReason(
  authority: ComplaintAuthority,
  rank: 'primary' | 'secondary' | 'escalation',
  jurisdiction: JurisdictionId | 'all',
  categoryTitle: Record<SupportedLocale, string>
): Record<SupportedLocale, string> {
  const jurLabel = jurisdiction === 'all' ? 'Pakistan' : jurisdiction.toUpperCase();
  if (rank === 'primary') {
    return {
      en: `Primary official forum for ${categoryTitle.en} (${jurLabel}).`,
      ur: `${categoryTitle.ur} کے لیے بنیادی سرکاری فورم (${jurLabel})۔`,
      sd: `${categoryTitle.sd} لاءِ بنيادي سرڪاري ادارو (${jurLabel}).`,
      ps: `د ${categoryTitle.ps} لپاره لومړنۍ رسمي مرجع (${jurLabel}).`,
      pa: `${categoryTitle.pa} لئی بنیادی سرکاری ادارہ (${jurLabel})۔`,
    };
  }
  if (rank === 'escalation') {
    return {
      en: `Escalation / second-level authority if primary resolution fails (${authority.shortName || authority.name}).`,
      ur: `اگر پہلا فورم مسئلہ حل نہ کرے تو اپیل / بالائی ادارہ۔`,
      sd: `جيڪڏهن پهريون ادارو حل نه ڪري ته اپيل جو فورم.`,
      ps: `که لومړۍ مرجع ستونزه حل نه کړي، د تعقیب اداره.`,
      pa: `جے پہلا ادارہ مسئلہ حل نہ کرے تاں اگلا بالائی فورم۔`,
    };
  }
  return {
    en: `Relevant supporting or parallel official authority (${authority.shortName || authority.name}).`,
    ur: `متعلقہ معاون یا متوازی سرکاری ادارہ۔`,
    sd: `لاڳاپيل مددگار يا متوازي سرڪاري ادارو.`,
    ps: `اړونده مرستندویه یا موازي رسمي اداره.`,
    pa: `متعلقہ معاون یا نال جُڑیا سرکاری ادارہ۔`,
  };
}

/**
 * Core matching, filtering, and ranking engine for Official Complaint Authorities.
 */
export function findComplaintAuthorities(query: AuthorityFinderQuery): AuthorityMatchResponse {
  const cleanText = (query.problemText || '').trim();
  const detection = analyzeProblemInput(cleanText, query.category, query.respondentType);
  const emergencyReasons = getEmergencyReasons(cleanText, query.category);

  const activeCategory: ComplaintCategoryId | 'all' =
    query.category && query.category !== 'all'
      ? query.category
      : detection.detectedCategory || 'all';

  // If user typed something specific that didn't match ANY category and didn't select a category
  if (cleanText.length > 0 && activeCategory === 'all') {
    // Allow direct organization name / keyword match in directory before returning empty
    const directTextMatches = COMPLAINT_AUTHORITIES.filter((auth) => {
      const haystack = [
        auth.name,
        auth.shortName || '',
        auth.organizationType,
        auth.description.en,
        ...auth.acceptedIssues,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(cleanText.toLowerCase());
    }).filter((auth) => jurisdictionMatches(auth, query.jurisdiction));

    if (directTextMatches.length === 0) {
      return {
        detection,
        results: [],
        emergencyReasons,
      };
    }

    return {
      detection,
      results: directTextMatches.map((auth, idx) => ({
        authority: auth,
        rank: idx === 0 ? 'primary' : 'secondary',
        score: 70 - idx * 5,
        matchReason: {
          en: `Matches organization or issue reference "${cleanText}".`,
          ur: `"${cleanText}" سے متعلق ادارہ یا حوالہ۔`,
          sd: `"${cleanText}" سان لاڳاپيل ادارو.`,
          ps: `له "${cleanText}" سره تړلې اداره.`,
          pa: `"${cleanText}" نال ملدا جُلدا ادارہ۔`,
        },
      })),
      emergencyReasons,
    };
  }

  const effectiveRespondent: RespondentType | 'any' =
    query.respondentType && query.respondentType !== 'any'
      ? query.respondentType
      : detection.suggestedRespondent || 'any';

  let candidates = COMPLAINT_AUTHORITIES.filter((auth) => {
    if (activeCategory !== 'all' && !auth.categories.includes(activeCategory)) {
      return false;
    }
    if (!jurisdictionMatches(auth, query.jurisdiction)) {
      return false;
    }
    if (query.level && query.level !== 'all' && auth.level !== query.level) {
      return false;
    }
    if (query.onlineOnly && !auth.submissionMethod.includes('online')) {
      return false;
    }
    if (query.helplineOnly && !auth.helpline) {
      return false;
    }
    if (query.officeOnly && !auth.submissionMethod.includes('in-person')) {
      return false;
    }
    if (query.verifiedOnly && auth.verificationStatus !== 'verified') {
      return false;
    }
    return true;
  });

  // ── STRICT MANDATE & JURISDICTION GUARDRAILS ──────────────────────────────
  const isProvinceSelected =
    query.jurisdiction !== 'all' &&
    query.jurisdiction !== 'federal' &&
    query.jurisdiction !== 'ict';

  // 1. Cybercrime MUST go to NCCIA, never FIA by default
  if (activeCategory === 'cybercrime') {
    candidates = candidates.filter((a) => a.id !== 'fia-federal');
  }

  // 2. Provincial government department complaints in a province MUST NOT go to Wafaqi Mohtasib
  //    unless user explicitly mentioned a Federal entity (NADRA, Passport, Federal Ministry, etc.)
  if (
    isProvinceSelected &&
    !detection.isFederalDepartmentHint &&
    (activeCategory === 'government_departments' || activeCategory === 'other_government')
  ) {
    candidates = candidates.filter((a) => a.id !== 'wafaqi-mohtasib');
  }

  // 3. In employment_labour, exclude EOBI unless pension / EOBI is specifically asked
  if (
    activeCategory === 'employment_labour' &&
    cleanText &&
    !/\b(eobi|pension|old-age|پینشن|پنشن|تقاعد)\b/i.test(cleanText)
  ) {
    candidates = candidates.filter((a) => a.id !== 'eobi');
  }

  // 4. In healthcare_hospitals, prioritize DRAP when medicine is asked; otherwise keep Provincial Healthcare Commission first
  if (activeCategory === 'healthcare_hospitals' && detection.isMedicineIssue) {
    // Keep DRAP and commissions, DRAP gets primary score below
  }

  // ── SCORING & RANKING ─────────────────────────────────────────────────────
  const catTitle =
    activeCategory !== 'all'
      ? getComplaintCategoryById(activeCategory).title
      : {
          en: 'your complaint',
          ur: 'آپ کی شکایت',
          sd: 'توهان جي شڪايت',
          ps: 'ستاسو شکایت',
          pa: 'تہاڈی شکایت',
        };

  const scored: AuthorityMatchResult[] = candidates.map((auth) => {
    let score = 50;
    let rank: 'primary' | 'secondary' | 'escalation' = 'secondary';

    // Category primary match
    if (activeCategory !== 'all' && auth.categories[0] === activeCategory) {
      score += 20;
    } else if (activeCategory !== 'all' && auth.categories.includes(activeCategory)) {
      score += 10;
    }

    // Respondent alignment
    if (effectiveRespondent !== 'any' && auth.respondentTypes.includes(effectiveRespondent)) {
      score += 12;
    }

    // Verified boost
    if (auth.verificationStatus === 'verified') {
      score += 8;
    }

    // Online portal availability bonus
    if (auth.complaintPortal) {
      score += 4;
    }

    // Specific statutory routing rules
    if (activeCategory === 'cybercrime') {
      if (auth.id === 'nccia') {
        score += 40;
        rank = 'primary';
      } else {
        rank = 'secondary';
      }
    } else if (activeCategory === 'police_law_enforcement') {
      if (auth.id.startsWith('police-')) {
        score += 40;
        rank = 'primary';
      } else if (auth.id === 'nchr') {
        score += 10;
        rank = 'secondary';
      }
    } else if (activeCategory === 'banking_finance') {
      if (auth.id === 'bank-cmu') {
        score += 40;
        rank = 'primary';
      } else if (auth.id === 'sbp-sunwai') {
        score += 25;
        rank = 'secondary';
      } else if (auth.id === 'banking-mohtasib') {
        score += 15;
        rank = 'escalation';
      }
    } else if (activeCategory === 'electricity_power') {
      if (auth.id === 'electricity-disco') {
        score += 40;
        rank = 'primary';
      } else if (auth.id === 'nepra') {
        score += 25;
        rank = 'escalation';
      }
    } else if (activeCategory === 'gas_petroleum') {
      if (auth.id === 'ogra') {
        score += 40;
        rank = 'primary';
      }
    } else if (activeCategory === 'telecom_internet') {
      if (auth.id === 'pta') {
        score += 40;
        rank = 'primary';
      }
    } else if (activeCategory === 'corruption_misconduct') {
      if (isProvinceSelected) {
        if (auth.id === 'provincial-ace') {
          score += 35;
          rank = 'primary';
        } else if (auth.id === 'nab') {
          score += 20;
          rank = 'escalation';
        } else if (auth.id === 'fia-federal') {
          score -= 10;
          rank = 'secondary';
        }
      } else {
        if (auth.id === 'nab') {
          score += 30;
          rank = 'primary';
        } else if (auth.id === 'fia-federal') {
          score += 22;
          rank = 'secondary';
        }
      }
    } else if (activeCategory === 'government_departments' || activeCategory === 'other_government') {
      if (isProvinceSelected && !detection.isFederalDepartmentHint) {
        if (auth.id.startsWith('ombudsman-')) {
          score += 35;
          rank = 'primary';
        } else if (auth.id === 'pcp') {
          score += 20;
          rank = 'secondary';
        }
      } else {
        if (auth.id === 'wafaqi-mohtasib') {
          score += 35;
          rank = 'primary';
        } else if (auth.id === 'pcp') {
          score += 22;
          rank = 'secondary';
        }
      }
    } else if (activeCategory === 'workplace_harassment') {
      if (query.jurisdiction === 'punjab' && auth.id === 'ombudsperson-punjab-harassment') {
        score += 40;
        rank = 'primary';
      } else if (
        (query.jurisdiction === 'sindh' || query.jurisdiction === 'kp' || query.jurisdiction === 'balochistan') &&
        auth.id === 'provincial-womens-harassment'
      ) {
        score += 36;
        rank = 'primary';
      } else if (auth.id === 'fospah') {
        score += isProvinceSelected ? 18 : 40;
        rank = isProvinceSelected ? 'secondary' : 'primary';
      }
    } else if (activeCategory === 'family_womens_rights') {
      if (auth.id === 'mohr') {
        score += 30;
        rank = 'primary';
      } else if (auth.id === 'ombudsperson-punjab-harassment' || auth.id === 'provincial-womens-harassment') {
        score += 26;
        rank = 'primary';
      } else if (auth.id === 'fospah') {
        score += 18;
        rank = 'secondary';
      }
    } else if (activeCategory === 'child_protection') {
      if (auth.id === 'zarra') {
        score += 42;
        rank = 'primary';
      } else if (auth.id.startsWith('police-')) {
        score += 32;
        rank = 'primary';
      } else if (auth.id === 'mohr') {
        score += 24;
        rank = 'secondary';
      } else if (auth.id === 'nccia') {
        score += /\b(online|internet|photo|video|cyber|آن لائن)\b/i.test(cleanText) ? 28 : 5;
        rank = 'secondary';
      }
    } else if (activeCategory === 'human_rights') {
      if (auth.id === 'mohr') {
        score += 32;
        rank = 'primary';
      } else if (auth.id === 'nchr') {
        score += 28;
        rank = 'secondary';
      }
    } else if (activeCategory === 'healthcare_hospitals') {
      if (detection.isMedicineIssue) {
        if (auth.id === 'drap') {
          score += 42;
          rank = 'primary';
        } else {
          rank = 'secondary';
        }
      } else {
        if (auth.id === 'phc-punjab' || auth.id === 'shcc-sindh' || auth.id === 'hcc-kp-balochistan') {
          score += 38;
          rank = 'primary';
        } else if (auth.id === 'drap') {
          score += 10;
          rank = 'secondary';
        }
      }
    } else if (activeCategory === 'education_universities') {
      if (auth.id === 'hec') {
        score += 36;
        rank = 'primary';
      } else if (auth.id.startsWith('ombudsman-') || auth.id === 'pcp') {
        score += 18;
        rank = 'secondary';
      }
    } else if (activeCategory === 'immigration_passport_id') {
      const passportFocused = /\b(passport|dgip|پاسپورٹ|پاسپورٽ|پاسپورټ)\b/i.test(cleanText);
      if (passportFocused && auth.id === 'dgip') {
        score += 40;
        rank = 'primary';
      } else if (!passportFocused && auth.id === 'nadra') {
        score += 38;
        rank = 'primary';
      } else if (auth.id === 'wafaqi-mohtasib') {
        score += 15;
        rank = 'escalation';
      }
    } else if (activeCategory === 'tax_revenue') {
      if (auth.id === 'fbr') {
        score += 36;
        rank = 'primary';
      } else if (auth.id === 'wafaqi-mohtasib') {
        score += 15;
        rank = 'escalation';
      }
    } else if (
      activeCategory === 'water_sanitation_municipal' ||
      activeCategory === 'environment' ||
      activeCategory === 'transport_traffic'
    ) {
      if (auth.id === 'local-municipal-env') {
        score += 36;
        rank = 'primary';
      } else if (auth.id === 'pcp') {
        score += 24;
        rank = 'secondary';
      } else if (auth.id.startsWith('police-') && activeCategory === 'transport_traffic') {
        score += 20;
        rank = 'secondary';
      } else if (auth.id.startsWith('ombudsman-')) {
        rank = 'escalation';
      }
    } else if (
      activeCategory === 'employment_labour' ||
      activeCategory === 'consumer_complaints' ||
      activeCategory === 'property_land' ||
      activeCategory === 'crime_criminal'
    ) {
      if (auth.categories[0] === activeCategory || auth.id.startsWith('provincial-') || auth.id.startsWith('police-')) {
        score += 30;
        rank = 'primary';
      } else if (auth.id.startsWith('ombudsman-')) {
        rank = 'escalation';
      }
    }

    return {
      authority: auth,
      rank,
      score,
      matchReason: buildMatchReason(auth, rank, query.jurisdiction, catTitle),
    };
  });

  // Sort according to user preference
  scored.sort((a, b) => {
    if (query.sortBy === 'online_portal') {
      const aPortal = a.authority.complaintPortal ? 1 : 0;
      const bPortal = b.authority.complaintPortal ? 1 : 0;
      if (bPortal !== aPortal) return bPortal - aPortal;
    } else if (query.sortBy === 'jurisdiction') {
      const order = { local: 0, provincial: 1, federal: 2 };
      if (order[a.authority.level] !== order[b.authority.level]) {
        return order[a.authority.level] - order[b.authority.level];
      }
    }
    return b.score - a.score;
  });

  // Ensure at least the top result is marked primary if all matched as secondary
  if (scored.length > 0 && !scored.some((s) => s.rank === 'primary')) {
    scored[0].rank = 'primary';
  }

  return {
    detection,
    results: scored,
    emergencyReasons,
  };
}

/**
 * Helper used by AI Legal Assistant to populate "Where can you report this?" cleanly.
 */
export function matchAuthorityForAssistantTopic(
  queryText: string,
  jurisdiction: JurisdictionId
): {
  category: ComplaintCategoryId | null;
  primary: ComplaintAuthority | null;
  secondary: ComplaintAuthority | null;
  isEmergency: boolean;
} {
  const response = findComplaintAuthorities({
    problemText: queryText,
    jurisdiction,
  });

  const primary =
    response.results.find((r) => r.rank === 'primary')?.authority ||
    response.results[0]?.authority ||
    null;
  const secondary =
    response.results.find((r) => r.authority.id !== primary?.id)?.authority || null;

  return {
    category: response.detection.detectedCategory,
    primary,
    secondary,
    isEmergency: response.detection.isEmergency,
  };
}

export function getAuthorityById(id: string): ComplaintAuthority | undefined {
  return COMPLAINT_AUTHORITIES.find((a) => a.id === id);
}

export function getAllAuthorities(): ComplaintAuthority[] {
  return COMPLAINT_AUTHORITIES;
}
