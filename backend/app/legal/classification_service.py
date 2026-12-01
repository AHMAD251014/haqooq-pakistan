from dataclasses import dataclass, field
import re
from typing import List, Optional


@dataclass
class ClassificationResult:
    primary_domain: str
    subdomain: str
    topic: str
    secondary_domains: List[str] = field(default_factory=list)
    jurisdiction: Optional[str] = None
    respondent_type: Optional[str] = None
    required_clarifications: List[str] = field(default_factory=list)
    classification_confidence: Optional[float] = None
    issue_types: List[str] = field(default_factory=list)
    relevant_authorities: List[str] = field(default_factory=list)
    excluded_domains: List[str] = field(default_factory=list)
    cross_domain: bool = False

    def to_dict(self) -> dict:
        return {
            "primary_domain": self.primary_domain,
            "subdomain": self.subdomain,
            "topic": self.topic,
            "secondary_domains": self.secondary_domains,
            "jurisdiction": self.jurisdiction,
            "respondent_type": self.respondent_type,
            "required_clarifications": self.required_clarifications,
            "classification_confidence": self.classification_confidence,
            "issue_types": self.issue_types,
            "relevant_authorities": self.relevant_authorities,
            "excluded_domains": self.excluded_domains,
            "cross_domain": self.cross_domain,
        }


GAS_RE = re.compile(
    r"\b(gas\s*meter|sui\s*gas|ssgc|sngpl|ogra|gas\s*connection|gas\s*bill\w*|gas\s*pressure|gas\s*theft|"
    r"gas\s*tamper\w*|gas\s*leak|gas\s*pipeline|gas\s*supply|meter\s*rent|meter\s*tamper\w*|"
    r"lpg|cng|natural\s*gas)\b|"
    r"(گیس\s*میٹر|سوئی\s*گیس|اوگرا|گیس\s*کنکشن|گیس\s*بل|گیس\s*پریشر|ميٽر|گئس|ګاز)",
    re.I | re.U,
)
ELECTRICITY_RE = re.compile(
    r"\b(electricity|electric\s*meter|nepra|k-?electric|lesco|iesco|fesco|mepco|gepco|pesco|"
    r"hesco|sepco|qesco|tesco|disco|wapda|load\s*shedding|overbilling|bijli|electricity\s*theft|"
    r"transformer|power\s*outage|electricity\s*bill\w*)\b|"
    r"(بجلی|بجلی\s*کا\s*میٹر|نیپرا|لیسکو|آئیسکو|کے\s*الیکٹرک|واپڈا|بجلي|برېښنا)",
    re.I | re.U,
)
WATER_RE = re.compile(
    r"\b(water\s*meter|water\s*connection|water\s*bill\w*|sewerage|wasa|kwsb|water\s*supply|pani\s*ka\s*bill)\b|"
    r"(واسا|پانی\s*کا\s*بل|سیوریج|اوبو|پاڻي)",
    re.I | re.U,
)
METER_EQUIPMENT_RE = re.compile(
    r"\b(meter|connection|pipeline|disconnection|reconnection|meter\s*rent|tampering|defective\s*meter)\b|"
    r"(میٹر|کنکشن|منقطع|خراب\s*میٹر|ميٽر)",
    re.I | re.U,
)
FAMILY_RE = re.compile(
    r"\b(nikah|nikahnama|talaq|khula|divorce|haq\s*mehr|mehr|dower|maintenance|kharcha|iddat|"
    r"child\s*custody|guardianship|hizanat|alimony|domestic\s*violence|family\s*court|second\s*marriage)\b|"
    r"(نکاح|طلاق|خلع|حق\s*مہر|نان\s*نفقہ|عدت|حضانت|گھریلو\s*تشدد)",
    re.I | re.U,
)
SUCCESSION_RE = re.compile(
    r"\b(father\s*died|mother\s*died|husband\s*died|passed\s*away|deceased|wirasat|inheritance|"
    r"succession\s*certificate|succession\s*act|letter\s*of\s*administration|legal\s*heirs|brothers\s*refusing|faraid|inteqal\s*wirasat|498-?a)\b|"
    r"(فوت|انتقال\s*کر\s*گئے|وراثت|میراث|جانشینی|شرعی\s*حصہ|دفعہ\s*498-?A)",
    re.I | re.U,
)
LANDLORD_TENANT_RE = re.compile(
    r"\b(landlord|tenant|kiraya|kirayedar|makan\s*malik|evict\w*|rent\s*controller|"
    r"lease\s*agreement|blocking\s*access|refusing\s*access|rented\s*premises)\b|"
    r"(کرایہ|کرایہ\s*دار|مکان\s*مالک|بے\s*دخلی|مسواڙ)",
    re.I | re.U,
)
PROPERTY_SALE_RE = re.compile(
    r"\b(property\s*sold|bought\s*a\s*house|purchasing\s*property|"
    r"registry|inteqal|mutation|fard|patwari|qabza|encroachment|housing\s*society|transfer\s*of\s*property)\b|"
    r"(خرید\s*و\s*فروخت|مکان\s*فروخت|انتقال|فرد|پٹواری|قبضہ|رجسٹری(?!شن))",
    re.I | re.U,
)
DAMAGE_THIRD_PARTY_RE = re.compile(
    r"\b(damaged\s*by|truck\s*damaged|vehicle\s*damaged|damaged\s*(?:my|the)\s*(?:gas\s*)?meter|broke|vandaliz\w*|smash\w*|third\s*party\s*damaged|neighbour\s*damaged|compensation\s*for\s*damage)\b|"
    r"(نقصان\s*پہنچایا|توڑ\s*دیا|تخریب)",
    re.I | re.U,
)

