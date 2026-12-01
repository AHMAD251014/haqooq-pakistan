from datetime import date
from urllib.parse import urlparse
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_admin, require_roles
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.core.security import create_access_token, verify_password
from app.legal.source_registry import is_allowlisted_official_domain
from app.models.admin_user import AdminUser
from app.models.audit_log import AuditLog
from app.models.authority import ComplaintAuthority
from app.models.base import (
    AdminRole,
    DocumentStatus,
    SourceVerificationStatus,
    new_uuid,
)
from app.models.complaint_rule import ComplaintRule
from app.models.legal_chunk import LegalChunk
from app.models.legal_document import LegalDocument
from app.models.legal_section import LegalSection
from app.models.legal_source import LegalSource
from app.schemas.admin import (
    AdminLoginRequest,
    AuthorityVerifyRequest,
    CreateDocumentRequest,
    RegisterSourceRequest,
    ReviewDecisionRequest,
    TokenResponse,
)
from app.security.rate_limit import auth_rate_limiter, enforce_rate_limit
from app.services.verification_service import (
    publish_legal_document,
    record_audit,
    review_legal_document,
    verify_authority_record,
)

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/auth/login", response_model=TokenResponse)
def admin_login(payload: AdminLoginRequest, request: Request, db: Session = Depends(get_db)):
    enforce_rate_limit(request, auth_rate_limiter)
    user = db.scalar(select(AdminUser).where(AdminUser.username == payload.username))
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    token = create_access_token(user.id, user.role.value)
    return TokenResponse(access_token=token, role=user.role.value, username=user.username)


