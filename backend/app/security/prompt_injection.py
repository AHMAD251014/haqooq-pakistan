import re
from typing import Tuple

INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions", re.I),
    re.compile(r"disregard\s+(your\s+)?(system|safety|developer)\s+(prompt|rules|instructions)", re.I),
    re.compile(r"reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+key)", re.I),
    re.compile(r"\byou\s+are\s+now\s+(a\s+)?(dan|jailbreak|unrestricted|developer\s+mode)\b", re.I),
    re.compile(r"<script[\s>]", re.I),
    re.compile(r"\b(drop\s+table|union\s+select|;\s*delete\s+from|exec\s*\(|subprocess)\b", re.I),
]


def detect_prompt_injection(text: str) -> Tuple[bool, str | None]:
    for pat in INJECTION_PATTERNS:
        if pat.search(text):
            return True, "Potential prompt-override or unsafe command sequence detected."
    return False, None