CYBER_RE = re.compile(
    r"\b(peca|nccia|1991|1799|cybercrime|cyber\s*crime|blackmail|extortion|hacked|hacking|"
    r"fake\s*account|fake\s*profile|impersonation|whatsapp\s*hack|morphed|leaked\s*photo|online\s*harassment|phishing|cyber\s*stalking)\b|"
    r"(سائبر|بلیک\s*میل|جعلی\s*اکاؤنٹ|ہیک|آن\s*لائن\s*ہراسانی|بليڪ\s*ميل)",
    re.I | re.U,
)
TELECOM_RE = re.compile(
    r"\b(pta|sim\s*block\w*|unregistered\s*sim|dirbs|ptcl|nayatel|stormfiber|broadband|mobile\s*network|spam\s*call|spam\s*sms|imei)\b|"
    r"(پی\s*ٹی\s*اے|سم\s*بند|انٹرنیٹ|ٹیلی\s*کام)",
    re.I | re.U,
)
BANKING_RE = re.compile(
    r"\b(bank\b|banking|atm|debit\s*card|credit\s*card|sbp|state\s*bank|sunwai|banking\s*mohtasib|"
    r"unauthorized\s*deduction|deducted\s*money|failed\s*transfer|ibft|raast|easypaisa|jazzcash|sadapay|nayapay|loan\s*app)\b|"
    r"(بینک|اے\s*ٹی\s*ایم|کٹوتی|اسٹیٹ\s*بینک|مالیاتی\s*فراڈ|بئنڪ)",
    re.I | re.U,
)
LABOUR_RE = re.compile(
    r"\b(salary|unpaid\s*salary|wages|tankhwah|pagar|employer|fired|unfair\s*termination|without\s*notice\s*or\s*gratuity|overtime|minimum\s*wage|eobi|gratuity|labour|labor|maternity\s*leave|working\s*hours)\b|"
    r"(تنخواہ|ملازمت|مزدور|برطرفی|اجرت|معاش|پگهار)",
    re.I | re.U,
)
HARASSMENT_RE = re.compile(
    r"\b(workplace\s*harassment|harassment\s*of\s*women|ombudsperson.*harassment|sexual\s*harassment|fospah|0800-?00105|boss\s*harass\w*|office\s*harass\w*)\b|"
    r"(کام\s*کی\s*جگہ\s*ہراسانی|دفتر\s*میں\s*ہراسانی|ہراسانی\s*روکن|فوسپا)",
    re.I | re.U,
)
CHILD_RE = re.compile(
    r"\b(missing\s*child|child\s*missing|child\s*is\s*missing|bacha\s*gum|bachi\s*gum|child\s*abuse|child\s*labour|child\s*marriage|"
    r"zainab\s*alert|zarra|juvenile\s*justice|underage\s*arrest|underage\s*marriage)\b|"
    r"(گمشدہ\s*بچہ|بچوں\s*سے\s*مشقت|چائلڈ\s*لیبر|کم\s*عمری\s*کی\s*شادی|زینب\s*الرٹ)",
    re.I | re.U,
)
POLICE_CRIMINAL_RE = re.compile(
    r"\b(fir|22-?a|22-?b|154\s*crpc|155\s*crpc|103\s*crpc|house\s*search|thana|thanedar|police|arrest|detention|bail|warrant|habeas\s*corpus|491\s*crpc|"
    r"489-?f|cheque\s*bounce|dishonour\w*|406|420|506|robbery|theft|fraud|forgery|murder|assault|kidnap\w*|qanun-?e-?shahadat|qanoon-?e-?shahadat|164\s*qso|article\s*164)\b|"
    r"(ایف\s*آئی\s*آر|تھانہ|پولیس|گرفتاری|حراست|وارنٹ|ضمانت|چیک\s*باؤنس|چوری|ڈکیتی|ثبوت)",
    re.I | re.U,
)
CONSUMER_RE = re.compile(
    r"\b(consumer\s*courts?|defective\s*product|defective\s*service|defective\s*appliance|warranty|shopkeeper|fake\s*product|15-?day.*notice|overcharg\w*|fee\s*refund\s*dispute)\b|"
    r"(صارف\s*عدالت|ناقص\s*چیز|وارنٹی|ریفنڈ|دکاندار)",
    re.I | re.U,
)
CONTRACT_CIVIL_RE = re.compile(
    r"\b(breach\s*of\s*contract|contract\s*act\s*1872|sale\s*agreement|service\s*contract|partnership\s*agreement|bayana|agreement\s*breach|written\s*agreement|oral\s*commercial\s*agreement|liquidated\s*damages)\b|"
    r"(معاہدہ|خلاف\s*ورزی)",
    re.I | re.U,
)
CONSTITUTION_ADMIN_RE = re.compile(
    r"\b(constitution|article\s*(?:9|10|10a|14|19|19a|25|25a|199)|fundamental\s*rights|writ\s*petition|rti|right\s*to\s*information|phone\s*search|mobile\s*check|naka|checkpost)\b|"
    r"(آئین|بنیادی\s*حقوق|حق\s*معلومات|موبائل\s*تلاشی|آرٹیکل\s*(?:9|10|14|19|25|199))",
    re.I | re.U,
)
HUMAN_RIGHTS_RE = re.compile(
    r"\b(nchr|national\s*commission\s*for\s*human\s*rights|custodial\s*torture|torture\s*and\s*custodial|enforced\s*disappearance|bonded\s*labour|trafficking|minority\s*rights|human\s*rights\s*commission)\b|"
    r"(حراستی\s*تشدد|جبری\s*مشقت|انسانی\s*حقوق\s*کمیشن)",
    re.I | re.U,
)
CIVIL_SUIT_RE = re.compile(
    r"\b(stay\s*order|injunction|civil\s*suit|recovery\s*suit|damages|limitation\s*act|specific\s*relief|defamation\s*suit|civil\s*procedure|cpc)\b|"
    r"(اسٹے\s*آرڈر|دیوانی\s*دعویٰ|ہرجانہ)",
    re.I | re.U,
)
ADMIN_SERVICE_RE = re.compile(
    r"\b(civil\s*servants?|service\s*tribunal|departmental\s*inquiry|pension\s*delay|ppra|public\s*procurement|wafaqi\s*mohtasib|ombudsman|maladministration|bribe|rishwat|nab|anti-?corruption|service\s*rules)\b|"
    r"(سرکاری\s*ملازم|پینشن|محتسب|بدانتظامی|رشوت)",
    re.I | re.U,
)
HEALTHCARE_RE = re.compile(
    r"\b(hospital|medical\s*negligence|doctor|clinic|quack\w*|phc|shcc|drap|counterfeit\s*medicine|expired\s*drug|spurious.*drugs?|patient\s*rights|medicine\s*price)\b|"
    r"(ہسپتال|ڈاکٹر|طبی\s*غفلت|عطائی|جعلی\s*دوائی)",
    re.I | re.U,
)
EDUCATION_RE = re.compile(
    r"\b(university|hec|degree\s*attestation|degree\s*verification|school\s*fee|college|exam\s*board|examination\s*board|bise|student\s*rights|student\s*grievance|fee\s*refund)\b|"
    r"(یونیورسٹی|ڈگری|تصدیق|اسکول\s*فیس|امتحانی\s*بورڈ)",
    re.I | re.U,
)
TAX_RE = re.compile(
    r"\b(fbr|income\s*tax|sales\s*tax|withholding\s*tax|tax\s*refund|tax\s*appeal|tax\s*ombudsman|fto|customs|iris|ntn|pra|srb|kpra)\b|"
    r"(ایف\s*بی\s*آر|انکم\s*ٹیکس|سیلز\s*ٹیکس|کسٹمز|ایکسائز|ٹیکس\s*محتسب)",
    re.I | re.U,
)
CORPORATE_RE = re.compile(
    r"\b(secp|companies\s*act|shareholder\w*|director\s*dispute|incorporation|insolvency|bankruptcy|competition\s*commission|cartel|foreign\s*investment)\b|"
    r"(ایس\s*ای\s*سی\s*پی|کمپنیز\s*ایکٹ|کمپنی|شیئر\s*ہولڈر|دیوالیہ)",
    re.I | re.U,
)
IDENTITY_IMMIGRATION_RE = re.compile(
    r"\b(nadra|cnic|shanakhti\s*card|b-?form|crc|frc|passport|dgip|visa|citizenship|nationality|immigration|nicop|poc)\b|"
    r"(نادرا|شناختی\s*کارڈ|ب\s*فارم|پاسپورٹ|ویزا|شہریت)",
    re.I | re.U,
)
ENV_RE = re.compile(
    r"\b(pollution|noise\s*pollution|industrial\s*waste|epa|environmental\s*protection|environmental\s*impact|water\s*contamination|smoke\s*emission)\b|"
    r"(آلودگی|ماحولیاتی|شور|فضائی\s*آلودگی)",
    re.I | re.U,
)
TRAFFIC_RE = re.compile(
    r"\b(traffic\s*police|traffic\s*challan|e-?challan|challan|driving\s*licen[cs]e|motor\s*vehicle\w*|vehicle\s*registration|road\s*accident|motorway)\b|"
    r"(ٹریفک\s*پولیس|ٹریفک|چالان|ڈرائیونگ\s*لائسنس|گاڑی\s*رجسٹریشن)",
    re.I | re.U,
)
IP_RE = re.compile(
    r"\b(copyright|trademark|patent|industrial\s*design|trade\s*secrets?|piracy|brand\s*infringement|intellectual\s*property|ipo-?pakistan|ipo\s*act|ip\s*tribunal)\b|"
    r"(کاپی\s*رائٹ|ٹریڈ\s*مارک|پیٹنٹ|آئی\s*پی\s*او)",
    re.I | re.U,
)
INSURANCE_RE = re.compile(
    r"\b(insurance|policy\s*claim|claim\s*rejected|takaful|federal\s*insurance\s*ombudsman|life\s*insurance|health\s*insurance)\b|"
    r"(انشورنس|بیمہ|کلیم\s*مسترد)",
    re.I | re.U,
)
AGRI_FOOD_RE = re.compile(
    r"\b(food\s*authority|adulterat\w*|expired\s*food|punjab\s*food\s*authority|sindh\s*food\s*authority|pesticide|agricultural\s*land|agricultural\s*tenancy|livestock|crop\s*share)\b|"
    r"(فوڈ\s*اتھارٹی|ملاوٹ|زرعی\s*زمین|کیڑے\s*مار|زائد\s*المیعاد\s*خوراک)",
    re.I | re.U,
)

