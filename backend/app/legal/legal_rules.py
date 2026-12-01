import re

EMERGENCY_PATTERNS = [
    re.compile(
        r"\b(missing\s+(?:a\s+)?(?:child|kid|son|daughter|boy|girl|minor)|"
        r"(?:child|kid|son|daughter|boy|girl|minor)\s+(?:is|was|has\s+been|went)?\s*missing|"
        r"abducted|kidnap|kidnapped|child\s+abuse|sexual\s+assault|rape|"
        r"domestic\s+violence\s+beating|being\s+attacked|active\s+threat|kill\s+me|"
        r"murder\s+threat|unlawful\s+confinement|locked\s+up|immediate\s+danger)\b",
        re.I,
    ),
    re.compile(r"(گمشدہ بچ|بچہ گم|بچی گم|اغوا|جان کو خطرہ|فوری خطرہ|قتل کی دھمکی|ہنگامی)"),
    re.compile(r"(گم ٿيل ٻار|فوري خطرو|تشدد)"),
    re.compile(r"(ورک شوی ماشوم|تښتول|فوري خطر)"),
    re.compile(r"\b(bacha\s+gum|bachi\s+gum|aghwa|jaan\s+ka\s+khatra|fori\s+khatra)\b", re.I),
]


def detect_emergency(text: str, category: str | None = None) -> bool:
    if category == "child_protection":
        return True
    return any(p.search(text or "") for p in EMERGENCY_PATTERNS)
