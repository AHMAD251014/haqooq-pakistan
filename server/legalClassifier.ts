import type {
  JurisdictionId,
  LegalClassificationResult,
  LegalDomainId,
} from '../src/types/legal';

const GAS_RE =
  /\b(gas\s*meter|sui\s*gas|ssgc|sngpl|ogra|gas\s*connection|gas\s*bill\w*|gas\s*pressure|gas\s*theft|gas\s*tamper\w*|gas\s*leak|gas\s*pipeline|gas\s*supply|meter\s*rent|meter\s*tamper\w*|lpg|cng|natural\s*gas)\b|گیس\s*میٹر|سوئی\s*گیس|اوگرا|گیس\s*کنکشن|گیس\s*بل|گیس\s*پریشر|ميٽر|گئس|ګاز/i;

const ELECTRICITY_RE =
  /\b(electricity|electric\s*meter|nepra|k-?electric|lesco|iesco|fesco|mepco|gepco|pesco|hesco|sepco|qesco|tesco|disco|wapda|load\s*shedding|overbilling|bijli|electricity\s*theft|transformer|power\s*outage|electricity\s*bill\w*)\b|بجلی|بجلی\s*کا\s*میٹر|نیپرا|لیسکو|آئیسکو|کے\s*الیکٹرک|واپڈا|بجلي|برېښنا/i;

const WATER_RE =
  /\b(water\s*meter|water\s*connection|water\s*bill\w*|sewerage|wasa|kwsb|water\s*supply|pani\s*ka\s*bill)\b|واسا|پانی\s*کا\s*بل|سیوریج|اوبو|پاڻي/i;

const METER_EQUIPMENT_RE =
  /\b(meter|connection|pipeline|disconnection|reconnection|meter\s*rent|tampering|defective\s*meter)\b|میٹر|کنکشن|منقطع|خراب\s*میٹر|ميٽر/i;

const FAMILY_RE =
  /\b(nikah|nikahnama|talaq|khula|divorce|haq\s*mehr|mehr|dower|maintenance|kharcha|iddat|child\s*custody|guardianship|hizanat|alimony|domestic\s*violence|family\s*court|second\s*marriage)\b|نکاح|طلاق|خلع|حق\s*مہر|نان\s*نفقہ|عدت|حضانت|گھریلو\s*تشدد/i;

const SUCCESSION_RE =
  /\b(father\s*died|mother\s*died|husband\s*died|passed\s*away|deceased|wirasat|inheritance|succession\s*certificate|succession\s*act|letter\s*of\s*administration|legal\s*heirs|brothers\s*refusing|faraid|inteqal\s*wirasat|498-?a)\b|فوت|انتقال\s*کر\s*گئے|وراثت|میراث|جانشینی|شرعی\s*حصہ|دفعہ\s*498-?A/i;

const LANDLORD_TENANT_RE =
  /\b(landlord|tenant|kiraya|kirayedar|makan\s*malik|evict\w*|rent\s*controller|lease\s*agreement|blocking\s*access|refusing\s*access|rented\s*premises)\b|کرایہ|کرایہ\s*دار|مکان\s*مالک|بے\s*دخلی|مسواڙ/i;

const PROPERTY_SALE_RE =
  /\b(property\s*sold|bought\s*a\s*house|purchasing\s*property|registry|inteqal|mutation|fard|patwari|qabza|encroachment|housing\s*society|transfer\s*of\s*property)\b|خرید\s*و\s*فروخت|مکان\s*فروخت|انتقال|فرد|پٹواری|قبضہ|رجسٹری(?!شن)/i;

const DAMAGE_THIRD_PARTY_RE =
  /\b(damaged\s*by|truck\s*damaged|vehicle\s*damaged|damaged\s*(?:my|the)\s*(?:gas\s*)?meter|broke|vandaliz\w*|smash\w*|third\s*party\s*damaged|neighbour\s*damaged|compensation\s*for\s*damage)\b|نقصان\s*پہنچایا|توڑ\s*دیا|تخریب/i;

const CYBER_RE =
  /\b(peca|nccia|1991|1799|cybercrime|cyber\s*crime|blackmail|extortion|hacked|hacking|fake\s*account|fake\s*profile|impersonation|whatsapp\s*hack|morphed|leaked\s*photo|online\s*harassment|phishing|cyber\s*stalking)\b|سائبر|بلیک\s*میل|جعلی\s*اکاؤنٹ|ہیک|آن\s*لائن\s*ہراسانی|بليڪ\s*ميل/i;

