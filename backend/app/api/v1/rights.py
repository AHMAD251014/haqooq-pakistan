from typing import Optional
from fastapi import APIRouter, Query
from app.core.exceptions import NotFoundError

router = APIRouter(prefix="/rights", tags=["rights"])

RIGHTS_CATEGORIES = [
    {"id": "cat-police", "slug": "police-arrest", "title": {"en": "Police & Arrest Rights", "ur": "پولیس اور گرفتاری کے حقوق"}},
    {"id": "cat-cyber", "slug": "cyber-harassment", "title": {"en": "Cybercrime & Online Safety", "ur": "سائبر کرائم اور آن لائن تحفظ"}},
    {"id": "cat-labour", "slug": "work-labour", "title": {"en": "Workplace & Salary Rights", "ur": "ملازمت اور تنخواہ کے حقوق"}},
    {"id": "cat-tenancy", "slug": "housing-tenancy", "title": {"en": "Housing & Tenancy Rights", "ur": "کرایہ داری اور رہائش کے حقوق"}},
]

RIGHTS_TOPICS = [
    {
        "slug": "arrest-and-detention-safeguards",
        "category_slug": "police-arrest",
        "jurisdictions": ["federal", "punjab", "sindh", "kp", "balochistan", "ict", "gb", "ajk"],
        "title": {"en": "Rights During Police Stop, Arrest & Detention", "ur": "پولیس چیکنگ اور گرفتاری کے وقت حقوق"},
        "simple_intro": {"en": "You have the right to know grounds of arrest, consult a lawyer, and appear before a magistrate within 24 hours."},
        "verification_status": "verified",
    },
    {
        "slug": "online-blackmail-and-harassment",
        "category_slug": "cyber-harassment",
        "jurisdictions": ["federal", "punjab", "sindh", "kp", "balochistan", "ict", "gb", "ajk"],
        "title": {"en": "Protection Against Online Blackmail & Impersonation", "ur": "آن لائن بلیک میلنگ اور جعلی اکاؤنٹس سے تحفظ"},
        "simple_intro": {"en": "Report cyber harassment and blackmail to NCCIA (1991 / portal.nccia.gov.pk) with uncropped screenshots and URLs."},
        "verification_status": "verified",
    },
]


@router.get("/categories")
def get_right_categories():
    return {"items": RIGHTS_CATEGORIES}


@router.get("/search")
def search_rights(
    q: str = Query(default=""),
    category: Optional[str] = Query(default=None),
    jurisdiction: Optional[str] = Query(default=None),
):
    ql = q.strip().lower()
    items = [
        item
        for item in RIGHTS_TOPICS
        if (not category or category == "all" or item["category_slug"] == category)
        and (not jurisdiction or jurisdiction == "all" or jurisdiction in item["jurisdictions"])
        and (
            not ql
            or ql in item["title"]["en"].lower()
            or ql in item["simple_intro"]["en"].lower()
        )
    ]
    return {"items": items, "total": len(items)}


@router.get("")
def list_rights(
    category: Optional[str] = Query(default=None),
    jurisdiction: Optional[str] = Query(default=None),
):
    return search_rights(q="", category=category, jurisdiction=jurisdiction)


@router.get("/{slug}")
def get_right_detail(slug: str):
    for item in RIGHTS_TOPICS:
        if item["slug"] == slug:
            return item
    raise NotFoundError("Right topic not found.")
