import re

CNIC_RE = re.compile(r"\b\d{5}-\d{7}-\d\b")
DIGIT13_RE = re.compile(r"\b\d{13}\b")
PK_PHONE_RE = re.compile(r"\b(?:\+92|0)3\d{2}[- ]?\d{7}\b")
IBAN_RE = re.compile(r"\bPK\d{2}[A-Z]{4}\d{16}\b", re.I)
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


def redact_pii(text: str) -> str:
    if not text:
        return ""
    text = CNIC_RE.sub("[REDACTED_CNIC]", text)
    text = DIGIT13_RE.sub("[REDACTED_ID]", text)
    text = PK_PHONE_RE.sub("[REDACTED_PHONE]", text)
    text = IBAN_RE.sub("[REDACTED_IBAN]", text)
    text = EMAIL_RE.sub("[REDACTED_EMAIL]", text)
    return text