const TELECOM_RE =
  /\b(pta|sim\s*block\w*|unregistered\s*sim|dirbs|ptcl|nayatel|stormfiber|broadband|mobile\s*network|spam\s*call|spam\s*sms|imei)\b|پی\s*ٹی\s*اے|سم\s*بند|انٹرنیٹ|ٹیلی\s*کام/i;

const BANKING_RE =
  /\b(bank\b|banking|atm|debit\s*card|credit\s*card|sbp|state\s*bank|sunwai|banking\s*mohtasib|unauthorized\s*deduction|deducted\s*money|failed\s*transfer|ibft|raast|easypaisa|jazzcash|sadapay|nayapay|loan\s*app)\b|بینک|اے\s*ٹی\s*ایم|کٹوتی|اسٹیٹ\s*بینک|مالیاتی\s*فراڈ|بئنڪ/i;

const LABOUR_RE =
  /\b(salary|unpaid\s*salary|wages|tankhwah|pagar|employer|fired|unfair\s*termination|without\s*notice\s*or\s*gratuity|overtime|minimum\s*wage|eobi|gratuity|labour|labor|maternity\s*leave|working\s*hours)\b|تنخواہ|ملازمت|مزدور|برطرفی|اجرت|معاش|پگهار/i;

const HARASSMENT_RE =
  /\b(workplace\s*harassment|harassment\s*of\s*women|ombudsperson.*harassment|sexual\s*harassment|fospah|0800-?00105|boss\s*harass\w*|office\s*harass\w*)\b|کام\s*کی\s*جگہ\s*ہراسانی|دفتر\s*میں\s*ہراسانی|ہراسانی\s*روکن|فوسپا/i;

const CHILD_RE =
  /\b(missing\s*child|child\s*missing|child\s*is\s*missing|bacha\s*gum|bachi\s*gum|child\s*abuse|child\s*labour|child\s*marriage|zainab\s*alert|zarra|juvenile\s*justice|underage\s*arrest|underage\s*marriage)\b|گمشدہ\s*بچہ|بچوں\s*سے\s*مشقت|چائلڈ\s*لیبر|کم\s*عمری\s*کی\s*شادی|زینب\s*الرٹ/i;

const POLICE_CRIMINAL_RE =
  /\b(fir|22-?a|22-?b|154\s*crpc|155\s*crpc|103\s*crpc|house\s*search|thana|thanedar|police|arrest|detention|bail|warrant|habeas\s*corpus|491\s*crpc|489-?f|cheque\s*bounce|dishonour\w*|406|420|506|robbery|theft|fraud|forgery|murder|assault|kidnap\w*|qanun-?e-?shahadat|qanoon-?e-?shahadat|164\s*qso|article\s*164)\b|ایف\s*آئی\s*آر|تھانہ|پولیس|گرفتاری|حراست|وارنٹ|ضمانت|چیک\s*باؤنس|چوری|ڈکیتی|ثبوت/i;

const CONSUMER_RE =
  /\b(consumer\s*courts?|defective\s*product|defective\s*service|defective\s*appliance|warranty|shopkeeper|fake\s*product|15-?day.*notice|overcharg\w*|fee\s*refund\s*dispute)\b|صارف\s*عدالت|ناقص\s*چیز|وارنٹی|ریفنڈ|دکاندار/i;

const CONTRACT_CIVIL_RE =
  /\b(breach\s*of\s*contract|contract\s*act\s*1872|sale\s*agreement|service\s*contract|partnership\s*agreement|bayana|agreement\s*breach|written\s*agreement|oral\s*commercial\s*agreement|liquidated\s*damages)\b|معاہدہ|خلاف\s*ورزی/i;

const CONSTITUTION_ADMIN_RE =
  /\b(constitution|article\s*(?:9|10|10a|14|19|19a|25|25a|199)|fundamental\s*rights|writ\s*petition|rti|right\s*to\s*information|phone\s*search|mobile\s*check|naka|checkpost)\b|آئین|بنیادی\s*حقوق|حق\s*معلومات|موبائل\s*تلاشی|آرٹیکل\s*(?:9|10|14|19|25|199)/i;

const HUMAN_RIGHTS_RE =
  /\b(nchr|national\s*commission\s*for\s*human\s*rights|custodial\s*torture|torture\s*and\s*custodial|enforced\s*disappearance|bonded\s*labour|trafficking|minority\s*rights|human\s*rights\s*commission)\b|حراستی\s*تشدد|جبری\s*مشقت|انسانی\s*حقوق\s*کمیشن/i;

const CIVIL_SUIT_RE =
  /\b(stay\s*order|injunction|civil\s*suit|recovery\s*suit|damages|limitation\s*act|specific\s*relief|defamation\s*suit|civil\s*procedure|cpc)\b|اسٹے\s*آرڈر|دیوانی\s*دعویٰ|ہرجانہ/i;

