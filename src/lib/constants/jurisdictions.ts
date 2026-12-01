import type { Jurisdiction, JurisdictionId } from '../../types/legal';

export const JURISDICTIONS: Jurisdiction[] = [
  {
    id: 'federal',
    name: {
      en: 'Federal / National',
      ur: 'وفاقی / قومی',
      sd: 'وفاقي / قومي',
      ps: 'فدرالي / ملي',
      pa: 'وفاقی / قومی',
    },
    scopeNote: {
      en: 'Applies to federal statutes, constitutional rights, and national bodies across Pakistan.',
      ur: 'وفاقی قوانین، آئینی حقوق اور پاکستان بھر کے قومی اداروں پر لاگو ہوتا ہے۔',
      sd: 'وفاقي قانونن، آئيني حقن ۽ پاڪستان جي قومي ادارن تي لاڳو ٿئي ٿو.',
      ps: 'په فدرالي قوانینو، اساسي حقونو او د پاکستان په ملي ادارو پلي کېږي.',
      pa: 'وفاقی قانوناں، آئینی حقاں تے پاکستان بھر دے قومی اداریاں تے لاگو ہوندا اے۔',
    },
    sampleCities: ['Islamabad', 'Karachi', 'Lahore', 'Peshawar', 'Quetta'],
  },
  {
    id: 'punjab',
    name: {
      en: 'Punjab',
      ur: 'پنجاب',
      sd: 'پنجاب',
      ps: 'پنجاب',
      pa: 'پنجاب',
    },
    scopeNote: {
      en: 'Includes Punjab provincial statutes, tenancy, consumer courts, and provincial authorities.',
      ur: 'پنجاب کے صوبائی قوانین، کرایہ داری، صارف عدالتیں اور صوبائی ادارے شامل ہیں۔',
      sd: 'پنجاب جا صوبائي قانون، مسواڙ داري، صارف عدالتون ۽ صوبائي ادارا شامل آهن.',
      ps: 'د پنجاب ولایتي قوانین، د کرایې اصول، د مصرف کوونکو محکمې او ولایتي ادارې پکې شاملې دي.',
      pa: 'پنجاب دے صوبائی قانون، کرایہ داری، صارف عدالتاں تے صوبائی ادارے شامل نیں۔',
    },
    sampleCities: ['Lahore', 'Rawalpindi', 'Faisalabad', 'Multan', 'Gujranwala', 'Bahawalpur'],
  },
  {
    id: 'sindh',
    name: {
      en: 'Sindh',
      ur: 'سندھ',
      sd: 'سنڌ',
      ps: 'سندھ',
      pa: 'سندھ',
    },
    scopeNote: {
      en: 'Includes Sindh provincial enactments, labour rules, tenancy, and provincial ombudsman channels.',
      ur: 'سندھ کے صوبائی قوانین، لیبر قواعد، کرایہ داری اور صوبائی محتسب کے ذرائع شامل ہیں۔',
      sd: 'سنڌ جا صوبائي قانون، مزدور قاعدا، مسواڙ داري ۽ صوبائي محتسب جا ذريعا شامل آهن.',
      ps: 'د سندھ ولایتي قوانین، د کار اصول، کرایه داري او ولایتي محتسب چینلونه پکې شامل دي.',
      pa: 'سندھ دے صوبائی قانون، مزدور قاعدے، کرایہ داری تے صوبائی محتسب دے ذرائع شامل نیں۔',
    },
    sampleCities: ['Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Mirpurkhas'],
  },
  {
    id: 'kp',
    name: {
      en: 'Khyber Pakhtunkhwa',
      ur: 'خیبر پختونخوا',
      sd: 'خيبر پختونخوا',
      ps: 'خیبر پښتونخوا',
      pa: 'خیبر پختونخوا',
    },
    scopeNote: {
      en: 'Includes Khyber Pakhtunkhwa provincial laws, consumer protection, and dispute bodies.',
      ur: 'خیبر پختونخوا کے صوبائی قوانین، صارف تحفظ اور تنازعات کے ادارے شامل ہیں۔',
      sd: 'خيبر پختونخوا جا صوبائي قانون، صارف تحفظ ۽ تڪرارن جا ادارا شامل آهن.',
      ps: 'د خیبر پښتونخوا ولایتي قوانین، د مصرف کوونکو ساتنه او د شخړو ادارې پکې شاملې دي.',
      pa: 'خیبر پختونخوا دے صوبائی قانون، صارف تحفظ تے تنازعات دے ادارے شامل نیں۔',
    },
    sampleCities: ['Peshawar', 'Mardan', 'Abbottabad', 'Swat', 'Kohat', 'Dera Ismail Khan'],
  },
  {
    id: 'balochistan',
    name: {
      en: 'Balochistan',
      ur: 'بلوچستان',
      sd: 'بلوچستان',
      ps: 'بلوچستان',
      pa: 'بلوچستان',
    },
    scopeNote: {
      en: 'Includes Balochistan provincial legislation, local administration, and complaint channels.',
      ur: 'بلوچستان کی صوبائی قانون سازی، مقامی انتظامیہ اور شکایات کے ذرائع شامل ہیں۔',
      sd: 'بلوچستان جي صوبائي قانون سازي، مقامي انتظاميا ۽ شڪايتن جا ذريعا شامل آهن.',
      ps: 'د بلوچستان ولایتي قانون جوړونه، سیمه ییزه اداره او د شکایتونو چینلونه پکې شامل دي.',
      pa: 'بلوچستان دی صوبائی قانون سازی، مقامی انتظامیہ تے شکایتاں دے ذرائع شامل نیں۔',
    },
    sampleCities: ['Quetta', 'Gwadar', 'Turbat', 'Khuzdar', 'Sibi'],
  },
  {
    id: 'ict',
    name: {
      en: 'Islamabad Capital Territory',
      ur: 'اسلام آباد کیپیٹل ٹیریٹری',
      sd: 'اسلام آباد ڪيپيٽل ٽيريٽري',
      ps: 'د اسلام آباد پلازمېنې سیمه',
      pa: 'اسلام آباد کیپیٹل ٹیریٹری',
    },
    scopeNote: {
      en: 'Includes ICT-specific ordinances and federal capital administrative procedures.',
      ur: 'اسلام آباد کے مخصوص قوانین اور وفاقی دارالحکومت کے انتظامی طریقہ کار شامل ہیں۔',
      sd: 'اسلام آباد جا خاص قانون ۽ وفاقي راڄڌاني جا انتظامي طريقا شامل آهن.',
      ps: 'د اسلام آباد ځانګړي قوانین او د فدرالي پلازمېنې اداري کړنلارې پکې شاملې دي.',
      pa: 'اسلام آباد دے خاص قانون تے وفاقی راجگڑھ دے انتظامی طریقے شامل نیں۔',
    },
    sampleCities: ['Islamabad'],
  },
  {
    id: 'gb',
    name: {
      en: 'Gilgit-Baltistan',
      ur: 'گلگت بلتستان',
      sd: 'گلگت بلتستان',
      ps: 'ګلګت بلتستان',
      pa: 'گلگت بلتستان',
    },
    scopeNote: {
      en: 'Includes Gilgit-Baltistan regional laws and local administrative authorities.',
      ur: 'گلگت بلتستان کے علاقائی قوانین اور مقامی انتظامی ادارے شامل ہیں۔',
      sd: 'گلگت بلتستان جا علائقائي قانون ۽ مقامي انتظامي ادارا شامل آهن.',
      ps: 'د ګلګت بلتستان سیمه ییز قوانین او ځايي اداري بنسټونه پکې شامل دي.',
      pa: 'گلگت بلتستان دے علاقائی قانون تے مقامی انتظامی ادارے شامل نیں۔',
    },
    sampleCities: ['Gilgit', 'Skardu', 'Hunza', 'Chilas'],
  },
  {
    id: 'ajk',
    name: {
      en: 'Azad Jammu & Kashmir',
      ur: 'آزاد جموں و کشمیر',
      sd: 'آزاد جمون ۽ ڪشمير',
      ps: 'آزاد جمو او کشمیر',
      pa: 'آزاد جموں و کشمیر',
    },
    scopeNote: {
      en: 'Includes Azad Jammu & Kashmir laws and distinct regional judicial and complaint institutions.',
      ur: 'آزاد جموں و کشمیر کے قوانین اور علاحدہ علاقائی عدالتی و شکایتی ادارے شامل ہیں۔',
      sd: 'آزاد جمون ۽ ڪشمير جا قانون ۽ الڳ علائقائي عدالتي ۽ شڪايتي ادارا شامل آهن.',
      ps: 'د آزاد جمو او کشمیر قوانین او بېل سیمه ییز قضايي او د شکایتونو ادارې پکې شاملې دي.',
      pa: 'آزاد جموں و کشمیر دے قانون تے وکھرے علاقائی عدالتی تے شکایتی ادارے شامل نیں۔',
    },
    sampleCities: ['Muzaffarabad', 'Mirpur', 'Rawalakot', 'Kotli'],
  },
];

export function getJurisdictionById(id: JurisdictionId): Jurisdiction {
  return JURISDICTIONS.find((j) => j.id === id) || JURISDICTIONS[0];
}