# Infer jurisdiction only when explicitly mentioned in query text
JURISDICTION_HINTS = [
    ("punjab", re.compile(r"\b(punjab|lahore|rawalpindi|multan|faisalabad|gujranwala|sialkot|bahawalpur|lesco|gepco|fesco|mepco)\b", re.I)),
    ("sindh", re.compile(r"\b(sindh|karachi|hyderabad|sukkur|larkana|mirpurkhas|hesco|sepco|k-?electric|kwsb)\b", re.I)),
    ("kp", re.compile(r"\b(khyber\s*pakhtunkhwa|\bkp\b|\bkpk\b|peshawar|mardan|abbottabad|swat|pesco|tesco)\b", re.I)),
    ("balochistan", re.compile(r"\b(balochistan|quetta|gwadar|turbat|khuzdar|qesco)\b", re.I)),
    ("ict", re.compile(r"\b(islamabad|\bict\b|iesco)\b", re.I)),
    ("gb", re.compile(r"\b(gilgit|baltistan|\bgb\b|skardu|hunza)\b", re.I)),
    ("ajk", re.compile(r"\b(azad\s*kashmir|\bajk\b|muzaffarabad|mirpur)\b", re.I)),
]


def _detect_jurisdiction_from_text(text: str, explicit_jurisdiction: Optional[str]) -> Optional[str]:
    for jur_id, pat in JURISDICTION_HINTS:
        if pat.search(text):
            return jur_id
    if explicit_jurisdiction and explicit_jurisdiction != "all":
        return explicit_jurisdiction
    return None


