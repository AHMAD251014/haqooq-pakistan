import type {
  ComplaintCategoryId,
  ComplaintCategoryMeta,
  RespondentType,
  SupportedLocale,
} from '../../types/legal';

export const COMPLAINT_CATEGORIES: ComplaintCategoryMeta[] = [
  {
    id: 'cybercrime',
    iconName: 'Laptop',
    title: {
      en: 'Cybercrime and Online Harassment',
      ur: 'سائبر کرائم اور آن لائن ہراسانی',
      sd: 'سائبر ڪرائم ۽ آن لائين هراساني',
      ps: 'سایبر جرمونه او آنلاین ځورونه',
      pa: 'سائبر کرائم تے آن لائن ہراسانی',
    },
    shortDesc: {
      en: 'Online blackmail, hacked accounts, fake profiles, digital threats.',
      ur: 'آن لائن بلیک میلنگ، ہیک شدہ اکاؤنٹ، جعلی پروفائل، ڈیجیٹل دھمکیاں۔',
      sd: 'آن لائين بليڪ ميلنگ، هيڪ ٿيل اڪائونٽ ۽ جعلي پروفائيل.',
      ps: 'آنلاین بلیک مېل، هک شوي حسابونه، جعلي پروفایلونه.',
      pa: 'آن لائن بلیک میلنگ، ہیک اکاؤنٹ، جعلی پروفائل۔',
    },
  },
  {
    id: 'police_law_enforcement',
    iconName: 'ShieldAlert',
    title: {
      en: 'Police and Law Enforcement',
      ur: 'پولیس اور قانون نافذ کرنے والے ادارے',
      sd: 'پوليس ۽ قانون لاڳو ڪندڙ ادارا',
      ps: 'پولیس او قانون پلي کوونکې ادارې',
      pa: 'پولیس تے قانون نافذ کرن والے ادارے',
    },
    shortDesc: {
      en: 'Refusal to register FIR, police misconduct, abuse of authority.',
      ur: 'ایف آئی آر درج کرنے سے انکار، پولیس بدسلوکی، اختیارات کا ناجائز استعمال۔',
      sd: 'ايف آءِ آر کان انڪار، پوليس بدسلوڪي يا اختيار جو غلط استعمال.',
      ps: 'د شکایت نه ثبتول، د پولیس ناوړه چلند، د واک ناوړه استفاده.',
      pa: 'ایف آئی آر توں انکار، پولیس بدسلوکی، اختیار دا غلط استعمال۔',
    },
  },
  {
    id: 'crime_criminal',
    iconName: 'AlertTriangle',
    title: {
      en: 'Crime and Criminal Complaints',
      ur: 'جرائم اور فوجداری شکایات',
      sd: 'ڏوهه ۽ فوجداري شڪايتون',
      ps: 'جرمونه او جزايي شکایتونه',
      pa: 'جرائم تے فوجداری شکایتاں',
    },
    shortDesc: {
      en: 'Theft, assault, threats, fraud, missing persons, urgent offences.',
      ur: 'چوری، حملہ، دھمکیاں، دھوکہ دہی اور سنگین جرائم۔',
      sd: 'چوري، حملو، ڌمڪيون، فراڊ ۽ سنگين ڏوهه.',
      ps: 'غلا، برید، ګواښونه، درغلي او جدي جرمونه.',
      pa: 'چوری، حملہ، دھمکیاں، دھوکہ تے سنگین جرم۔',
    },
  },
  {
    id: 'government_departments',
    iconName: 'Landmark',
    title: {
      en: 'Government Department Complaints',
      ur: 'سرکاری محکموں کے خلاف شکایات',
      sd: 'سرڪاري کاتن خلاف شڪايتون',
      ps: 'د دولتي ادارو پر وړاندې شکایتونه',
      pa: 'سرکاری محکمیاں خلاف شکایتاں',
    },
    shortDesc: {
      en: 'Administrative delays, maladministration, refusal of public service.',
      ur: 'سرکاری کام میں تاخیر، بدانتظامی یا عوامی خدمت سے انکار۔',
      sd: 'سرڪاري دير، بدانتظامي يا سروس ڏيڻ کان انڪار.',
      ps: 'اداري ځنډ، ناوړه اداره یا د عامه خدمت نه ورکول.',
      pa: 'سرکاری کم وچ دیر، بدانتظامی یا خدمت توں انکار۔',
    },
  },
  {
    id: 'corruption_misconduct',
    iconName: 'Scale',
    title: {
      en: 'Corruption and Misconduct',
      ur: 'بدعنوانی اور رشوت ستانی',
      sd: 'بدعنواني ۽ رشوت',
      ps: 'فساد او ناوړه چلند',
      pa: 'بدعنوانی تے رشوت ستانی',
    },
    shortDesc: {
      en: 'Bribery demands, misuse of public funds, public official corruption.',
      ur: 'رشوت طلبی، سرکاری فنڈز میں خرد برد یا سرکاری افسر کی بدعنوانی۔',
      sd: 'رشوت گهرڻ، سرڪاري فنڊن ۾ خردبرد.',
      ps: 'د رشوت غوښتنه، د عامه شتمنۍ اختلاس.',
      pa: 'رشوت منگنا، سرکاری فنڈاں وچ غبن یا افسر دی بدعنوانی۔',
    },
  },
  {
    id: 'human_rights',
    iconName: 'Globe',
    title: {
      en: 'Human Rights Violations',
      ur: 'انسانی حقوق کی خلاف ورزیاں',
      sd: 'انساني حقن جون خلاف ورزيون',
      ps: 'د بشري حقونو سرغړونې',
      pa: 'انسانی حقاں دیاں خلاف ورزیاں',
    },
    shortDesc: {
      en: 'Discrimination, custodial abuse, fundamental rights violations.',
      ur: 'امتیازی سلوک، حراست میں تشدد، بنیادی حقوق کی پامالی۔',
      sd: 'اڻ برابري، حراست ۾ تشدد، بنيادي حقن جي ڀڃڪڙي.',
      ps: 'تبعیض، په توقیف کې تاوتریخوالی، د اساسي حقونو سرغړونه.',
      pa: 'امتیازی سلوک، حراست وچ تشدد، بنیادی حقاں دی پامالی۔',
    },
  },
  {
    id: 'workplace_harassment',
    iconName: 'ShieldCheck',
    title: {
      en: 'Workplace Harassment',
      ur: 'کام کی جگہ ہراسانی',
      sd: 'ڪم جي جاءِ تي هراساني',
      ps: 'په کارځای کې ځورونه',
      pa: 'کم دی تھاں تے ہراسانی',
    },
    shortDesc: {
      en: 'Harassment, hostile conduct, or retaliation at offices and workplaces.',
      ur: 'دفتر یا کام کی جگہ پر ہراسانی، نامناسب رویہ یا انتقامی کارروائی۔',
      sd: 'دفتر يا ڪم جي جاءِ تي هراساني يا انتقامي ڪارروائي.',
      ps: 'په دفتر کې ځورونه، نامناسب چلند یا غچ اخیستنه.',
      pa: 'دفتر یا کم دی تھاں ہراسانی یا انتقامی کارروائی۔',
    },
  },
  {
    id: 'employment_labour',
    iconName: 'Briefcase',
    title: {
      en: 'Employment and Labour',
      ur: 'ملازمت اور محنت کش',
      sd: 'ملازمت ۽ مزدور مسئلا',
      ps: 'د کار او کارګرانو مسایل',
      pa: 'ملازمت تے محنت کش',
    },
    shortDesc: {
      en: 'Unpaid salary, unfair termination, wage deductions, EOBI pension.',
      ur: 'تنخواہ کی بندش، ناجائز برطرفی، کٹوتی، ای او بی آئی پینشن۔',
      sd: 'پگهار روڪڻ، ناجائز برطرفي، اي او بي آءِ پينشن.',
      ps: 'نه ورکړل شوی معاش، غیر عادلانه ګوښه کول، تقاعد.',
      pa: 'تنخواہ روکن، ناجائز برطرفی، ای او بی آئی پنشن۔',
    },
  },
  {
    id: 'consumer_complaints',
    iconName: 'ShoppingBag',
    title: {
      en: 'Consumer Complaints',
      ur: 'صارفین کی شکایات',
      sd: 'صارفين جون شڪايتون',
      ps: 'د مصرف کوونکو شکایتونه',
      pa: 'صارفین دیاں شکایتاں',
    },
    shortDesc: {
      en: 'Defective products, warranty refusal, deceptive pricing, poor services.',
      ur: 'ناقص اشیاء، وارنٹی سے انکار، زائد قیمت، ناقص سروس۔',
      sd: 'خراب شيون، وارنٽي کان انڪار، وڌيڪ قيمت.',
      ps: 'خراب توکي، د تضمین نه منل، ناسم خدمتونه.',
      pa: 'خراب شیواں، وارنٹی توں انکار، ودھ قیمت۔',
    },
  },
  {
    id: 'banking_finance',
    iconName: 'Landmark',
    title: {
      en: 'Banking and Financial Services',
      ur: 'بینکنگ اور مالیاتی خدمات',
      sd: 'بئنڪنگ ۽ مالي خدمتون',
      ps: 'بانکي او مالي خدمتونه',
      pa: 'بینکنگ تے مالیاتی خدمتاں',
    },
    shortDesc: {
      en: 'Unauthorized deductions, failed transfers, bank fraud, account issues.',
      ur: 'غیر مجاز کٹوتی، ناکام ٹرانسفر، بینک فراڈ، اکاؤنٹ مسائل۔',
      sd: 'ناجائز ڪٽوتي، بئنڪ فراڊ ۽ ٽرانزيڪشن مسئلا.',
      ps: 'غیر مجاز کسر، بانکي درغلي، د پیسو لیږد ستونزې.',
      pa: 'ناجائز کٹوتی، بینک فراڈ، اکاؤنٹ دے مسئلے۔',
    },
  },
  {
    id: 'electricity_power',
    iconName: 'AlertTriangle',
    title: {
      en: 'Electricity and Power',
      ur: 'بجلی اور توانائی',
      sd: 'بجلي ۽ پاور',
      ps: 'برېښنا او انرژي',
      pa: 'بجلی تے توانائی',
    },
    shortDesc: {
      en: 'Wrong electricity bills, meter faults, outages, connection delays.',
      ur: 'غلط بجلی بل، میٹر خرابی، لوڈ شیڈنگ، کنکشن میں تاخیر۔',
      sd: 'غلط بجلي بل، ميٽر خرابي، لوڊشيڊنگ.',
      ps: 'ناسم د برېښنا بیل، د میټر ستونزه، پرچاوي.',
      pa: 'غلط بجلی بل، میٹر خرابی، لوڈشیڈنگ، کنکشن دیر۔',
    },
  },
  {
    id: 'gas_petroleum',
    iconName: 'AlertTriangle',
    title: {
      en: 'Gas and Petroleum',
      ur: 'گیس اور پیٹرولیم',
      sd: 'گئس ۽ پيٽروليم',
      ps: 'ګاز او پټرولیم',
      pa: 'گیس تے پیٹرولیم',
    },
    shortDesc: {
      en: 'Low gas pressure, SNGPL/SSGC billing disputes, gas connection issues.',
      ur: 'گیس کا کم پریشر، ایس این جی پی ایل/ایس ایس جی سی بلنگ تنازعات۔',
      sd: 'گئس جو گهٽ پريشر، بلنگ جا مسئلا.',
      ps: 'د ګاز کم فشار، د بیل ستونزې.',
      pa: 'گیس دا گھٹ پریشر، بلنگ دے جھگڑے۔',
    },
  },
  {
    id: 'telecom_internet',
    iconName: 'Laptop',
    title: {
      en: 'Telecommunications and Internet Services',
      ur: 'ٹیلی کام اور انٹرنیٹ خدمات',
      sd: 'ٽيليڪام ۽ انٽرنيٽ',
      ps: 'مخابرات او انټرنیټ',
      pa: 'ٹیلی کام تے انٹرنیٹ',
    },
    shortDesc: {
      en: 'SIM registration, mobile network faults, ISP billing, spam calls.',
      ur: 'سم مسائل، موبائل نیٹ ورک، انٹرنیٹ سروس، سپیم کالز۔',
      sd: 'سم مسئلا، نيٽورڪ ۽ انٽرنيٽ شڪايتون.',
      ps: 'د سیم کارت، موبایل شبکې او انټرنیټ ستونزې.',
      pa: 'سم مسائل، نیٹ ورک، انٹرنیٹ تے سپیم کالز۔',
    },
  },
  {
    id: 'property_land',
    iconName: 'Home',
    title: {
      en: 'Property and Land',
      ur: 'جائیداد اور اراضی',
      sd: 'ملڪيت ۽ زمين',
      ps: 'ملکیت او ځمکه',
      pa: 'جائیداد تے زمین',
    },
    shortDesc: {
      en: 'Land records, mutation, illegal occupation, housing/tenancy disputes.',
      ur: 'اراضی ریکارڈ، انتقال، قبضہ، ہاؤسنگ اور کرایہ داری مسائل۔',
      sd: 'زميني رڪارڊ، قبضو ۽ مسواڙداري مسئلا.',
      ps: 'د ځمکې اسناد، غصب، د کور او کرایې شخړې.',
      pa: 'زمینی ریکارڈ، قبضہ، ہاؤسنگ تے کرایہ داری۔',
    },
  },
  {
    id: 'family_womens_rights',
    iconName: 'Users',
    title: {
      en: "Family and Women's Rights",
      ur: 'خاندانی اور خواتین کے حقوق',
      sd: 'خانداني ۽ عورتن جا حق',
      ps: 'د کورنۍ او ښځو حقونه',
      pa: 'خاندانی تے عورتاں دے حق',
    },
    shortDesc: {
      en: 'Domestic abuse, women property rights, family protection support.',
      ur: 'گھریلو تشدد، خواتین کے جائیداد کے حقوق، تحفظِ نسواں۔',
      sd: 'گهريلو تشدد ۽ عورتن جا ملڪيتي حق.',
      ps: 'کورنی تاوتریخوالی او د ښځو د ملکیت حقونه.',
      pa: 'گھریلو تشدد، عورتاں دے جائیداد دے حق۔',
    },
  },
  {
    id: 'child_protection',
    iconName: 'HeartHandshake',
    title: {
      en: 'Child Protection',
      ur: 'بچوں کا تحفظ',
      sd: 'ٻارن جو تحفظ',
      ps: 'د ماشومانو ساتنه',
      pa: 'بالاں دا تحفظ',
    },
    shortDesc: {
      en: 'Missing children, child abuse, child labour, child exploitation.',
      ur: 'گمشدہ بچے، بچوں سے بدسلوکی، مشقت یا استحصال۔',
      sd: 'گم ٿيل ٻار، بدسلوڪي يا ٻارن جي مزدوري.',
      ps: 'ورک شوي ماشومان، ناوړه چلند، د ماشومانو کار.',
      pa: 'گمشدہ بال، بدسلوکی، بال مزدوری۔',
    },
  },
  {
    id: 'education_universities',
    iconName: 'FileText',
    title: {
      en: 'Education and Universities',
      ur: 'تعلیم اور جامعات',
      sd: 'تعليم ۽ يونيورسٽيون',
      ps: 'زده کړه او پوهنتونونه',
      pa: 'پڑھائی تے یونیورسٹیاں',
    },
    shortDesc: {
      en: 'Degree attestation, university misconduct, exam boards, school issues.',
      ur: 'ڈگری کی تصدیق، یونیورسٹی انتظامی شکایات، امتحانی بورڈز، اسکول مسائل۔',
      sd: 'ڊگري تصديق، يونيورسٽي يا اسڪول شڪايتون.',
      ps: 'د اسنادو تایید، د پوهنتون اداري ستونزې، ازموینې.',
      pa: 'ڈگری تصدیق، یونیورسٹی یا سکول دیاں شکایتاں۔',
    },
  },
  {
    id: 'healthcare_hospitals',
    iconName: 'ShieldCheck',
    title: {
      en: 'Healthcare and Hospitals',
      ur: 'صحت اور ہسپتال',
      sd: 'صحت ۽ اسپتالون',
      ps: 'روغتیا او روغتونونه',
      pa: 'صحت تے ہسپتال',
    },
    shortDesc: {
      en: 'Hospital negligence, unlicensed clinics, unsafe medicines.',
      ur: 'ہسپتال غفلت، غیر رجسٹرڈ کلینک، ناقص ادویات۔',
      sd: 'اسپتال غفلت، جعلي ڪلينڪ، غير معياري دوائون.',
      ps: 'د روغتون غفلت، غیر راجسټر شوي کلینیکونه، درمل.',
      pa: 'ہسپتال غفلت، جعلی کلینک، ماڑیاں دوائیاں۔',
    },
  },
  {
    id: 'tax_revenue',
    iconName: 'Landmark',
    title: {
      en: 'Tax and Revenue',
      ur: 'ٹیکس اور ریونیو',
      sd: 'ٽيڪس ۽ روينيو',
      ps: 'مالیه او عواید',
      pa: 'ٹیکس تے ریونیو',
    },
    shortDesc: {
      en: 'FBR tax grievances, provincial sales tax, tax refund delays.',
      ur: 'ایف بی آر شکایات، صوبائی سیلز ٹیکس، ریفنڈ میں تاخیر۔',
      sd: 'ايف بي آر، صوبائي سيلز ٽيڪس ۽ ريفنڊ مسئلا.',
      ps: 'د FBR شکایتونه، ولایتي مالیه، د بیرته ورکولو ځنډ.',
      pa: 'ایف بی آر، صوبائی سیلز ٹیکس تے ریفنڈ دیر۔',
    },
  },
  {
    id: 'immigration_passport_id',
    iconName: 'FileText',
    title: {
      en: 'Immigration, Passport, and Identity Services',
      ur: 'امیگریشن، پاسپورٹ اور شناختی خدمات',
      sd: 'امگريشن، پاسپورٽ ۽ سڃاڻپ',
      ps: 'مهاجرت، پاسپورټ او پېژندپاڼه',
      pa: 'امیگریشن، پاسپورٹ تے شناختی خدمتاں',
    },
    shortDesc: {
      en: 'NADRA CNIC/B-Form delays, passport delays, immigration services.',
      ur: 'نادرا شناختی کارڈ/ب فارم، پاسپورٹ تاخیر، امیگریشن مسائل۔',
      sd: 'نادرا سڃاڻپ ڪارڊ ۽ پاسپورٽ دير جا مسئلا.',
      ps: 'د نادرا پېژندپاڼې او پاسپورټ ځنډ ستونزې.',
      pa: 'نادرا شناختی کارڈ، پاسپورٹ دیر تے امیگریشن۔',
    },
  },
  {
    id: 'environment',
    iconName: 'Globe',
    title: {
      en: 'Environmental Complaints',
      ur: 'ماحولیاتی شکایات',
      sd: 'ماحولياتي شڪايتون',
      ps: 'چاپېریالي شکایتونه',
      pa: 'ماحولیاتی شکایتاں',
    },
    shortDesc: {
      en: 'Industrial smoke, illegal dumping, hazardous waste, noise pollution.',
      ur: 'صنعتی دھواں، غیر قانونی کچرا، فضائی یا صوتی آلودگی۔',
      sd: 'آلودگي، ڪارخانن جو دونهون ۽ غير قانوني ڪچرو.',
      ps: 'صنعتي لوګی، غیر قانوني کثافات، غږیزه ککړتیا.',
      pa: 'صنعتی دھواں، گندا کچرا، ہوا تے شور دی آلودگی۔',
    },
  },
  {
    id: 'transport_traffic',
    iconName: 'AlertTriangle',
    title: {
      en: 'Transport and Traffic',
      ur: 'ٹرانسپورٹ اور ٹریفک',
      sd: 'ٽرانسپورٽ ۽ ٽريفڪ',
      ps: 'ترانسپورت او ترافیک',
      pa: 'ٹرانسپورٹ تے ٹریفک',
    },
    shortDesc: {
      en: 'Traffic police conduct, public transport overcharging, licensing.',
      ur: 'ٹریفک پولیس رویہ، پبلک ٹرانسپورٹ کرایہ، لائسنس مسائل۔',
      sd: 'ٽريفڪ پوليس، پبلڪ ٽرانسپورٽ ۽ لائسنس مسئلا.',
      ps: 'ترافیک پولیس، عامه ترانسپورت او جواز مسایل.',
      pa: 'ٹریفک پولیس، پبلک ٹرانسپورٹ تے لائسنس دے مسئلے۔',
    },
  },
  {
    id: 'water_sanitation_municipal',
    iconName: 'Home',
    title: {
      en: 'Water, Sanitation, and Municipal Services',
      ur: 'پانی، صفائی اور بلدیاتی خدمات',
      sd: 'پاڻي، صفائي ۽ بلدياتي خدمتون',
      ps: 'اوبه، پاکوالي او ښاروالي خدمتونه',
      pa: 'پانی، صفائی تے بلدیاتی خدمتاں',
    },
    shortDesc: {
      en: 'Water supply disruption, sewerage overflow, waste collection.',
      ur: 'پانی کی فراہمی، سیوریج، صفائی اور مقامی بلدیاتی مسائل۔',
      sd: 'پاڻي جي کوٽ، سيوريج ۽ صفائي جا مسئلا.',
      ps: 'د اوبو ستونزې، فاضلاب او ښاري پاکوالی.',
      pa: 'پانی دی کمی، سیوریج تے بلدیاتی صفائی دے مسئلے۔',
    },
  },
  {
    id: 'other_government',
    iconName: 'Landmark',
    title: {
      en: 'Other Government Services',
      ur: 'دیگر سرکاری خدمات',
      sd: 'ٻيون سرڪاري خدمتون',
      ps: 'نور دولتي خدمتونه',
      pa: 'ہور سرکاری خدمتاں',
    },
    shortDesc: {
      en: 'General public service grievances not listed above.',
      ur: 'دیگر عوامی سرکاری محکموں سے متعلق شکایات۔',
      sd: 'ٻيا عام سرڪاري کاتن جا مسئلا.',
      ps: 'نور عامه دولتي شکایتونه.',
      pa: 'ہور عام سرکاری محکمیاں دیاں شکایتاں۔',
    },
  },
];