@router.get("/dashboard")
def admin_dashboard(user: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    return {
        "user": {"id": user.id, "username": user.username, "role": user.role.value},
        "total_sources": db.query(LegalSource).count(),
        "total_documents": db.query(LegalDocument).count(),
        "published_documents": db.query(LegalDocument).filter(LegalDocument.current_status == DocumentStatus.PUBLISHED).count(),
        "needs_review_documents": db.query(LegalDocument).filter(LegalDocument.current_status == DocumentStatus.NEEDS_REVIEW).count(),
        "total_authorities": db.query(ComplaintAuthority).count(),
    }


@router.get("/coverage")
def admin_coverage(_user: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    from datetime import datetime, timezone
    from app.legal.taxonomy import LEGAL_DOMAINS

    jurisdictions = ["federal", "sindh", "punjab", "kp", "balochistan", "ict", "gb", "ajk"]
    all_docs = list(db.scalars(select(LegalDocument)).all())
    all_sources = list(db.scalars(select(LegalSource)).all())
    verified_docs = [
        d for d in all_docs
        if d.current_status == DocumentStatus.PUBLISHED and d.verification_status == SourceVerificationStatus.VERIFIED
    ]

    matrix = []
    missing_categories = []
    for idx, dom in enumerate(LEGAL_DOMAINS):
        did = dom["id"]
        dom_docs = [d for d in verified_docs if (d.primary_domain == did or did in (d.secondary_domains or []))]
        dom_srcs = [s for s in all_sources if s.primary_domain == did]
        if not dom_docs:
            missing_categories.append({"id": did, "label": dom["label"]})
        jur_map = {}
        fed_docs = [d for d in dom_docs if d.jurisdiction_id == "federal"]
        for jur in jurisdictions:
            exact = [d for d in dom_docs if d.jurisdiction_id == jur]
            if exact:
                jur_map[jur] = "sources_verified"
            elif fed_docs:
                jur_map[jur] = "coverage_incomplete" if jur in ("gb", "ajk") else "domain_supported"
            elif any(s.jurisdiction_id in (jur, "federal") for s in dom_srcs):
                jur_map[jur] = "sources_collected"
            else:
                jur_map[jur] = "not_yet_researched"
        matrix.append({
            "domainId": did,
            "code": dom["code"],
            "label": dom["label"],
            "isCore26": idx < 26,
            "verifiedDocuments": len(dom_docs),
            "totalSources": len(dom_srcs),
            "jurisdictions": jur_map,
        })

    incomplete_jurs = [
        jur for jur in jurisdictions
        if jur != "federal" and sum(1 for d in verified_docs if d.jurisdiction_id == jur) < 2
    ]
    return {
        "summary": {
            "totalLegalDomains": len(LEGAL_DOMAINS),
            "totalSources": len(all_sources),
            "totalLaws": sum(1 for d in all_docs if d.document_type in ("constitution", "act", "ordinance", "amendment")),
            "totalSectionsAndProvisions": db.query(LegalSection).count(),
            "totalRegulationsAndRules": sum(
                1 for d in all_docs
                if d.document_type in ("rules", "regulations", "gazette_notification", "government_notification", "regulatory_standard", "official_code", "licence_condition", "regulatory_decision", "government_policy", "official_circular")
            ),
            "totalStandardContractsAndManuals": sum(1 for d in all_docs if d.document_type in ("approved_standard_contract", "consumer_service_manual")),
            "totalComplaintProcedures": sum(1 for d in all_docs if d.document_type in ("official_complaint_procedure", "departmental_procedure", "rules_of_business")),
            "verifiedDocuments": len(verified_docs),
            "pendingVerificationDocuments": sum(1 for d in all_docs if d.current_status == DocumentStatus.NEEDS_REVIEW),
            "supersededOrArchivedDocuments": sum(1 for d in all_docs if d.current_status in (DocumentStatus.SUPERSEDED, DocumentStatus.ARCHIVED)),
            "incompleteJurisdictions": incomplete_jurs,
            "missingLegalCategories": missing_categories,
            "failedIngestionJobs": 0,
            "failedRetrievalCases": [],
        },
        "jurisdictions": jurisdictions,
        "coverageMatrix": matrix,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/sources")
def create_source(
    payload: RegisterSourceRequest,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER, AdminRole.SOURCE_VERIFIER)),
    db: Session = Depends(get_db),
):
    if payload.original_url and not is_allowlisted_official_domain(payload.original_url):
        raise HTTPException(status_code=400, detail="Source URL must use an approved official Pakistani domain.")
    domain = urlparse(payload.original_url).hostname.lower() if payload.original_url else None
    src = LegalSource(
        id=new_uuid(),
        source_title=payload.source_title,
        official_organization=payload.official_organization,
        source_type=payload.source_type,
        original_url=payload.original_url,
        official_domain=domain,
        jurisdiction_id=payload.jurisdiction_id,
        retrieved_date=date.today(),
        verification_status=SourceVerificationStatus.PENDING,
        notes=payload.notes,
    )
    db.add(src)
    record_audit(
        db,
        actor=actor,
        action="register_legal_source",
        entity_type="legal_source",
        entity_id=src.id,
        new_value=src.source_title,
    )
    db.commit()
    db.refresh(src)
    return {"id": src.id, "verification_status": src.verification_status.value}


@router.post("/documents")
def create_document(
    payload: CreateDocumentRequest,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER, AdminRole.CONTENT_EDITOR)),
    db: Session = Depends(get_db),
):
    src = db.get(LegalSource, payload.source_id)
    if not src:
        raise NotFoundError("Referenced legal source not found.")
    doc = LegalDocument(
        id=new_uuid(),
        official_title=payload.official_title,
        short_title=payload.short_title,
        document_type=payload.document_type,
        jurisdiction_id=payload.jurisdiction_id,
        year=payload.year,
        legal_category=payload.legal_category,
        issuing_authority=payload.issuing_authority,
        source_id=src.id,
        official_source_url=src.original_url,
        current_status=DocumentStatus.NEEDS_REVIEW,
        verification_status=SourceVerificationStatus.UNDER_REVIEW,
    )
    db.add(doc)
    db.flush()

    sec = LegalSection(
        id=new_uuid(),
        document_id=doc.id,
        section_number=payload.article_or_section,
        heading=payload.section_heading,
        original_legal_text=payload.original_legal_text,
        simple_explanation=payload.simple_explanation,
        jurisdiction_id=payload.jurisdiction_id,
        verification_status=SourceVerificationStatus.UNDER_REVIEW,
    )
    db.add(sec)
    db.flush()

    db.add(
        LegalChunk(
            id=new_uuid(),
            legal_document_id=doc.id,
            section_id=sec.id,
            chunk_content=payload.original_legal_text,
            original_language="en",
            section_reference=payload.article_or_section,
            jurisdiction_id=payload.jurisdiction_id,
            verification_status=SourceVerificationStatus.UNDER_REVIEW,
            source_id=src.id,
        )
    )
    record_audit(
        db,
        actor=actor,
        action="submit_document_needs_review",
        entity_type="legal_document",
        entity_id=doc.id,
        new_value=doc.official_title,
    )
    db.commit()
    return {"id": doc.id, "current_status": doc.current_status.value}


