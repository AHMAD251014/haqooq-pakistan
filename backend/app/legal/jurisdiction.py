from typing import Dict

PAKISTAN_JURISDICTIONS: Dict[str, dict] = {
    "federal": {"name": "Federal / National", "type": "federal"},
    "sindh": {"name": "Sindh", "type": "province"},
    "punjab": {"name": "Punjab", "type": "province"},
    "kp": {"name": "Khyber Pakhtunkhwa", "type": "province"},
    "balochistan": {"name": "Balochistan", "type": "province"},
    "ict": {"name": "Islamabad Capital Territory", "type": "territory"},
    "gb": {"name": "Gilgit-Baltistan", "type": "territory"},
    "ajk": {"name": "Azad Jammu and Kashmir", "type": "azad_kashmir"},
}


def is_valid_jurisdiction(slug: str) -> bool:
    return slug in PAKISTAN_JURISDICTIONS