export const RESPONDENT_OPTIONS: {
  id: RespondentType;
  label: Record<SupportedLocale, string>;
}[] = [
  {
    id: 'private_individual',
    label: {
      en: 'A private individual',
      ur: 'کوئی نجی فرد',
      sd: 'ڪو ذاتي فرد',
      ps: 'یو شخصي کس',
      pa: 'کوئی نجی بندہ',
    },
  },
  {
    id: 'private_company',
    label: {
      en: 'A private company / business',
      ur: 'کوئی نجی کمپنی یا کاروبار',
      sd: 'ڪا نجي ڪمپني يا ڪاروبار',
      ps: 'یوه خصوصي کمپنۍ یا سوداګري',
      pa: 'کوئی نجی کمپنی یا کاروبار',
    },
  },
  {
    id: 'govt_employee',
    label: {
      en: 'A government employee',
      ur: 'کوئی سرکاری ملازم',
      sd: 'ڪو سرڪاري ملازم',
      ps: 'یو دولتي کارکوونکی',
      pa: 'کوئی سرکاری ملازم',
    },
  },
  {
    id: 'govt_department',
    label: {
      en: 'A government department',
      ur: 'کوئی سرکاری محکمہ',
      sd: 'ڪو سرڪاري کاتو',
      ps: 'یوه دولتي اداره',
      pa: 'کوئی سرکاری محکمہ',
    },
  },
  {
    id: 'police_officer',
    label: {
      en: 'A police officer / station',
      ur: 'پولیس افسر یا تھانہ',
      sd: 'پوليس آفيسر يا ٿاڻو',
      ps: 'د پولیس افسر یا تاڼه',
      pa: 'پولیس افسر یا تھانہ',
    },
  },
  {
    id: 'bank_financial',
    label: {
      en: 'A bank or financial institution',
      ur: 'کوئی بینک یا مالیاتی ادارہ',
      sd: 'ڪا بئنڪ يا مالي ادارو',
      ps: 'یو بانک یا مالي بنسټ',
      pa: 'کوئی بینک یا مالیاتی ادارہ',
    },
  },
  {
    id: 'utility_company',
    label: {
      en: 'A utility / telecom company',
      ur: 'بجلی، گیس یا ٹیلی کام کمپنی',
      sd: 'بجلي، گئس يا ٽيليڪام ڪمپني',
      ps: 'د برېښنا، ګاز یا مخابراتو شرکت',
      pa: 'بجلی، گیس یا ٹیلی کام کمپنی',
    },
  },
  {
    id: 'online_platform',
    label: {
      en: 'An online account / digital platform',
      ur: 'آن لائن اکاؤنٹ یا ڈیجیٹل پلیٹ فارم',
      sd: 'آن لائين اڪائونٽ يا پليٽ فارم',
      ps: 'آنلاین حساب یا ډیجیټل پلټفارم',
      pa: 'آن لائن اکاؤنٹ یا ڈیجیٹل پلیٹ فارم',
    },
  },
  {
    id: 'employer',
    label: {
      en: 'An employer',
      ur: 'آجر / مالک',
      sd: 'مالڪ / ايمپلائر',
      ps: 'کارګمارونکی',
      pa: 'مالک / آجر',
    },
  },
  {
    id: 'landlord',
    label: {
      en: 'A landlord / property party',
      ur: 'مکان مالک یا جائیداد فریق',
      sd: 'مڪان مالڪ يا زمين وارو',
      ps: 'د کور مالک یا ملکیت اړخ',
      pa: 'مکان مالک یا جائیداد فریق',
    },
  },
  {
    id: 'educational_institution',
    label: {
      en: 'An educational institution / university',
      ur: 'تعلیمی ادارہ یا یونیورسٹی',
      sd: 'تعليمي ادارو يا يونيورسٽي',
      ps: 'تعلیمي اداره یا پوهنتون',
      pa: 'تعلیمی ادارہ یا یونیورسٹی',
    },
  },
  {
    id: 'other_org',
    label: {
      en: 'Another organization',
      ur: 'کوئی دوسرا ادارہ',
      sd: 'ڪو ٻيو ادارو',
      ps: 'بله اداره',
      pa: 'کوئی ہور ادارہ',
    },
  },
];

