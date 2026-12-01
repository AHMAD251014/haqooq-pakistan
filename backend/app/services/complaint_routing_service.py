import re
from typing import List, Optional, Tuple
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.legal.legal_rules import detect_emergency
from app.models.authority import ComplaintAuthority
from app.models.authority_contact import AuthorityCategoryMap, AuthorityJurisdiction
from app.models.complaint_rule import ComplaintRule


CATEGORY_PATTERNS: list[tuple[str, str, list[re.Pattern]]] = [
    (
        "child_protection",
        "private_individual",
        [
            re.compile(
                r"\b(missing\s+(?:a\s+)?(?:child|kid|son|daughter|boy|girl|minor)|"
                r"(?:child|kid|son|daughter|boy|girl|minor)\s+(?:is|was|has\s+been|went)?\s*missing|"
                r"child\s+abuse|child\s+labou?r|zarra|abducted\s+child)\b",
                re.I,
            ),
            re.compile(r"(گمشدہ بچ|بچہ گم|بچی گم|چائلڈ|bacha\s+gum)", re.I),
        ],
    ),
    (
        "cybercrime",
        "online_platform",
        [
            re.compile(
                r"\b(cyber|cybercrime|nccia|peca|blackmail|extortion|fake\s+account|fake\s+profile|"
                r"impersonation|hacked|whatsapp|instagram|facebook|online\s+harassment)\b",
                re.I,
            ),
            re.compile(r"(سائبر|بلیک میل|ہیک|جعلی اکاؤنٹ|account\s+hack)", re.I),
        ],
    ),
    (
        "police_law_enforcement",
        "police_officer",
        [
            re.compile(r"\b(fir|thana|police|sho|constable|police\s+misconduct|illegal\s+detention|custodial)\b", re.I),
            re.compile(r"(ایف آئی آر|تھانہ|پولیس|thanedar)", re.I),
        ],
    ),
    (
        "banking_finance",
        "bank_financial",
        [
            re.compile(r"\b(bank|atm|sbp|sunwai|mohtasib|unauthorized\s+deduction|easypaisa|jazzcash|ibft)\b", re.I),
            re.compile(r"(بینک|کٹوتی|اسٹیٹ بینک|paise\s+kat)", re.I),
        ],
    ),
    (
        "electricity_power",
        "utility_company",
        [
            re.compile(r"\b(electricity|nepra|disco|lesco|iesco|fesco|mepco|gepco|pesco|k-electric|wapda|overbilling|meter)\b", re.I),
            re.compile(r"(بجلی|نیپرا|لیسکو|bijli)", re.I),
        ],
    ),
    (
        "gas_petroleum",
        "utility_company",
        [
            re.compile(r"\b(gas|ogra|sngpl|ssgc|sui\s+gas|gas\s+bill|low\s+gas\s+pressure)\b", re.I),
        ],
    ),
    (
        "telecom_internet",
        "utility_company",
        [
            re.compile(r"\b(pta|sim|mobile\s+network|ptcl|broadband|spam\s+call|jazz|zong|telenor|ufone)\b", re.I),
        ],
    ),
    (
        "workplace_harassment",
        "employer",
        [
            re.compile(r"\b(workplace\s+harassment|fospah|sexual\w*\s+harass\w*|harass\w*.*workplace|office\s+harassment)\b", re.I),
        ],
    ),
    (
        "employment_labour",
        "employer",
        [
            re.compile(r"\b(salary|unpaid\s+salary|wages|fired|employer|labour|labor|eobi|pension|tankhwah)\b", re.I),
        ],
    ),
    (
        "corruption_misconduct",
        "govt_employee",
        [
            re.compile(r"\b(bribe|bribery|rishwat|corruption|nab|anti-corruption|kickback|embezzlement)\b", re.I),
        ],
    ),
    (
        "healthcare_hospitals",
        "private_company",
        [
            re.compile(r"\b(hospital|clinic|doctor|medical\s+negligence|quack|phc|shcc|drap|medicine|counterfeit\s+drug|pharmacy)\b", re.I),
        ],
    ),
    (
        "consumer_complaints",
        "private_company",
        [
            re.compile(r"\b(defective\s+product|warranty|refund|consumer\s+court|overcharged|shopkeeper)\b", re.I),
        ],
    ),
    (
        "education_universities",
        "educational_institution",
        [
            re.compile(r"\b(university|hec|degree|attestation|college|school|exam\s+board)\b", re.I),
        ],
    ),
    (
        "property_land",
        "landlord",
        [
            re.compile(r"\b(landlord|tenant|security\s+deposit|rent|eviction|patwari|mutation|inteqal|qabza)\b", re.I),
        ],
    ),
    (
        "tax_revenue",
        "govt_department",
        [
            re.compile(r"\b(fbr|income\s+tax|sales\s+tax|tax\s+refund|customs)\b", re.I),
        ],
    ),
    (
        "immigration_passport_id",
        "govt_department",
        [
            re.compile(r"\b(nadra|cnic|b-form|passport|dgip|nicop)\b", re.I),
        ],
    ),
    (
        "environment",
        "private_company",
        [
            re.compile(r"\b(pollution|industrial\s+smoke|toxic\s+waste|epa|air\s+pollution)\b", re.I),
        ],
    ),
    (
        "water_sanitation_municipal",
        "govt_department",
        [
            re.compile(r"\b(water\s+supply|sewerage|sewage|garbage|sanitation|wasa|municipal)\b", re.I),
        ],
    ),
    (
        "government_departments",
        "govt_department",
        [
            re.compile(r"\b(government\s+department|provincial\s+department|ombudsman|mohtasib|citizen\s+portal|maladministration)\b", re.I),
        ],
    ),
    (
        "human_rights",
        "govt_department",
        [
            re.compile(r"\b(human\s+rights|nchr|mohr|fundamental\s+rights|enforced\s+disappearance)\b", re.I),
        ],
    ),
]


