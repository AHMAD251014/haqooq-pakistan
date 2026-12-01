import re
from urllib.parse import urlparse


def sanitize_user_text(value: str, max_length: int = 2000) -> str:
    cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", " ", value)
    return cleaned.strip()[:max_length]


def is_safe_http_url(url: str | None) -> bool:
    if not url:
        return False
    try:
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https"):
            return False
        host = (parsed.hostname or "").lower()
        if not host or host in ("localhost", "127.0.0.1", "0.0.0.0", "169.254.169.254"):
            return False
        if host.startswith("10.") or host.startswith("192.168."):
            return False
        return True
    except Exception:
        return False