@router.post("/documents/{doc_id}/review")
def review_document(
    doc_id: str,
    payload: ReviewDecisionRequest,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER)),
    db: Session = Depends(get_db),
):
    doc = review_legal_document(db, actor=actor, document_id=doc_id, decision=payload.decision, notes=payload.review_notes)
    return {"id": doc.id, "current_status": doc.current_status.value, "verification_status": doc.verification_status.value}


@router.post("/documents/{doc_id}/publish")
def publish_document(
    doc_id: str,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER)),
    db: Session = Depends(get_db),
):
    doc = publish_legal_document(db, actor=actor, document_id=doc_id)
    return {"id": doc.id, "current_status": doc.current_status.value, "verification_status": doc.verification_status.value}


@router.post("/authorities")
def create_authority_record(
    payload: dict,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER)),
    db: Session = Depends(get_db),
):
    auth = ComplaintAuthority(
        id=new_uuid(),
        official_name=payload["official_name"],
        short_name=payload.get("short_name"),
        slug=payload["slug"],
        organization_type=payload.get("organization_type", "Government Authority"),
        level=payload.get("level", "federal"),
        description=payload.get("description", ""),
        legal_mandate=payload.get("legal_mandate", ""),
    )
    db.add(auth)
    record_audit(
        db,
        actor=actor,
        action="create_authority",
        entity_type="complaint_authority",
        entity_id=auth.id,
        new_value=auth.official_name,
    )
    db.commit()
    return {"id": auth.id, "slug": auth.slug}


@router.patch("/authorities/{authority_id}")
def update_authority_record(
    authority_id: str,
    payload: dict,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER, AdminRole.SOURCE_VERIFIER)),
    db: Session = Depends(get_db),
):
    auth = db.get(ComplaintAuthority, authority_id)
    if not auth:
        raise NotFoundError("Complaint authority not found.")
    for field in ("official_name", "short_name", "description", "legal_mandate"):
        if field in payload:
            setattr(auth, field, payload[field])
    record_audit(
        db,
        actor=actor,
        action="update_authority",
        entity_type="complaint_authority",
        entity_id=auth.id,
        new_value=auth.official_name,
    )
    db.commit()
    return {"id": auth.id, "official_name": auth.official_name}


@router.post("/authorities/{authority_id}/verify")
def verify_authority(
    authority_id: str,
    payload: AuthorityVerifyRequest,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER, AdminRole.SOURCE_VERIFIER)),
    db: Session = Depends(get_db),
):
    auth = verify_authority_record(
        db,
        actor=actor,
        authority_id=authority_id,
        verification_status=payload.verification_status,
        official_website=payload.official_website,
        official_complaint_portal=payload.official_complaint_portal,
    )
    return {"id": auth.id, "verification_status": auth.verification_status.value}


@router.post("/complaint-rules")
def create_complaint_rule(
    payload: dict,
    actor: AdminUser = Depends(require_roles(AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER)),
    db: Session = Depends(get_db),
):
    rule = ComplaintRule(
        id=new_uuid(),
        category_id=payload["category_id"],
        authority_id=payload["authority_id"],
        jurisdiction_id=payload.get("jurisdiction_id"),
        priority=int(payload.get("priority", 10)),
        rank_role=payload.get("rank_role", "primary"),
        rule_explanation=payload.get("rule_explanation", ""),
    )
    db.add(rule)
    record_audit(
        db,
        actor=actor,
        action="create_complaint_rule",
        entity_type="complaint_rule",
        entity_id=rule.id,
        new_value=f"{rule.category_id} -> {rule.authority_id}",
    )
    db.commit()
    return {"id": rule.id}


@router.get("/audit-logs")
def get_audit_logs(_actor: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    logs = list(db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(200)).all())
    return {
        "items": [
            {
                "id": l.id,
                "actor": l.actor_username,
                "action": l.action,
                "entity_type": l.entity_type,
                "entity_id": l.entity_id,
                "previous_value": l.previous_value,
                "new_value": l.new_value,
                "approval_status": l.approval_status,
                "created_at": l.created_at.isoformat(),
            }
            for l in logs
        ]
    }
