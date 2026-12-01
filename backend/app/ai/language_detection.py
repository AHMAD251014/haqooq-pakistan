import re
from typing import Tuple

SINDHI_CHARS = re.compile(r"[ٽٺٻڀڄڇڊڌڏڍڙڦڪڳڱڻ۾]")
SINDHI_HINTS = re.compile(r"(?:^|\s)(منهنجو|توهان|توهانجو|آهي|آهن|سگهي|جيڪڏهن|هتي|رهي)(?=\s|$|[؟.!،])")
PASHTO_CHARS = re.compile(r"[ټڅځډږښګڼېۍ]")
PASHTO_HINTS = re.compile(r"(?:^|\s)(زه|یم|تاسو|زموږ|ستاسو|کې|درولی|غواړم|کولی)(?=\s|$|[؟.!،])")
ARABIC_SCRIPT = re.compile(r"[\u0600-\u06FF]")
PUNJABI_SHAHMUKHI_HINTS = re.compile(r"(تہاڈے|مینوں|کیہ|کر سکدا|سانبھ|اوہنوں|تسیں|سکدی اے|ساڈا)")
ROMAN_URDU_HINTS = re.compile(
    r"\b(kya|kaise|mera|meri|mujhe|nahi|karun|karna|chahta|wala|thana|paise|tankhwah|kiraya|makan|malik|shanakhti|ghar|bacha|gum|rishwat|dhamki|rok|sakta|hain|hai|hoon)\b",
    re.I,
)
ROMAN_PUNJABI_HINTS = re.compile(r"\b(tuhada|mainu|kiwen|sada|assi|tussi|karo|nal)\b", re.I)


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
    if re.search(r"phone|mobile|فون|موبائل|موبایل", text, re.I):
        expansions.append("phone search privacy dignity police")
    if re.search(r"police|thana|thanedar|fir|پولیس|تھانہ|پوليس", text, re.I):
        expansions.append("police arrest detention fir 154 22-a")
    if re.search(r"salary|wage|tankhwah|pagar|employer|تنخواہ|پگهار|معاش", text, re.I):
        expansions.append("salary wage employer labour")
    if re.search(r"cyber|blackmail|hacked|whatsapp|facebook|instagram|بلیک میل|ہیک|سائبر", text, re.I):
        expansions.append("cybercrime peca nccia blackmail hacked online")
    if re.search(r"harass|workplace|office|boss|ہراسانی|دفتر", text, re.I):
        expansions.append("workplace harassment fospah ombudsperson")
    if re.search(r"landlord|tenant|kiraya|makan|deposit|evict|کرایہ|مکان|مسواڙ", text, re.I):
        expansions.append("landlord tenant rent deposit eviction")

    normalized = f"{text.strip()} {' '.join(expansions)}".strip() if expansions else text.strip()
    return detected, normalized
