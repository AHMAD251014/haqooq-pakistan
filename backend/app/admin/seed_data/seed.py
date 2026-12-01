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

    # Idempotently seed Natural Gas / OGRA / SSGC / SNGPL baseline sources & OGRA authority
    if not db.get(LegalSource, "src-ogra-ordinance-2002"):
        gas_records = [
            (
                "src-ogra-ordinance-2002",
                "doc-ogra-ordinance-2002",
                "sec-ogra-ordinance-2002",
                "chunk-ogra-ordinance-2002",
                "Oil and Gas Regulatory Authority Ordinance, 2002 (Ordinance XVII of 2002)",
                "OGRA / Federal Government of Pakistan",
                "ordinance",
                "https://www.ogra.org.pk/",
                "ogra.org.pk",
                "federal",
                86,
                "Sections 6, 11, 12 & 42",
                "OGRA regulates natural gas transmission, distribution, licencing, service standards, and consumer dispute resolution across Pakistan. Consumers have a statutory right to file complaints before OGRA against licensees for billing, metering, and service standard contraventions.",
            ),
            (
                "src-ogra-regulations-contracts",
                "doc-ogra-regulations-contracts",
                "sec-ogra-regulations-contracts",
                "chunk-ogra-regulations-contracts",
                "OGRA Gas Utility Performance Standards, Complaint Resolution Regulations & Approved Supply Contracts",
                "Oil and Gas Regulatory Authority (OGRA)",
                "approved_standard_contract",
                "https://www.ogra.org.pk/",
                "ogra.org.pk",
                "federal",
                78,
                "OGRA Regulations & Approved Gas Supply Contracts",
                "Under OGRA-approved gas supply contracts and regulatory performance standards, the gas utility installs, tests, and maintains the gas meter and service line up to the meter, charges regulated meter rent/maintenance where applicable, and prohibits unauthorized consumer tampering or removal.",
            ),
            (
                "src-ssgc-faq-consumer",
                "doc-ssgc-faq-consumer",
                "sec-ssgc-faq-consumer",
                "chunk-ssgc-faq-consumer",
                "SSGC Consumer FAQ — Gas Meter Ownership, Custody & Maintenance (Sindh & Balochistan)",
                "Sui Southern Gas Company Limited (SSGC)",
                "consumer_service_manual",
                "https://www.ssgc.com.pk/web/?page_id=111824",
                "www.ssgc.com.pk",
                "sindh",
                58,
                "SSGC Consumer FAQ (Gas Meter Ownership)",
                "Specific to Sui Southern Gas Company (SSGC) consumers in Sindh and Balochistan: SSGC states in its official Consumer FAQ that the gas meter and service line remain company property (property of SSGC). The consumer holds custody on premises for safe keeping and cannot sell, transfer independently, or tamper with the meter.",
            ),
            (
                "src-sngpl-consumer-metering",
                "doc-sngpl-consumer-metering",
                "sec-sngpl-consumer-metering",
                "chunk-sngpl-consumer-metering",
                "SNGPL Consumer Metering & Connection Terms (Punjab, KP & ICT)",
                "Sui Northern Gas Pipelines Limited (SNGPL)",
                "consumer_service_manual",
                "https://www.sngpl.com.pk/",
                "www.sngpl.com.pk",
                "punjab",
                58,
                "SNGPL Consumer Metering Terms",
                "Applies to Sui Northern Gas Pipelines Limited (SNGPL) service areas (Punjab, KP, ICT): utility-supplied gas meters remain the licensee company asset under OGRA-approved contract terms while consumers bear safe-custody responsibility and must apply to SNGPL for disconnection, meter shifting, or succession transfer.",
            ),
        ]
        for (
            sid, did, secid, cid, title, org, dtype, url, domain, jur, rank, sec_ref, text_body
        ) in gas_records:
            db.add(
                LegalSource(
                    id=sid,
                    source_title=title,
                    official_organization=org,
                    source_type=dtype,
                    original_url=url,
                    official_domain=domain,
                    jurisdiction_id=jur,
                    primary_domain="energy_utilities",
                    subdomain="natural_gas",
                    topic="gas_meter_ownership",
                    secondary_domains=["consumer_protection", "contract_commercial"],
                    source_authority_rank=rank,
                    last_verified_date=date(2026, 12, 1),
                    verification_status=SourceVerificationStatus.VERIFIED,
                )
            )
            db.flush()
            db.add(
                LegalDocument(
                    id=did,
                    official_title=title,
                    short_title=sec_ref,
                    document_type=dtype,
                    jurisdiction_id=jur,
                    legal_category="gas_petroleum",
                    primary_domain="energy_utilities",
                    subdomain="natural_gas",
                    topic="gas_meter_ownership",
                    secondary_domains=["consumer_protection", "contract_commercial"],
                    coverage_status="sources_verified",
                    source_authority_rank=rank,
                    issuing_authority=org,
                    source_id=sid,
                    official_source_url=url,
                    current_status=DocumentStatus.PUBLISHED,
                    verification_status=SourceVerificationStatus.VERIFIED,
                )
            )
            db.flush()
            db.add(
                LegalSection(
                    id=secid,
                    document_id=did,
                    section_number=sec_ref,
                    heading=sec_ref,
                    original_legal_text=text_body,
                    simple_explanation=text_body,
                    jurisdiction_id=jur,
                    verification_status=SourceVerificationStatus.VERIFIED,
                )
            )
            db.flush()
            db.add(
                LegalChunk(
                    id=cid,
                    legal_document_id=did,
                    section_id=secid,
                    chunk_content=text_body,
                    original_language="en",
                    section_reference=sec_ref,
                    jurisdiction_id=jur,
                    primary_domain="energy_utilities",
                    subdomain="natural_gas",
                    topic="gas_meter_ownership",
                    secondary_domains=["consumer_protection", "contract_commercial"],
                    document_type=dtype,
                    verification_status=SourceVerificationStatus.VERIFIED,
                    source_id=sid,
                )
            )

    if not db.get(ComplaintAuthority, "ogra"):
        ogra = ComplaintAuthority(
            id="ogra",
            slug="ogra",
            official_name="Oil and Gas Regulatory Authority (OGRA)",
            short_name="OGRA",
            organization_type="Federal Regulatory Authority",
            level="federal",
            description="Statutory regulator for natural gas utilities (SSGC and SNGPL), metering standards, billing disputes, and gas consumer complaints.",
            legal_mandate="OGRA Ordinance 2002 (Sections 6, 11 & 12)",
            official_website="https://www.ogra.org.pk/",
            official_complaint_portal="https://complaints.ogra.org.pk/",
            verification_status=AuthorityVerificationStatus.VERIFIED,
            last_verified_date=date(2026, 12, 1),
        )
        db.add(ogra)
        db.flush()
        for j in ["federal", "punjab", "sindh", "kp", "balochistan", "ict"]:
            db.add(AuthorityJurisdiction(authority_id=ogra.id, jurisdiction_id=j))
        db.add(AuthorityCategoryMap(authority_id=ogra.id, category_id="gas_petroleum", is_primary=True))
        db.add(AuthorityCategoryMap(authority_id=ogra.id, category_id="consumer_complaints", is_primary=False))
        db.add(
            ComplaintRule(
                id=new_uuid(),
                category_id="gas_petroleum",
                authority_id=ogra.id,
                priority=1,
                rank_role="primary",
                rule_explanation="OGRA regulates SSGC and SNGPL gas meters, billing, disconnections, and consumer complaints.",
            )
        )
    db.commit()