export const AUTHORITY_SAMPLE_PROMPTS: {
  label: string;
  categoryHint: ComplaintCategoryId;
  respondentHint?: RespondentType;
}[] = [
  {
    label: 'Someone is blackmailing me on WhatsApp.',
    categoryHint: 'cybercrime',
    respondentHint: 'online_platform',
  },
  {
    label: 'Police are refusing to register my complaint.',
    categoryHint: 'police_law_enforcement',
    respondentHint: 'police_officer',
  },
  {
    label: 'My bank deducted money without my permission.',
    categoryHint: 'banking_finance',
    respondentHint: 'bank_financial',
  },
  {
    label: 'My electricity bill is incorrect.',
    categoryHint: 'electricity_power',
    respondentHint: 'utility_company',
  },
  {
    label: 'My employer has not paid my salary.',
    categoryHint: 'employment_labour',
    respondentHint: 'employer',
  },
  {
    label: 'A government employee is demanding a bribe.',
    categoryHint: 'corruption_misconduct',
    respondentHint: 'govt_employee',
  },
  {
    label: 'A hospital has treated me unfairly.',
    categoryHint: 'healthcare_hospitals',
    respondentHint: 'private_company',
  },
  {
    label: 'Someone is threatening me online (Roman Urdu: Koi mujhe online blackmail kar raha hai).',
    categoryHint: 'cybercrime',
    respondentHint: 'online_platform',
  },
];

export function getComplaintCategoryById(id: ComplaintCategoryId): ComplaintCategoryMeta {
  return COMPLAINT_CATEGORIES.find((c) => c.id === id) || COMPLAINT_CATEGORIES[0];
}
