import re
from typing import Tuple

SINDHI_CHARS = re.compile(r"[ٽٺٻڀڄڇڊڌڏڍڙڦڪڳڱڻ۾]")
SINDHI_HINTS = re.compile(r"(?:^|\s)(منهنجو|توهان|توهانجو|آهي|آهن|سگهي|جيڪڏهن|هتي|رهي)(?=\s|$|[؟.!،])")
PASHTO_CHARS = re.compile(r"[ټڅځډږښګڼېۍ]")
PASHTO_HINTS = re.compile(r"(?:^|\s)(زه|یم|تاسو|زموږ|ستاسو|کې|درولی|غواړم|کولی)(?=\s|$|[؟.!،])")
ARABIC_SCRIPT = re.compile(r"[\u0600-\u06FF]")
PUNJABI_SHAHMUKHI_HINTS = re.compile(r"(تہاڈے|مینوں|کیہ|کر سکدا|سانبھ|اوہنوں|تسیں|سکدی اے|ساڈا)")
ROMAN_URDU_HINTS = re.compile(
    r"\b(kya|kaise|mera|meri|mujhe|nahi|karun|karna|chahta|wala|thana|paise|tankhwah|kiraya|makan|malik|shanakhti|ghar|bacha|gum|rishwat|dhamki|rok|sakta|hain|hai|hoon|kis|kiska|kiski|bijli|wirasat|talaq|nikah|cheque)\b",
    re.I,
)
ROMAN_PUNJABI_HINTS = re.compile(r"\b(tuhada|mainu|kiwen|sada|assi|tussi|karo|nal|kiwein)\b", re.I)


def detect_input_language(text: str, explicit: str = "auto") -> str:
    if explicit and explicit != "auto":
        return explicit
    clean = (text or "").strip()
    if SINDHI_CHARS.search(clean) or SINDHI_HINTS.search(clean):
        return "sd"
    if PASHTO_CHARS.search(clean):
        return "ps"
    if ARABIC_SCRIPT.search(clean):
        if PASHTO_HINTS.search(clean):
            return "ps"
        if PUNJABI_SHAHMUKHI_HINTS.search(clean):
            return "pa"
        if re.search(r"[A-Za-z]{3,}", clean):
            return "mixed"
        return "ur"
    if ROMAN_PUNJABI_HINTS.search(clean):
        return "roman_pa"
    if ROMAN_URDU_HINTS.search(clean):
        return "roman_ur"
    return "en"


def normalize_for_retrieval(text: str, explicit_input_lang: str = "auto") -> Tuple[str, str]:
    detected = detect_input_language(text, explicit_input_lang)
    expansions: list[str] = []

    if re.search(r"gas|sui\s*gas|ssgc|sngpl|ogra|lpg|cng|گیس|سوئی\s*گیس|اوگرا|گئس|ګاز", text, re.I):
        expansions.append("ogra ordinance 2002 ssgc sngpl gas meter ownership connection transfer")
    if re.search(r"electricity|electric\s*meter|nepra|k-?electric|lesco|iesco|wapda|bijli|بجلی|نیپرا|بجلي|برېښنا", text, re.I):
        expansions.append("nepra electricity consumer service manual electric meter overbilling")
    if re.search(r"bank|atm|sbp|sunwai|banking\s*mohtasib|ibft|raast|بینک|اے\s*ٹی\s*ایم|بئنڪ", text, re.I):
        expansions.append("banking companies ordinance 1962 45 day sbp sunwai banking mohtasib")
    if re.search(r"phone|mobile|فون|موبائل|موبایل|تلاشی", text, re.I):
        expansions.append("phone search privacy dignity police article 14")
    if re.search(r"police|thana|thanedar|fir|پولیس|تھانہ|پوليس|تاڼه", text, re.I):
        expansions.append("police arrest detention fir 154 22-a")
    if re.search(r"salary|wage|tankhwah|pagar|employer|تنخواہ|پگهار|معاش|اجرت", text, re.I):
        expansions.append("salary wage employer labour")
    if re.search(r"cyber|blackmail|hacked|whatsapp|facebook|instagram|بلیک میل|ہیک|سائبر|بليڪ ميل", text, re.I):
        expansions.append("cybercrime peca nccia 1991 blackmail hacked online")
    if re.search(r"pta|sim|dirbs|ptcl|broadband|پی\s*ٹی\s*اے|سم", text, re.I):
        expansions.append("pta telecommunication act 1996 sim dirbs broadband")
    if re.search(r"harass|workplace|office|boss|ہراسانی|دفتر|هراساني|ځورونه", text, re.I):
        expansions.append("workplace harassment fospah ombudsperson")
    if re.search(r"landlord|tenant|kiraya|makan|deposit|evict|کرایہ|مکان|مسواڙ", text, re.I):
        expansions.append("landlord tenant rent deposit eviction")
    if re.search(r"wirasat|inheritance|succession|deceased|father\s*died|وراثت|فوت|جانشینی", text, re.I):
        expansions.append("inheritance wirasat succession certificate nadra 498-a")
    if re.search(r"nikah|talaq|khula|mehr|maintenance|custody|نکاح|طلاق|خلع|حق\s*مہر", text, re.I):
        expansions.append("mflo 1961 family court haq mehr khula talaq")
    if re.search(r"missing\s*child|bacha\s*gum|zainab\s*alert|گمشدہ\s*بچہ|بچہ\s*گم", text, re.I):
        expansions.append("zainab alert act 2020 missing child zarra juvenile justice")
    if re.search(r"nadra|cnic|b-?form|passport|dgip|نادرا|شناختی\s*کارڈ|پاسپورٹ", text, re.I):
        expansions.append("nadra ordinance 2000 cnic passport act 1974 wafaqi mohtasib")
    if re.search(r"fbr|income\s*tax|sales\s*tax|tax\s*refund|fto|ٹیکس|ایف\s*بی\s*آر", text, re.I):
        expansions.append("income tax ordinance 2001 fbr federal tax ombudsman")
    if re.search(r"drap|hospital|medical\s*negligence|quack|phc|shcc|medicine|ہسپتال|دوائی", text, re.I):
        expansions.append("drap act 2012 healthcare commission phc shcc")

    normalized = f"{text.strip()} {' '.join(expansions)}".strip() if expansions else text.strip()
    return detected, normalized