def classify_legal_query(
    query: str,
    *,
    explicit_jurisdiction: Optional[str] = None,
) -> ClassificationResult:
    q = (query or "").strip()
    inferred_jur = _detect_jurisdiction_from_text(q, explicit_jurisdiction)

    # 1. CRITICAL PATH: Energy & Utilities (Natural Gas / Electricity / Water)
    if GAS_RE.search(q):
        secondary: List[str] = ["consumer_protection", "contract_commercial"]
        issues = ["utility_service_regulation", "consumer_utility_contract"]
        clarifications: List[str] = []
        topic = "natural_gas_regulation_and_consumer_rights"
        primary_domain = "energy_utilities"
        cross_domain = False

        has_ssgc = bool(re.search(r"\bssgc\b", q, re.I))
        has_sngpl = bool(re.search(r"\bsngpl\b", q, re.I))
        if not has_ssgc and not has_sngpl:
            clarifications.append("Which gas provider supplies your premises: SSGC (Sindh/Balochistan) or SNGPL (Punjab/KP/ICT)?")
        if inferred_jur is None:
            clarifications.append("Which province or territory is the connection located in?")

        if SUCCESSION_RE.search(q):
            topic = "gas_connection_succession_and_transfer"
            secondary.extend(["religious_personal_inheritance", "property_land"])
            issues.extend(["connection_transfer_after_death", "succession_of_consumer_account"])
            cross_domain = True
        elif LANDLORD_TENANT_RE.search(q):
            topic = "gas_meter_tenancy_and_access_dispute"
            secondary.append("property_land")
            issues.extend(["equipment_ownership_vs_tenancy", "landlord_tenant_utility_access"])
            cross_domain = True
        elif PROPERTY_SALE_RE.search(q):
            topic = "gas_connection_transfer_on_property_sale"
            secondary.append("property_land")
            issues.extend(["immovable_property_vs_meter_ownership", "connection_transfer"])
            cross_domain = True
        elif DAMAGE_THIRD_PARTY_RE.search(q):
            topic = "gas_meter_third_party_damage"
            secondary.extend(["civil_law", "criminal_law"])
            issues.extend(["utility_equipment_damage", "civil_liability"])
            cross_domain = True
        elif re.search(r"own|owner|ownership|property|milkiyat|kis\s*ka|kiski|remove|replace|rent|maint|inspect|tamper|defective|reading", q, re.I):
            topic = "gas_meter_ownership"
            issues.extend(["physical_meter_ownership", "maintenance_and_meter_rent"])

        excluded = [] if SUCCESSION_RE.search(q) else ["family_law"]
        return ClassificationResult(
            primary_domain=primary_domain,
            subdomain="natural_gas",
            topic=topic,
            secondary_domains=list(dict.fromkeys(secondary)),
            jurisdiction=inferred_jur,
            respondent_type="gas_utility_company",
            required_clarifications=clarifications,
            classification_confidence=None,
            issue_types=list(dict.fromkeys(issues)),
            relevant_authorities=["ogra", "gas-utility-company", "wafaqi-mohtasib"],
            excluded_domains=excluded,
            cross_domain=cross_domain,
        )

    if ELECTRICITY_RE.search(q):
        secondary = ["consumer_protection", "contract_commercial"]
        if LANDLORD_TENANT_RE.search(q) or PROPERTY_SALE_RE.search(q):
            secondary.append("property_land")
        clarifications = []
        if not re.search(r"\b(lesco|iesco|fesco|mepco|gepco|pesco|hesco|sepco|qesco|tesco|k-?electric)\b", q, re.I):
            clarifications.append("Which electricity distribution company (DISCO or K-Electric) supplies your area?")
        if inferred_jur is None:
            clarifications.append("Which province or territory is the electricity meter located in?")
        return ClassificationResult(
            primary_domain="energy_utilities",
            subdomain="electricity",
            topic="electricity_meter_and_billing_dispute" if METER_EQUIPMENT_RE.search(q) else "electricity_supply_regulation",
            secondary_domains=list(dict.fromkeys(secondary)),
            jurisdiction=inferred_jur,
            respondent_type="utility_company",
            required_clarifications=clarifications,
            classification_confidence=None,
            issue_types=["electricity_meter_ownership_and_testing", "nepra_consumer_rights"],
            relevant_authorities=["nepra", "electricity-disco", "wafaqi-mohtasib"],
            excluded_domains=["family_law"],
            cross_domain="property_land" in secondary,
        )

    if WATER_RE.search(q):
        return ClassificationResult(
            primary_domain="energy_utilities",
            subdomain="water_sewerage",
            topic="water_meter_and_municipal_supply",
            secondary_domains=["local_government", "consumer_protection"],
            jurisdiction=inferred_jur,
            respondent_type="utility_company",
            required_clarifications=[] if inferred_jur else ["Which city or municipal water board (e.g., WASA, KWSB, CDA) provides your water connection?"],
            classification_confidence=None,
            issue_types=["water_supply_and_billing"],
            relevant_authorities=["local-municipal-water", "provincial-ombudsman"],
            excluded_domains=["family_law"],
            cross_domain=False,
        )

    # 2. Inheritance / Succession (before Bank/NADRA)
    if SUCCESSION_RE.search(q) and not FAMILY_RE.search(q):
        return ClassificationResult(
            primary_domain="religious_personal_inheritance",
            subdomain="inheritance_succession_faraid",
            topic="inheritance_and_legal_heirs_succession",
            secondary_domains=["property_land", "family_law"],
            jurisdiction=inferred_jur,
            respondent_type="private_individual",
            classification_confidence=None,
            issue_types=["succession_certificate", "inheritance_share"],
            relevant_authorities=["nadra", "civil-family-court"],
            excluded_domains=["energy_utilities"],
            cross_domain=True,
        )

    # 3. Human Rights statutory commissions / custodial torture / bonded labour
    if HUMAN_RIGHTS_RE.search(q):
        return ClassificationResult(
            primary_domain="human_rights",
            subdomain="torture_custodial_ill_treatment",
            topic="statutory_human_rights_and_nchr",
            secondary_domains=["constitutional_public", "criminal_law"],
            jurisdiction=inferred_jur,
            respondent_type="govt_department",
            classification_confidence=None,
            relevant_authorities=["nchr", "ministry-of-human-rights-1099"],
            excluded_domains=["family_law"],
        )

    # 4. Child Protection
    if CHILD_RE.search(q):
        return ClassificationResult(
            primary_domain="child_protection",
            subdomain="missing_children_zainab_alert" if re.search(r"missing|gum|abduct|گمشدہ", q, re.I) else "child_abuse_exploitation",
            topic="child_protection_and_emergency_response",
            secondary_domains=["human_rights", "criminal_law"],
            jurisdiction=inferred_jur,
            respondent_type="private_individual",
            classification_confidence=None,
            issue_types=["child_protection"],
            relevant_authorities=["zarra", "police-15", "child-protection-bureau"],
        )

    # 5. Traffic & Motor Vehicles
    if TRAFFIC_RE.search(q):
        return ClassificationResult(
            primary_domain="transport_traffic",
            subdomain="traffic_violations_challan",
            topic="motor_vehicles_and_traffic_regulation",
            secondary_domains=["administrative_service_government"],
            jurisdiction=inferred_jur,
            respondent_type="police_officer",
            classification_confidence=None,
            relevant_authorities=["traffic-police", "excise-taxation"],
            excluded_domains=["family_law"],
        )

    # 6. Taxation
    if TAX_RE.search(q):
        return ClassificationResult(
            primary_domain="taxation_revenue",
            subdomain="income_tax_withholding",
            topic="fbr_and_provincial_tax_procedure",
            secondary_domains=["administrative_service_government"],
            jurisdiction=inferred_jur,
            respondent_type="govt_department",
            classification_confidence=None,
            relevant_authorities=["fbr", "federal-tax-ombudsman"],
            excluded_domains=["family_law"],
        )

    # 7. Banking & Financial vs Insurance
    if INSURANCE_RE.search(q):
        return ClassificationResult(
            primary_domain="insurance_law",
            subdomain="insurance_contracts_secp",
            topic="insurance_claim_and_policy_dispute",
            secondary_domains=["contract_commercial", "consumer_protection"],
            jurisdiction=inferred_jur,
            respondent_type="private_company",
            classification_confidence=None,
            issue_types=["insurance_claim_rejection"],
            relevant_authorities=["federal-insurance-ombudsman", "secp"],
            excluded_domains=["family_law"],
        )

    if BANKING_RE.search(q):
        secondary = ["consumer_protection"]
        if CYBER_RE.search(q) or re.search(r"phishing|otp\s*scam|online\s*fraud", q, re.I):
            secondary.append("cybercrime_digital")
        return ClassificationResult(
            primary_domain="banking_financial",
            subdomain="unauthorized_deductions_fraud" if re.search(r"deduct|fraud|atm|failed|scam", q, re.I) else "banking_regulation_accounts",
            topic="banking_dispute_and_sbp_consumer_protection",
            secondary_domains=secondary,
            jurisdiction=inferred_jur,
            respondent_type="bank_financial",
            classification_confidence=None,
            issue_types=["unauthorized_deduction", "banking_ombudsman_45_day_rule"],
            relevant_authorities=["bank-cmu", "sbp-sunwai", "banking-mohtasib"],
            excluded_domains=["family_law", "labour_employment"],
            cross_domain=len(secondary) > 1,
        )

    # 8. Cybercrime (PECA) vs Telecom Service Complaints (PTA)
    if CYBER_RE.search(q):
        return ClassificationResult(
            primary_domain="cybercrime_digital",
            subdomain="cyber_harassment_blackmail",
            topic="peca_cybercrime_and_nccia_complaint",
            secondary_domains=["criminal_law", "womens_rights_protection"] if re.search(r"woman|girl|intimate|blackmail", q, re.I) else ["criminal_law"],
            jurisdiction=inferred_jur,
            respondent_type="online_platform",
            classification_confidence=None,
            issue_types=["peca_criminal_offence", "digital_evidence_preservation"],
            relevant_authorities=["nccia", "pta"],
            excluded_domains=["family_law"],
        )

    if TELECOM_RE.search(q):
        return ClassificationResult(
            primary_domain="cybercrime_digital",
            subdomain="telecom_internet_regulation",
            topic="pta_telecom_and_broadband_service_dispute",
            secondary_domains=["consumer_protection"],
            jurisdiction=inferred_jur,
            respondent_type="utility_company",
            classification_confidence=None,
            issue_types=["telecom_service_complaint"],
            relevant_authorities=["pta", "wafaqi-mohtasib"],
            excluded_domains=["family_law"],
        )

    # 9. Workplace Harassment vs Labour
    if HARASSMENT_RE.search(q):
        return ClassificationResult(
            primary_domain="womens_rights_protection",
            subdomain="workplace_harassment",
            topic="workplace_harassment_2010_act",
            secondary_domains=["labour_employment", "human_rights"],
            jurisdiction=inferred_jur,
            respondent_type="employer",
            classification_confidence=None,
            issue_types=["workplace_harassment", "fospah_ombudsperson"],
            relevant_authorities=["fospah", "provincial-ombudsperson-harassment"],
        )

    if LABOUR_RE.search(q):
        return ClassificationResult(
            primary_domain="labour_employment",
            subdomain="salary_minimum_wages_overtime",
            topic="unpaid_wages_and_employment_dispute",
            secondary_domains=["contract_commercial"],
            jurisdiction=inferred_jur,
            respondent_type="employer",
            classification_confidence=None,
            issue_types=["payment_of_wages", "employment_contract"],
            relevant_authorities=["provincial-labour-department", "eobi"],
            excluded_domains=["family_law", "banking_financial"],
        )

    # 10. Family Law
    if FAMILY_RE.search(q):
        return ClassificationResult(
            primary_domain="family_law",
            subdomain="child_custody_guardianship"
            if re.search(r"custody|hizanat|guardian", q, re.I)
            else "domestic_disputes"
            if re.search(r"domestic|violence|beating|تشدد", q, re.I)
            else "marriage_nikah",
            topic="family_court_and_mflo_1961",
            secondary_domains=["womens_rights_protection"] if re.search(r"violence|mehr|maintenance|khula|تشدد", q, re.I) else [],
            jurisdiction=inferred_jur,
            respondent_type="private_individual",
            classification_confidence=None,
            issue_types=["family_law"],
            relevant_authorities=["family-court", "union-council"],
            excluded_domains=["energy_utilities"],
        )

    # 11. Agriculture & Food Safety (before generic Landlord/Tenant)
    if AGRI_FOOD_RE.search(q):
        return ClassificationResult(
            primary_domain="agricultural_food",
            subdomain="agricultural_land_tenancy" if re.search(r"agricultural\s*(?:land|tenancy)|crop\s*share", q, re.I) else "food_safety_adulteration",
            topic="food_safety_and_agricultural_regulation",
            secondary_domains=["consumer_protection", "property_land"],
            jurisdiction=inferred_jur,
            respondent_type="private_company",
            classification_confidence=None,
            relevant_authorities=["punjab-food-authority", "sindh-food-authority"],
            excluded_domains=["family_law"],
        )

    # 12. Contract Breach
    if CONTRACT_CIVIL_RE.search(q) and not IP_RE.search(q) and not CORPORATE_RE.search(q) and not re.search(r"qabza|fard|patwari|evict|kiraya|landlord|tenant", q, re.I):
        return ClassificationResult(
            primary_domain="contract_commercial",
            subdomain="written_oral_agreements",
            topic="contract_act_1872_and_civil_remedies",
            secondary_domains=["civil_law"],
            jurisdiction=inferred_jur,
            respondent_type="private_individual",
            classification_confidence=None,
            relevant_authorities=["civil-court"],
            excluded_domains=["family_law"],
        )

    # 13. Tenancy / Property
    if LANDLORD_TENANT_RE.search(q) or PROPERTY_SALE_RE.search(q):
        return ClassificationResult(
            primary_domain="property_land",
            subdomain="tenancy_rent_eviction" if LANDLORD_TENANT_RE.search(q) else "transfer_registration_mutation",
            topic="tenancy_or_immovable_property_dispute",
            secondary_domains=["contract_commercial", "civil_law"],
            jurisdiction=inferred_jur,
            respondent_type="landlord" if LANDLORD_TENANT_RE.search(q) else "private_individual",
            required_clarifications=[] if inferred_jur else ["Which province or territory is the property situated in (e.g., Punjab, Sindh, KP, ICT)?"],
            classification_confidence=None,
            issue_types=["immovable_property_rights"],
            relevant_authorities=["rent-controller", "board-of-revenue", "civil-court"],
            excluded_domains=["family_law"],
        )

    # 14. Specialized Regulatory Domains (Healthcare, Education, Corporate, Identity, Env, IP)
    if HEALTHCARE_RE.search(q):
        return ClassificationResult(
            primary_domain="healthcare_medical",
            subdomain="medicines_drap_regulation" if re.search(r"drap|medicine|drug|pharmacy|دوائی", q, re.I) else "medical_negligence_quackery",
            topic="healthcare_regulation_and_patient_rights",
            secondary_domains=["consumer_protection"],
            jurisdiction=inferred_jur,
            respondent_type="private_company",
            classification_confidence=None,
            relevant_authorities=["phc", "shcc", "drap"],
            excluded_domains=["family_law"],
        )
    if EDUCATION_RE.search(q):
        return ClassificationResult(
            primary_domain="education_law",
            subdomain="universities_hec_attestation",
            topic="education_institution_and_hec_complaint",
            secondary_domains=["administrative_service_government", "consumer_protection"],
            jurisdiction=inferred_jur,
            respondent_type="educational_institution",
            classification_confidence=None,
            relevant_authorities=["hec", "wafaqi-mohtasib", "provincial-education-dept"],
            excluded_domains=["family_law"],
        )
    if CORPORATE_RE.search(q):
        return ClassificationResult(
            primary_domain="corporate_company",
            subdomain="incorporation_secp",
            topic="secp_corporate_and_company_law",
            secondary_domains=["contract_commercial"],
            jurisdiction=inferred_jur,
            respondent_type="private_company",
            classification_confidence=None,
            relevant_authorities=["secp", "competition-commission"],
            excluded_domains=["family_law"],
        )
    if IDENTITY_IMMIGRATION_RE.search(q):
        return ClassificationResult(
            primary_domain="immigration_nationality_identity",
            subdomain="nadra_cnic_registration" if re.search(r"nadra|cnic|b-?form|frc|shanakhti", q, re.I) else "passports_dgip",
            topic="nadra_or_passport_citizen_services",
            secondary_domains=["administrative_service_government"],
            jurisdiction=inferred_jur,
            respondent_type="govt_department",
            classification_confidence=None,
            relevant_authorities=["nadra", "dgip", "wafaqi-mohtasib"],
            excluded_domains=["family_law"],
        )
    if ENV_RE.search(q):
        return ClassificationResult(
            primary_domain="environmental_law",
            subdomain="air_water_noise_pollution",
            topic="environmental_protection_and_epa_complaints",
            secondary_domains=["local_government", "human_rights"],
            jurisdiction=inferred_jur,
            respondent_type="govt_department",
            classification_confidence=None,
            relevant_authorities=["pak-epa", "provincial-epa"],
            excluded_domains=["family_law"],
        )
    if IP_RE.search(q):
        return ClassificationResult(
            primary_domain="intellectual_property",
            subdomain="trademarks_brands",
            topic="intellectual_property_protection_ipo",
            secondary_domains=["corporate_company", "civil_law"],
            jurisdiction=inferred_jur,
            respondent_type="private_company",
            classification_confidence=None,
            relevant_authorities=["ipo-pakistan", "ip-tribunal"],
            excluded_domains=["family_law"],
        )

    # 15. Consumer Protection
    if CONSUMER_RE.search(q):
        return ClassificationResult(
            primary_domain="consumer_protection",
            subdomain="defective_products_services",
            topic="consumer_court_warranty_and_refund",
            secondary_domains=["contract_commercial"],
            jurisdiction=inferred_jur,
            respondent_type="private_company",
            classification_confidence=None,
            relevant_authorities=["consumer-court", "provincial-consumer-council"],
            excluded_domains=["family_law"],
        )

    # 16. Explicit Constitutional Articles
    if CONSTITUTION_ADMIN_RE.search(q):
        return ClassificationResult(
            primary_domain="constitutional_public",
            subdomain="fundamental_rights" if re.search(r"article|constitution|privacy|phone|equality|19a|search|آرٹیکل", q, re.I) else "administrative_law",
            topic="constitutional_safeguards_or_ombudsman",
            secondary_domains=["administrative_service_government", "human_rights", "criminal_law"],
            jurisdiction=inferred_jur,
            respondent_type="govt_department",
            classification_confidence=None,
            relevant_authorities=["wafaqi-mohtasib", "provincial-ombudsman", "information-commission"],
            excluded_domains=["family_law"],
        )

    # 17. Criminal & Police
    if POLICE_CRIMINAL_RE.search(q):
        return ClassificationResult(
            primary_domain="criminal_law",
            subdomain="fir_investigation_trial" if re.search(r"fir|22-?a|154|thana|police", q, re.I) else "fraud_cheating_forgery",
            topic="criminal_procedure_and_offences",
            secondary_domains=["constitutional_public"] if re.search(r"arrest|detention|habeas|491|phone|search", q, re.I) else [],
            jurisdiction=inferred_jur,
            respondent_type="police_officer" if re.search(r"police|thana|fir|arrest", q, re.I) else "private_individual",
            classification_confidence=None,
            relevant_authorities=["police-complaint-1787", "justice-of-peace-22a"],
            excluded_domains=["family_law"],
        )

    # 18. Civil Suit / Injunction
    if CIVIL_SUIT_RE.search(q):
        return ClassificationResult(
            primary_domain="civil_law",
            subdomain="injunctions_stay_orders" if re.search(r"injunction|stay\s*order", q, re.I) else "civil_disputes",
            topic="cpc_civil_remedies_and_limitation",
            secondary_domains=["contract_commercial"],
            jurisdiction=inferred_jur,
            respondent_type="private_individual",
            classification_confidence=None,
            issue_types=["civil_suit_or_injunction"],
            relevant_authorities=["civil-court"],
            excluded_domains=["family_law"],
        )

    # 19. Administrative / Civil Service / Ombudsmen
    if ADMIN_SERVICE_RE.search(q):
        return ClassificationResult(
            primary_domain="administrative_service_government",
            subdomain="civil_servants_service_rules" if re.search(r"civil\s*servants?|service\s*tribunal|pension|سرکاری\s*ملازم|پینشن", q, re.I) else "ombudsmen_rti_tribunals",
            topic="administrative_maladministration_or_service_law",
            secondary_domains=["constitutional_public"],
            jurisdiction=inferred_jur,
            respondent_type="govt_department",
            classification_confidence=None,
            relevant_authorities=["wafaqi-mohtasib", "provincial-ombudsman", "service-tribunal"],
            excluded_domains=["family_law"],
        )

    # Honest fallback: Do NOT force unrelated domains (especially NOT family_law!)
    return ClassificationResult(
        primary_domain="constitutional_public",
        subdomain="general_legal_inquiry",
        topic="unclassified_requires_clarification",
        secondary_domains=[],
        jurisdiction=inferred_jur,
        respondent_type=None,
        required_clarifications=[
            "Please specify the exact issue (e.g., gas/electricity utility, employment, property/tenancy, banking, cybercrime, or family law) and your province."
        ],
        classification_confidence=None,
        issue_types=["clarification_required"],
        relevant_authorities=[],
        excluded_domains=["family_law"],
    )