const ADMIN_SERVICE_RE =
  /\b(civil\s*servants?|service\s*tribunal|departmental\s*inquiry|pension\s*delay|ppra|public\s*procurement|wafaqi\s*mohtasib|ombudsman|maladministration|bribe|rishwat|nab|anti-?corruption|service\s*rules)\b|سرکاری\s*ملازم|پینشن|محتسب|بدانتظامی|رشوت/i;

const HEALTHCARE_RE =
  /\b(hospital|medical\s*negligence|doctor|clinic|quack\w*|phc|shcc|drap|counterfeit\s*medicine|expired\s*drug|spurious.*drugs?|patient\s*rights|medicine\s*price)\b|ہسپتال|ڈاکٹر|طبی\s*غفلت|عطائی|جعلی\s*دوائی/i;

const EDUCATION_RE =
  /\b(university|hec|degree\s*attestation|degree\s*verification|school\s*fee|college|exam\s*board|examination\s*board|bise|student\s*rights|student\s*grievance|fee\s*refund)\b|یونیورسٹی|ڈگری|تصدیق|اسکول\s*فیس|امتحانی\s*بورڈ/i;

const TAX_RE =
  /\b(fbr|income\s*tax|sales\s*tax|withholding\s*tax|tax\s*refund|tax\s*appeal|tax\s*ombudsman|fto|customs|iris|ntn|pra|srb|kpra)\b|ایف\s*بی\s*آر|انکم\s*ٹیکس|سیلز\s*ٹیکس|کسٹمز|ایکسائز|ٹیکس\s*محتسب/i;

const CORPORATE_RE =
  /\b(secp|companies\s*act|shareholder\w*|director\s*dispute|incorporation|insolvency|bankruptcy|competition\s*commission|cartel|foreign\s*investment)\b|ایس\s*ای\s*سی\s*پی|کمپنیز\s*ایکٹ|کمپنی|شیئر\s*ہولڈر|دیوالیہ/i;

const IDENTITY_IMMIGRATION_RE =
  /\b(nadra|cnic|shanakhti\s*card|b-?form|crc|frc|passport|dgip|visa|citizenship|nationality|immigration|nicop|poc)\b|نادرا|شناختی\s*کارڈ|ب\s*فارم|پاسپورٹ|ویزا|شہریت/i;

const ENV_RE =
  /\b(pollution|noise\s*pollution|industrial\s*waste|epa|environmental\s*protection|environmental\s*impact|water\s*contamination|smoke\s*emission)\b|آلودگی|ماحولیاتی|شور|فضائی\s*آلودگی/i;

const TRAFFIC_RE =
  /\b(traffic\s*police|traffic\s*challan|e-?challan|challan|driving\s*licen[cs]e|motor\s*vehicle\w*|vehicle\s*registration|road\s*accident|motorway)\b|ٹریفک\s*پولیس|ٹریفک|چالان|ڈرائیونگ\s*لائسنس|گاڑی\s*رجسٹریشن/i;

const IP_RE =
  /\b(copyright|trademark|patent|industrial\s*design|trade\s*secrets?|piracy|brand\s*infringement|intellectual\s*property|ipo-?pakistan|ipo\s*act|ip\s*tribunal)\b|کاپی\s*رائٹ|ٹریڈ\s*مارک|پیٹنٹ|آئی\s*پی\s*او/i;

const INSURANCE_RE =
  /\b(insurance|policy\s*claim|claim\s*rejected|takaful|federal\s*insurance\s*ombudsman|life\s*insurance|health\s*insurance)\b|انشورنس|بیمہ|کلیم\s*مسترد/i;

const AGRI_FOOD_RE =
  /\b(food\s*authority|adulterat\w*|expired\s*food|punjab\s*food\s*authority|sindh\s*food\s*authority|pesticide|agricultural\s*land|agricultural\s*tenancy|livestock|crop\s*share)\b|فوڈ\s*اتھارٹی|ملاوٹ|زرعی\s*زمین|کیڑے\s*مار|زائد\s*المیعاد\s*خوراک/i;

const JURISDICTION_HINTS: [JurisdictionId, RegExp][] = [
  ['punjab', /\b(punjab|lahore|rawalpindi|multan|faisalabad|gujranwala|sialkot|bahawalpur|lesco|gepco|fesco|mepco)\b/i],
  ['sindh', /\b(sindh|karachi|hyderabad|sukkur|larkana|mirpurkhas|hesco|sepco|k-?electric|kwsb)\b/i],
  ['kp', /\b(khyber\s*pakhtunkhwa|\bkp\b|\bkpk\b|peshawar|mardan|abbottabad|swat|pesco|tesco)\b/i],
  ['balochistan', /\b(balochistan|quetta|gwadar|turbat|khuzdar|qesco)\b/i],
  ['ict', /\b(islamabad|\bict\b|iesco)\b/i],
  ['gb', /\b(gilgit|baltistan|\bgb\b|skardu|hunza)\b/i],
  ['ajk', /\b(azad\s*kashmir|\bajk\b|muzaffarabad|mirpur)\b/i],
];

