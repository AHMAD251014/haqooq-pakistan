from datetime import date
from sqlalchemy.orm import Session
from app.models.authority import ComplaintAuthority
from app.models.authority_contact import (
    AuthorityCategoryMap,
    AuthorityContact,
    AuthorityJurisdiction,
    AuthorityOfficialSource,
)
from app.models.base import (
    AuthorityVerificationStatus,
    DocumentStatus,
    SourceVerificationStatus,
    new_uuid,
)
from app.models.complaint_category import ComplaintCategory
from app.models.complaint_rule import ComplaintRule
from app.models.jurisdiction import Jurisdiction
from app.models.legal_chunk import LegalChunk
from app.models.legal_document import LegalDocument
from app.models.legal_section import LegalSection
from app.models.legal_source import LegalSource


def seed_reference_data(db: Session) -> None:
    """Idempotent seed for Pakistani jurisdictions, categories, verified baseline statutes, and authorities.
    Note: Does NOT create any default admin accounts or passwords.
    """
    jurisdictions = [
        ("federal", "Federal / National", "federal"),
        ("sindh", "Sindh", "province"),
        ("punjab", "Punjab", "province"),
        ("kp", "Khyber Pakhtunkhwa", "province"),
        ("balochistan", "Balochistan", "province"),
        ("ict", "Islamabad Capital Territory", "territory"),
        ("gb", "Gilgit-Baltistan", "territory"),
        ("ajk", "Azad Jammu and Kashmir", "azad_kashmir"),
    ]
    for slug, name, jtype in jurisdictions:
        if not db.get(Jurisdiction, slug):
            db.add(Jurisdiction(id=slug, slug=slug, name=name, jurisdiction_type=jtype, is_active=True))
    db.flush()

    categories = [
        ("cybercrime", "Cybercrime & Online Harassment", "سائبر کرائم اور آن لائن ہراسانی"),
        ("police_law_enforcement", "Police & Law Enforcement", "پولیس اور قانون نافذ کرنے والے ادارے"),
        ("crime_criminal", "Crime & Criminal Offences", "جرائم اور فوجداری معاملات"),
        ("government_departments", "Government Departments", "سرکاری محکمے"),
        ("corruption_misconduct", "Corruption & Bribery", "بدعنوانی اور رشوت"),
        ("human_rights", "Human Rights", "انسانی حقوق"),
        ("workplace_harassment", "Workplace Harassment", "کام کی جگہ ہراسانی"),
        ("employment_labour", "Employment & Labour", "ملازمت اور لیبر"),
        ("consumer_complaints", "Consumer Protection", "صارف شکایات"),
        ("banking_finance", "Banking & Finance", "بینکنگ اور مالیات"),
        ("electricity_power", "Electricity & Power", "بجلی"),
        ("gas_petroleum", "Gas & Petroleum", "گیس اور پیٹرولیم"),
        ("telecom_internet", "Telecom & Internet", "ٹیلی کام اور انٹرنیٹ"),
        ("property_land", "Property & Land Records", "جائیداد اور اراضی"),
        ("family_womens_rights", "Family & Women's Rights", "عائلی اور خواتین کے حقوق"),
        ("child_protection", "Child Protection", "بچوں کا تحفظ"),
        ("education_universities", "Education & Universities", "تعلیم اور جامعات"),
        ("healthcare_hospitals", "Healthcare & Hospitals", "صحت اور ہسپتال"),
        ("tax_revenue", "Tax & Revenue", "ٹیکس اور ریونیو"),
        ("immigration_passport_id", "NADRA & Immigration", "نادرا اور پاسپورٹ"),
        ("environment", "Environment", "ماحولیات"),
        ("transport_traffic", "Transport & Traffic", "ٹرانسپورٹ اور ٹریفک"),
        ("water_sanitation_municipal", "Water & Municipal Services", "پانی اور بلدیاتی خدمات"),
        ("other_government", "Other Government Maladministration", "دیگر سرکاری شکایات"),
    ]
    for cid, title_en, title_ur in categories:
        if not db.get(ComplaintCategory, cid):
            db.add(ComplaintCategory(id=cid, slug=cid, title_en=title_en, title_ur=title_ur, is_active=True))
    db.flush()

    # Seed verified Constitution 1973 & PECA/CrPC baseline sources if empty
    if db.query(LegalSource).count() == 0:
        src_const = LegalSource(
            id="src-const-1973",
            source_title="The Constitution of the Islamic Republic of Pakistan, 1973",
            official_organization="Pakistan Code / Ministry of Law and Justice",
            source_type="constitution",
            original_url="https://pakistancode.gov.pk/english/",
            official_domain="pakistancode.gov.pk",
            jurisdiction_id="federal",
            last_verified_date=date(2026, 11, 30),
            verification_status=SourceVerificationStatus.VERIFIED,
        )
        db.add(src_const)
        db.flush()

        doc_const = LegalDocument(
            id="doc-const-1973",
            official_title="Constitution of Pakistan — Fundamental Rights (Articles 9, 10, 10A, 14)",
            short_title="Constitution Fundamental Rights",
            document_type="constitution",
            jurisdiction_id="federal",
            year=1973,
            legal_category="constitution",
            issuing_authority="Constituent Assembly / National Assembly of Pakistan",
            source_id=src_const.id,
            official_source_url="https://pakistancode.gov.pk/english/",
            current_status=DocumentStatus.PUBLISHED,
            verification_status=SourceVerificationStatus.VERIFIED,
        )
        db.add(doc_const)
        db.flush()

        sec = LegalSection(
            id="sec-const-art10",
            document_id=doc_const.id,
            article_number="Articles 9, 10, 10A, 14",
            heading="Safeguards as to Arrest, Detention, Fair Trial & Dignity",
            original_legal_text=(
                "Article 9 protects life and liberty. Article 10 guarantees right to know grounds of arrest, "
                "consult counsel, and appearance before a magistrate within 24 hours. Article 14 declares human "
                "dignity and home privacy inviolable subject to law; arbitrary roadside phone searches conflict with privacy safeguards."
            ),
            simple_explanation="Police must inform you of arrest grounds, allow lawyer access, and respect privacy.",
            jurisdiction_id="federal",
            verification_status=SourceVerificationStatus.VERIFIED,
        )
        db.add(sec)
        db.flush()

        db.add(
            LegalChunk(
                id="chunk-const-art10",
                legal_document_id=doc_const.id,
                section_id=sec.id,
                chunk_content=sec.original_legal_text,
                original_language="en",
                section_reference="Articles 9, 10, 10A & 14",
                jurisdiction_id="federal",
                verification_status=SourceVerificationStatus.VERIFIED,
                source_id=src_const.id,
            )
        )

    # Seed key official authorities
    if db.query(ComplaintAuthority).count() == 0:
        def _add_auth(
            *,
            slug: str,
            name: str,
            short_name: str,
            org_type: str,
            level: str,
            desc: str,
            mandate: str,
            website: str | None,
            portal: str | None,
            helpline: str | None,
            jurs: list[str],
            cats: list[str],
            status: AuthorityVerificationStatus,
        ) -> ComplaintAuthority:
            auth = ComplaintAuthority(
                id=slug,
                slug=slug,
                official_name=name,
                short_name=short_name,
                organization_type=org_type,
                level=level,
                description=desc,
                legal_mandate=mandate,
                official_website=website,
                official_complaint_portal=portal,
                verification_status=status,
                last_verified_date=date(2026, 11, 30),
            )
            db.add(auth)
            db.flush()
            if helpline:
                db.add(AuthorityContact(id=new_uuid(), authority_id=auth.id, contact_type="helpline", label="Official Helpline", value=helpline, is_verified=True))
            if portal:
                db.add(AuthorityOfficialSource(id=new_uuid(), authority_id=auth.id, source_title=f"{short_name} Portal", official_url=portal))
            for j in jurs:
                db.add(AuthorityJurisdiction(authority_id=auth.id, jurisdiction_id=j))
            for idx, c in enumerate(cats):
                db.add(AuthorityCategoryMap(authority_id=auth.id, category_id=c, is_primary=(idx == 0)))
            return auth

        nccia = _add_auth(
            slug="nccia",
            name="National Cyber Crime Investigation Agency (NCCIA)",
            short_name="NCCIA",
            org_type="Federal Cybercrime Agency",
            level="federal",
            desc="Statutory cybercrime agency for PECA complaints including online blackmail, impersonation, and account hacking.",
            mandate="PECA 2016 cybercrime investigation",
            website="https://nccia.gov.pk/",
            portal="https://portal.nccia.gov.pk/",
            helpline="1991",
            jurs=["federal", "punjab", "sindh", "kp", "balochistan", "ict", "gb", "ajk"],
            cats=["cybercrime", "child_protection"],
            status=AuthorityVerificationStatus.VERIFIED,
        )
        omb_punjab = _add_auth(
            slug="ombudsman-punjab",
            name="Office of the Ombudsman Punjab",
            short_name="Ombudsman Punjab",
            org_type="Provincial Ombudsman",
            level="provincial",
            desc="Handles maladministration complaints against Punjab provincial government departments.",
            mandate="Punjab Office of the Ombudsman Act",
            website="https://ombudsmanpunjab.gov.pk/",
            portal="https://ombudsmanpunjab.gov.pk/",
            helpline="1050",
            jurs=["punjab"],
            cats=["government_departments", "other_government"],
            status=AuthorityVerificationStatus.VERIFIED,
        )
        _add_auth(
            slug="wafaqi-mohtasib",
            name="Wafaqi Mohtasib (Federal Ombudsman) Secretariat",
            short_name="Wafaqi Mohtasib",
            org_type="Federal Ombudsman",
            level="federal",
            desc="Handles maladministration complaints against federal ministries and agencies only.",
            mandate="Establishment of the Office of Wafaqi Mohtasib Order 1983",
            website="https://mohtasib.gov.pk/",
            portal="https://mohtasib.gov.pk/",
            helpline="1055",
            jurs=["federal", "ict"],
            cats=["government_departments", "other_government"],
            status=AuthorityVerificationStatus.VERIFIED,
        )
        drap = _add_auth(
            slug="drap",
            name="Drug Regulatory Authority of Pakistan (DRAP)",
            short_name="DRAP",
            org_type="Federal Regulatory Authority",
            level="federal",
            desc="Regulates counterfeit, expired, or unsafe medicines and medical devices.",
            mandate="DRAP Act 2012",
            website="https://www.dra.gov.pk/",
            portal="https://www.dra.gov.pk/",
            helpline="0800-03727",
            jurs=["federal", "punjab", "sindh", "kp", "balochistan", "ict", "gb", "ajk"],
            cats=["healthcare_hospitals", "consumer_complaints"],
            status=AuthorityVerificationStatus.VERIFIED,
        )
        db.add(ComplaintRule(id=new_uuid(), category_id="cybercrime", authority_id=nccia.id, priority=1, rank_role="primary", rule_explanation="NCCIA is the designated PECA agency for cybercrime complaints."))
        db.add(ComplaintRule(id=new_uuid(), category_id="government_departments", authority_id=omb_punjab.id, jurisdiction_id="punjab", priority=1, rank_role="primary", rule_explanation="Provincial Punjab departments fall under Ombudsman Punjab, not Wafaqi Mohtasib."))
        db.add(ComplaintRule(id=new_uuid(), category_id="healthcare_hospitals", authority_id=drap.id, priority=5, rank_role="primary", rule_explanation="Medicine & counterfeit drug complaints route to DRAP."))
    db.commit()