def classify_problem(problem_text: str, explicit_category: Optional[str] = None) -> Tuple[Optional[str], Optional[str]]:
    if explicit_category and explicit_category != "all":
        return explicit_category, None
    clean = (problem_text or "").strip()
    if not clean:
        return None, None

    # Disambiguate explicit bribery over land/department words
    if re.search(r"\b(bribe|bribery|rishwat|corruption|kickback|embezzlement)\b|(رشوت|کرپشن)", clean, re.I) and not re.search(
        r"\b(police|thana|fir)\b", clean, re.I
    ):
        return "corruption_misconduct", "govt_employee"

    for cat_id, resp_type, patterns in CATEGORY_PATTERNS:
        if any(p.search(clean) for p in patterns):
            return cat_id, resp_type
    return None, None


def match_complaint_authorities(
    db: Session,
    *,
    problem_text: str = "",
    category: Optional[str] = None,
    jurisdiction: str = "all",
    respondent_type: Optional[str] = None,
) -> dict:
    detected_cat, suggested_resp = classify_problem(problem_text, category)
    is_emergency = detect_emergency(problem_text, detected_cat)

    if not detected_cat:
        return {
            "detected_category": None,
            "suggested_respondent": respondent_type or suggested_resp,
            "is_emergency": is_emergency,
            "emergency_guidance": "Call 15 (Police) or 1099 (Human Rights) immediately if anyone is in danger."
            if is_emergency
            else None,
            "requires_clarification": True,
            "clarification_question": "Please select a complaint category or add more detail about the issue and organization.",
            "matches": [],
        }

    # Query verified complaint routing rules constrained by jurisdiction and category
    rule_stmt = (
        select(ComplaintRule, ComplaintAuthority)
        .join(ComplaintAuthority, ComplaintRule.authority_id == ComplaintAuthority.id)
        .where(ComplaintRule.category_id == detected_cat)
        .where(ComplaintAuthority.is_active.is_(True))
    )
    rows = db.execute(rule_stmt).all()

    # Fallback to category+jurisdiction mappings if explicit rules are absent
    matches: List[dict] = []
    seen_ids: set[str] = set()
    is_province = jurisdiction not in ("all", "federal", "ict")
    federal_hint = bool(re.search(r"\b(federal|nadra|passport|fbr|ministry|hec|nepra|ogra|pta|sbp)\b", problem_text, re.I))
    medicine_hint = bool(re.search(r"\b(medicine|drug|tablet|syrup|pharmacy|counterfeit|drap)\b", problem_text, re.I))

    def _allowed(auth: ComplaintAuthority) -> bool:
        auth_jurs = {j.jurisdiction_id for j in auth.jurisdictions}
        if jurisdiction != "all" and jurisdiction not in auth_jurs and "federal" not in auth_jurs:
            return False
        # Cybercrime MUST go to NCCIA, never FIA by default
        if detected_cat == "cybercrime" and auth.slug == "fia-federal":
            return False
        # Provincial government issues in a province MUST NOT go to Wafaqi Mohtasib unless federal entity
        if is_province and not federal_hint and detected_cat in ("government_departments", "other_government") and auth.slug == "wafaqi-mohtasib":
            return False
        # Healthcare: medicine -> DRAP primary; hospital negligence -> provincial commissions
        if detected_cat == "healthcare_hospitals" and not medicine_hint and auth.slug == "drap":
            return False
        return True

    for rule, auth in rows:
        if rule.jurisdiction_id and jurisdiction != "all" and rule.jurisdiction_id != jurisdiction:
            continue
        if not _allowed(auth) or auth.id in seen_ids:
            continue
        seen_ids.add(auth.id)
        matches.append(
            {
                "authority": auth,
                "rank": rule.rank_role,
                "score": 100 - rule.priority,
                "reason": rule.rule_explanation,
                "prior_steps": [rule.prior_complaint_requirements] if rule.prior_complaint_requirements else [],
                "official_sources": [s.official_url for s in auth.official_sources],
            }
        )

    if not matches:
        cat_stmt = (
            select(ComplaintAuthority)
            .join(AuthorityCategoryMap)
            .where(AuthorityCategoryMap.category_id == detected_cat)
            .where(ComplaintAuthority.is_active.is_(True))
        )
        if jurisdiction != "all":
            cat_stmt = cat_stmt.join(AuthorityJurisdiction).where(AuthorityJurisdiction.jurisdiction_id == jurisdiction)
        for idx, auth in enumerate(db.scalars(cat_stmt.distinct()).all()):
            if not _allowed(auth) or auth.id in seen_ids:
                continue
            seen_ids.add(auth.id)
            matches.append(
                {
                    "authority": auth,
                    "rank": "primary" if idx == 0 else "secondary",
                    "score": 80 - idx * 10,
                    "reason": f"Mapped official forum for {detected_cat.replace('_', ' ')}.",
                    "prior_steps": [],
                    "official_sources": [s.official_url for s in auth.official_sources],
                }
            )

    matches.sort(key=lambda m: m["score"], reverse=True)
    return {
        "detected_category": detected_cat,
        "suggested_respondent": respondent_type or suggested_resp,
        "is_emergency": is_emergency,
        "emergency_guidance": "Call 15 (Police) or 1099 (Human Rights) immediately if anyone is in danger."
        if is_emergency
        else None,
        "requires_clarification": jurisdiction == "all",
        "clarification_question": "Select a province or ICT to narrow down regional authorities." if jurisdiction == "all" else None,
        "matches": matches,
    }