function detectJurisdictionFromText(
  text: string,
  explicitJurisdiction?: JurisdictionId | 'all' | null
): JurisdictionId | null {
  for (const [jurId, pat] of JURISDICTION_HINTS) {
    if (pat.test(text)) return jurId;
  }
  if (explicitJurisdiction && explicitJurisdiction !== 'all') {
    return explicitJurisdiction;
  }
  return null;
}

function uniqDomains(items: LegalDomainId[]): LegalDomainId[] {
  return Array.from(new Set(items));
}

export function classifyLegalQuery(
  query: string,
  explicitJurisdiction?: JurisdictionId | 'all' | null
): LegalClassificationResult {
  const q = (query || '').trim();
  const inferredJur = detectJurisdictionFromText(q, explicitJurisdiction);

  // 1. CRITICAL PATH: Energy & Utilities (Natural Gas / Electricity / Water)
  if (GAS_RE.test(q)) {
    const secondary: LegalDomainId[] = ['consumer_protection', 'contract_commercial'];
    const issueTypes = ['utility_service_regulation', 'consumer_utility_contract'];
    const clarifications: string[] = [];
    let topic = 'natural_gas_regulation_and_consumer_rights';
    let crossDomain = false;

    const hasSsgc = /\bssgc\b/i.test(q);
    const hasSngpl = /\bsngpl\b/i.test(q);
    if (!hasSsgc && !hasSngpl) {
      clarifications.push(
        'Which gas utility serves your area: SSGC (Sindh/Balochistan) or SNGPL (Punjab/KP/ICT)?'
      );
    }
    if (inferredJur === null) {
      clarifications.push('Which province or territory is the gas connection situated in?');
    }

    if (SUCCESSION_RE.test(q)) {
      topic = 'gas_connection_succession_and_transfer';
      secondary.push('religious_personal_inheritance', 'property_land');
      issueTypes.push('connection_transfer_after_death', 'succession_of_consumer_account');
      crossDomain = true;
    } else if (LANDLORD_TENANT_RE.test(q)) {
      topic = 'gas_meter_tenancy_and_access_dispute';
      secondary.push('property_land');
      issueTypes.push('equipment_ownership_vs_tenancy', 'landlord_tenant_utility_access');
      crossDomain = true;
    } else if (PROPERTY_SALE_RE.test(q)) {
      topic = 'gas_connection_transfer_on_property_sale';
      secondary.push('property_land');
      issueTypes.push('immovable_property_vs_meter_ownership', 'connection_transfer');
      crossDomain = true;
    } else if (DAMAGE_THIRD_PARTY_RE.test(q)) {
      topic = 'gas_meter_third_party_damage';
      secondary.push('civil_law', 'criminal_law');
      issueTypes.push('utility_equipment_damage', 'civil_liability');
      crossDomain = true;
    } else if (
      /own|owner|ownership|property|milkiyat|kis\s*ka|kiski|remove|replace|rent|maint|inspect|tamper|defective|reading|security\s*deposit|disconnect|transfer|shift/i.test(
        q
      )
    ) {
      topic = 'gas_meter_ownership';
      issueTypes.push('physical_meter_ownership', 'maintenance_and_meter_rent');
    }

    const excluded: LegalDomainId[] = SUCCESSION_RE.test(q) ? [] : ['family_law'];
    return {
      primary_domain: 'energy_utilities',
      subdomain: 'natural_gas',
      topic,
      secondary_domains: uniqDomains(secondary),
      jurisdiction: inferredJur,
      respondent_type: 'gas_utility_company',
      required_clarifications: clarifications,
      classification_confidence: null,
      issue_types: Array.from(new Set(issueTypes)),
      relevant_authorities: ['ogra', 'gas-utility-company', 'wafaqi-mohtasib'],
      excluded_domains: excluded,
      cross_domain: crossDomain,
    };
  }

  if (ELECTRICITY_RE.test(q)) {
    const secondary: LegalDomainId[] = ['consumer_protection', 'contract_commercial'];
    if (LANDLORD_TENANT_RE.test(q) || PROPERTY_SALE_RE.test(q)) {
      secondary.push('property_land');
    }
    const clarifications: string[] = [];
    if (!/\b(lesco|iesco|fesco|mepco|gepco|pesco|hesco|sepco|qesco|tesco|k-?electric)\b/i.test(q)) {
      clarifications.push('Which electricity distribution company (DISCO or K-Electric) supplies your premises?');
    }
    if (inferredJur === null) {
      clarifications.push('Which province or territory is the electricity meter located in?');
    }
    return {
      primary_domain: 'energy_utilities',
      subdomain: 'electricity',
      topic: METER_EQUIPMENT_RE.test(q) ? 'electricity_meter_and_billing_dispute' : 'electricity_supply_regulation',
      secondary_domains: uniqDomains(secondary),
      jurisdiction: inferredJur,
      respondent_type: 'utility_company',
      required_clarifications: clarifications,
      classification_confidence: null,
      issue_types: ['electricity_meter_ownership_and_testing', 'nepra_consumer_rights'],
      relevant_authorities: ['nepra', 'electricity-disco', 'wafaqi-mohtasib'],
      excluded_domains: ['family_law'],
      cross_domain: secondary.includes('property_land'),
    };
  }

  if (WATER_RE.test(q)) {
    return {
      primary_domain: 'energy_utilities',
      subdomain: 'water_sewerage',
      topic: 'water_meter_and_municipal_supply',
      secondary_domains: ['local_government', 'consumer_protection'],
      jurisdiction: inferredJur,
      respondent_type: 'utility_company',
      required_clarifications: inferredJur
        ? []
        : ['Which city or water board (e.g., WASA, KWSB, CDA) supplies the property?'],
      classification_confidence: null,
      issue_types: ['water_supply_and_billing'],
      relevant_authorities: ['local-municipal-water', 'provincial-ombudsman'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 2. Inheritance / Succession (when explicitly succession/498-A, check before Bank/NADRA)
  if (SUCCESSION_RE.test(q) && !FAMILY_RE.test(q)) {
    return {
      primary_domain: 'religious_personal_inheritance',
      subdomain: 'inheritance_succession_faraid',
      topic: 'inheritance_and_legal_heirs_succession',
      secondary_domains: ['property_land', 'family_law'],
      jurisdiction: inferredJur,
      respondent_type: 'private_individual',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['succession_certificate', 'inheritance_share'],
      relevant_authorities: ['nadra', 'civil-family-court'],
      excluded_domains: ['energy_utilities'],
      cross_domain: true,
    };
  }

  // 3. Human Rights statutory commissions / custodial torture / bonded labour (before Labour/Criminal)
  if (HUMAN_RIGHTS_RE.test(q)) {
    return {
      primary_domain: 'human_rights',
      subdomain: 'torture_custodial_ill_treatment',
      topic: 'statutory_human_rights_and_nchr',
      secondary_domains: ['constitutional_public', 'criminal_law'],
      jurisdiction: inferredJur,
      respondent_type: 'govt_department',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['human_rights_violation'],
      relevant_authorities: ['nchr', 'ministry-of-human-rights-1099'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 4. Child Protection (before generic Police/FIR so Zainab Alert / JJSA wins)
  if (CHILD_RE.test(q)) {
    return {
      primary_domain: 'child_protection',
      subdomain: /missing|gum|abduct|گمشدہ/i.test(q)
        ? 'missing_children_zainab_alert'
        : 'child_abuse_exploitation',
      topic: 'child_protection_and_emergency_response',
      secondary_domains: ['human_rights', 'criminal_law'],
      jurisdiction: inferredJur,
      respondent_type: 'private_individual',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['child_protection'],
      relevant_authorities: ['zarra', 'police-15', 'child-protection-bureau'],
      excluded_domains: [],
      cross_domain: false,
    };
  }

  // 5. Traffic & Motor Vehicles (before Tax/Excise & Insurance)
  if (TRAFFIC_RE.test(q)) {
    return {
      primary_domain: 'transport_traffic',
      subdomain: 'traffic_violations_challan',
      topic: 'motor_vehicles_and_traffic_regulation',
      secondary_domains: ['administrative_service_government'],
      jurisdiction: inferredJur,
      respondent_type: 'police_officer',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['traffic_challan_licence'],
      relevant_authorities: ['traffic-police', 'excise-taxation'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 6. Taxation (check before Banking when FBR/FTO/NTN/withholding tax explicitly present)
  if (TAX_RE.test(q)) {
    return {
      primary_domain: 'taxation_revenue',
      subdomain: 'income_tax_withholding',
      topic: 'fbr_and_provincial_tax_procedure',
      secondary_domains: ['administrative_service_government'],
      jurisdiction: inferredJur,
      respondent_type: 'govt_department',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['tax_procedure'],
      relevant_authorities: ['fbr', 'federal-tax-ombudsman'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 7. Insurance & Banking
  if (INSURANCE_RE.test(q)) {
    return {
      primary_domain: 'insurance_law',
      subdomain: 'insurance_contracts_secp',
      topic: 'insurance_claim_and_policy_dispute',
      secondary_domains: ['contract_commercial', 'consumer_protection'],
      jurisdiction: inferredJur,
      respondent_type: 'private_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['insurance_claim_rejection'],
      relevant_authorities: ['federal-insurance-ombudsman', 'secp'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  if (BANKING_RE.test(q)) {
    const secondary: LegalDomainId[] = ['consumer_protection'];
    if (CYBER_RE.test(q) || /phishing|otp\s*scam|online\s*fraud/i.test(q)) {
      secondary.push('cybercrime_digital');
    }
    return {
      primary_domain: 'banking_financial',
      subdomain: /deduct|fraud|atm|failed|scam/i.test(q)
        ? 'unauthorized_deductions_fraud'
        : 'banking_regulation_accounts',
      topic: 'banking_dispute_and_sbp_consumer_protection',
      secondary_domains: uniqDomains(secondary),
      jurisdiction: inferredJur,
      respondent_type: 'bank_financial',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['unauthorized_deduction', 'banking_ombudsman_45_day_rule'],
      relevant_authorities: ['bank-cmu', 'sbp-sunwai', 'banking-mohtasib'],
      excluded_domains: ['family_law', 'labour_employment'],
      cross_domain: secondary.length > 1,
    };
  }

  // 8. Cybercrime & Telecom
  if (CYBER_RE.test(q)) {
    const secondary: LegalDomainId[] = /woman|girl|intimate|blackmail/i.test(q)
      ? ['criminal_law', 'womens_rights_protection']
      : ['criminal_law'];
    return {
      primary_domain: 'cybercrime_digital',
      subdomain: 'cyber_harassment_blackmail',
      topic: 'peca_cybercrime_and_nccia_complaint',
      secondary_domains: secondary,
      jurisdiction: inferredJur,
      respondent_type: 'online_platform',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['peca_criminal_offence', 'digital_evidence_preservation'],
      relevant_authorities: ['nccia', 'pta'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  if (TELECOM_RE.test(q)) {
    return {
      primary_domain: 'cybercrime_digital',
      subdomain: 'telecom_internet_regulation',
      topic: 'pta_telecom_and_broadband_service_dispute',
      secondary_domains: ['consumer_protection'],
      jurisdiction: inferredJur,
      respondent_type: 'utility_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['telecom_service_complaint'],
      relevant_authorities: ['pta', 'wafaqi-mohtasib'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 9. Workplace Harassment & Labour
  if (HARASSMENT_RE.test(q)) {
    return {
      primary_domain: 'womens_rights_protection',
      subdomain: 'workplace_harassment',
      topic: 'workplace_harassment_2010_act',
      secondary_domains: ['labour_employment', 'human_rights'],
      jurisdiction: inferredJur,
      respondent_type: 'employer',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['workplace_harassment', 'fospah_ombudsperson'],
      relevant_authorities: ['fospah', 'provincial-ombudsperson-harassment'],
      excluded_domains: ['energy_utilities'],
      cross_domain: false,
    };
  }

  if (LABOUR_RE.test(q)) {
    return {
      primary_domain: 'labour_employment',
      subdomain: 'salary_minimum_wages_overtime',
      topic: 'unpaid_wages_and_employment_dispute',
      secondary_domains: ['contract_commercial'],
      jurisdiction: inferredJur,
      respondent_type: 'employer',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['payment_of_wages', 'employment_contract'],
      relevant_authorities: ['provincial-labour-department', 'eobi'],
      excluded_domains: ['family_law', 'banking_financial', 'energy_utilities'],
      cross_domain: false,
    };
  }

  // 10. Family Law
  if (FAMILY_RE.test(q)) {
    const subdomain = /custody|hizanat|guardian/i.test(q)
      ? 'child_custody_guardianship'
      : /domestic|violence|beating|تشدد/i.test(q)
        ? 'domestic_disputes'
        : 'marriage_nikah';
    return {
      primary_domain: 'family_law',
      subdomain,
      topic: 'family_court_and_mflo_1961',
      secondary_domains: /violence|mehr|maintenance|khula|تشدد/i.test(q)
        ? ['womens_rights_protection']
        : [],
      jurisdiction: inferredJur,
      respondent_type: 'private_individual',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['family_law'],
      relevant_authorities: ['family-court', 'union-council'],
      excluded_domains: ['energy_utilities', 'taxation_revenue'],
      cross_domain: false,
    };
  }

  // 11. Agriculture & Food Safety (before generic Landlord/Tenant)
  if (AGRI_FOOD_RE.test(q)) {
    return {
      primary_domain: 'agricultural_food',
      subdomain: /agricultural\s*(?:land|tenancy)|crop\s*share/i.test(q)
        ? 'agricultural_land_tenancy'
        : 'food_safety_adulteration',
      topic: 'food_safety_and_agricultural_regulation',
      secondary_domains: ['consumer_protection', 'property_land'],
      jurisdiction: inferredJur,
      respondent_type: 'private_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['food_safety_complaint'],
      relevant_authorities: ['punjab-food-authority', 'sindh-food-authority'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 12. Contract Breach (check before Property if explicit breach of agreement/bayana without qabza/fard/eviction/IP/corporate)
  if (CONTRACT_CIVIL_RE.test(q) && !IP_RE.test(q) && !CORPORATE_RE.test(q) && !/qabza|fard|patwari|evict|kiraya|landlord|tenant/i.test(q)) {
    return {
      primary_domain: 'contract_commercial',
      subdomain: 'written_oral_agreements',
      topic: 'contract_act_1872_and_civil_remedies',
      secondary_domains: ['civil_law'],
      jurisdiction: inferredJur,
      respondent_type: 'private_individual',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['contract_breach'],
      relevant_authorities: ['civil-court'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 13. Property & Tenancy
  if (LANDLORD_TENANT_RE.test(q) || PROPERTY_SALE_RE.test(q)) {
    return {
      primary_domain: 'property_land',
      subdomain: LANDLORD_TENANT_RE.test(q) ? 'tenancy_rent_eviction' : 'transfer_registration_mutation',
      topic: 'tenancy_or_immovable_property_dispute',
      secondary_domains: ['contract_commercial', 'civil_law'],
      jurisdiction: inferredJur,
      respondent_type: LANDLORD_TENANT_RE.test(q) ? 'landlord' : 'private_individual',
      required_clarifications: inferredJur
        ? []
        : ['Which province or territory is the property situated in (e.g., Punjab, Sindh, KP, ICT)?'],
      classification_confidence: null,
      issue_types: ['immovable_property_rights'],
      relevant_authorities: ['rent-controller', 'board-of-revenue', 'civil-court'],
      excluded_domains: ['family_law', 'energy_utilities'],
      cross_domain: false,
    };
  }

  // 14. Specialized Regulatory Domains
  if (HEALTHCARE_RE.test(q)) {
    return {
      primary_domain: 'healthcare_medical',
      subdomain: /drap|medicine|drug|pharmacy|دوائی/i.test(q)
        ? 'medicines_drap_regulation'
        : 'medical_negligence_quackery',
      topic: 'healthcare_regulation_and_patient_rights',
      secondary_domains: ['consumer_protection'],
      jurisdiction: inferredJur,
      respondent_type: 'private_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['healthcare_regulation'],
      relevant_authorities: ['phc', 'shcc', 'drap'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }
  if (EDUCATION_RE.test(q)) {
    return {
      primary_domain: 'education_law',
      subdomain: 'universities_hec_attestation',
      topic: 'education_institution_and_hec_complaint',
      secondary_domains: ['administrative_service_government', 'consumer_protection'],
      jurisdiction: inferredJur,
      respondent_type: 'educational_institution',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['education_regulation'],
      relevant_authorities: ['hec', 'wafaqi-mohtasib', 'provincial-education-dept'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }
  if (CORPORATE_RE.test(q)) {
    return {
      primary_domain: 'corporate_company',
      subdomain: 'incorporation_secp',
      topic: 'secp_corporate_and_company_law',
      secondary_domains: ['contract_commercial'],
      jurisdiction: inferredJur,
      respondent_type: 'private_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['corporate_regulation'],
      relevant_authorities: ['secp', 'competition-commission'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }
  if (IDENTITY_IMMIGRATION_RE.test(q)) {
    return {
      primary_domain: 'immigration_nationality_identity',
      subdomain: /nadra|cnic|b-?form|frc|shanakhti/i.test(q)
        ? 'nadra_cnic_registration'
        : 'passports_dgip',
      topic: 'nadra_or_passport_citizen_services',
      secondary_domains: ['administrative_service_government'],
      jurisdiction: inferredJur,
      respondent_type: 'govt_department',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['citizen_identity_service'],
      relevant_authorities: ['nadra', 'dgip', 'wafaqi-mohtasib'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }
  if (ENV_RE.test(q)) {
    return {
      primary_domain: 'environmental_law',
      subdomain: 'air_water_noise_pollution',
      topic: 'environmental_protection_and_epa_complaints',
      secondary_domains: ['local_government', 'human_rights'],
      jurisdiction: inferredJur,
      respondent_type: 'govt_department',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['environmental_compliance'],
      relevant_authorities: ['pak-epa', 'provincial-epa'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }
  if (IP_RE.test(q)) {
    return {
      primary_domain: 'intellectual_property',
      subdomain: 'trademarks_brands',
      topic: 'intellectual_property_protection_ipo',
      secondary_domains: ['corporate_company', 'civil_law'],
      jurisdiction: inferredJur,
      respondent_type: 'private_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['intellectual_property_protection'],
      relevant_authorities: ['ipo-pakistan', 'ip-tribunal'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 15. Consumer Protection
  if (CONSUMER_RE.test(q)) {
    return {
      primary_domain: 'consumer_protection',
      subdomain: 'defective_products_services',
      topic: 'consumer_court_warranty_and_refund',
      secondary_domains: ['contract_commercial'],
      jurisdiction: inferredJur,
      respondent_type: 'private_company',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['consumer_court_notice'],
      relevant_authorities: ['consumer-court', 'provincial-consumer-council'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 16. Explicit Constitutional Articles (Article 9/10/14/19A/25/199) take precedence over generic police keywords
  if (CONSTITUTION_ADMIN_RE.test(q)) {
    return {
      primary_domain: 'constitutional_public',
      subdomain: /article|constitution|privacy|phone|equality|19a|search|آرٹیکل/i.test(q)
        ? 'fundamental_rights'
        : 'administrative_law',
      topic: 'constitutional_safeguards_or_ombudsman',
      secondary_domains: ['administrative_service_government', 'human_rights', 'criminal_law'],
      jurisdiction: inferredJur,
      respondent_type: 'govt_department',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['constitutional_fundamental_rights'],
      relevant_authorities: ['wafaqi-mohtasib', 'provincial-ombudsman', 'information-commission'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 17. Criminal & Police
  if (POLICE_CRIMINAL_RE.test(q)) {
    return {
      primary_domain: 'criminal_law',
      subdomain: /fir|22-?a|154|thana|police/i.test(q)
        ? 'fir_investigation_trial'
        : 'fraud_cheating_forgery',
      topic: 'criminal_procedure_and_offences',
      secondary_domains: /arrest|detention|habeas|491|phone|search/i.test(q)
        ? ['constitutional_public']
        : [],
      jurisdiction: inferredJur,
      respondent_type: /police|thana|fir|arrest/i.test(q) ? 'police_officer' : 'private_individual',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['criminal_procedure'],
      relevant_authorities: ['police-complaint-1787', 'justice-of-peace-22a'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 18. Civil Suit / Injunction
  if (CIVIL_SUIT_RE.test(q)) {
    return {
      primary_domain: 'civil_law',
      subdomain: /injunction|stay\s*order/i.test(q) ? 'injunctions_stay_orders' : 'civil_disputes',
      topic: 'cpc_civil_remedies_and_limitation',
      secondary_domains: ['contract_commercial'],
      jurisdiction: inferredJur,
      respondent_type: 'private_individual',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['civil_suit_or_injunction'],
      relevant_authorities: ['civil-court'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  // 19. Administrative / Civil Service / Ombudsmen
  if (ADMIN_SERVICE_RE.test(q)) {
    return {
      primary_domain: 'administrative_service_government',
      subdomain: /civil\s*servants?|service\s*tribunal|pension|سرکاری\s*ملازم|پینشن/i.test(q)
        ? 'civil_servants_service_rules'
        : 'ombudsmen_rti_tribunals',
      topic: 'administrative_maladministration_or_service_law',
      secondary_domains: ['constitutional_public'],
      jurisdiction: inferredJur,
      respondent_type: 'govt_department',
      required_clarifications: [],
      classification_confidence: null,
      issue_types: ['administrative_remedy'],
      relevant_authorities: ['wafaqi-mohtasib', 'provincial-ombudsman', 'service-tribunal'],
      excluded_domains: ['family_law'],
      cross_domain: false,
    };
  }

  return {
    primary_domain: 'constitutional_public',
    subdomain: 'general_legal_inquiry',
    topic: 'unclassified_requires_clarification',
    secondary_domains: [],
    jurisdiction: inferredJur,
    respondent_type: null,
    required_clarifications: [
      'Please specify your exact legal issue (e.g., gas/electricity utility, employment, property/tenancy, banking, cybercrime, or family law) and province.',
    ],
    classification_confidence: null,
    issue_types: ['clarification_required'],
    relevant_authorities: [],
    excluded_domains: ['family_law'],
    cross_domain: false,
  };
}
