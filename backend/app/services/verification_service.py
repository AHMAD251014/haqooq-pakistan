from datetime import date
from sqlalchemy.orm import Session
from app.core.exceptions import ForbiddenError, NotFoundError
from app.legal.source_registry import is_allowlisted_official_domain
from app.models.admin_user import AdminUser
from app.models.audit_log import AuditLog
from app.models.authority import ComplaintAuthority
from app.models.base import (
    AdminRole,
    AuthorityVerificationStatus,
    DocumentStatus,
    SourceVerificationStatus,
    new_uuid,
)
from app.models.legal_chunk import LegalChunk
from app.models.legal_document import LegalDocument
from app.models.legal_section import LegalSection
from app.models.legal_source import LegalSource
from app.models.verification import VerificationRecord


def record_audit(
    db: Session,
    *,
    actor: AdminUser,
    action: str,
    entity_type: str,
    entity_id: str,
    previous_value: str | None = None,
    new_value: str | None = None,
    approval_status: str = "recorded",
) -> None:
    db.add(
        AuditLog(
            id=new_uuid(),
            actor_id=actor.id,
            actor_username=actor.username,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            previous_value=previous_value,
            new_value=new_value,
            approval_status=approval_status,
        )
    )


def review_legal_document(
    db: Session,
    *,
    actor: AdminUser,
    document_id: str,
    decision: str,
    notes: str | None = None,
) -> LegalDocument:
    if actor.role == AdminRole.CONTENT_EDITOR:
        raise ForbiddenError("Content editors cannot approve, reject, or mark legal documents outdated.")

    doc = db.get(LegalDocument, document_id)
    if not doc:
        raise NotFoundError("Legal document not found.")

    prev = f"{doc.current_status.value}/{doc.verification_status.value}"
    if decision == "approved":
        doc.current_status = DocumentStatus.APPROVED
        doc.verification_status = SourceVerificationStatus.VERIFIED
    elif decision == "rejected":
        doc.current_status = DocumentStatus.DRAFT
        doc.verification_status = SourceVerificationStatus.REJECTED
    elif decision == "outdated":
        doc.current_status = DocumentStatus.SUPERSEDED
        doc.verification_status = SourceVerificationStatus.NEEDS_REVERIFICATION
    else:
        raise ValueError("Invalid review decision.")

    if notes:
        doc.review_notes = notes

    db.add(
        VerificationRecord(
            id=new_uuid(),
            entity_type="legal_document",
            entity_id=doc.id,
            previous_status=prev,
            new_status=f"{doc.current_status.value}/{doc.verification_status.value}",
            reviewer_id=actor.id,
            notes=notes,
        )
    )
    record_audit(
        db,
        actor=actor,
        action=f"review_document_{decision}",
        entity_type="legal_document",
        entity_id=doc.id,
        previous_value=prev,
        new_value=f"{doc.current_status.value}/{doc.verification_status.value}",
        approval_status="approved" if decision == "approved" else "recorded",
    )
    db.commit()
    db.refresh(doc)
    return doc


def publish_legal_document(db: Session, *, actor: AdminUser, document_id: str) -> LegalDocument:
    if actor.role not in (AdminRole.SUPER_ADMIN, AdminRole.LEGAL_REVIEWER):
        raise ForbiddenError("Only Legal Reviewer or Super Admin can publish legal documents.")

    doc = db.get(LegalDocument, document_id)
    if not doc:
        raise NotFoundError("Legal document not found.")
    if doc.current_status != DocumentStatus.APPROVED:
        raise ValueError("Document must be approved before publishing.")

    prev = doc.current_status.value
    doc.current_status = DocumentStatus.PUBLISHED
    doc.verification_status = SourceVerificationStatus.VERIFIED

    # Propagate verified status to source, sections, and chunks upon publication approval
    src = db.get(LegalSource, doc.source_id)
    if src:
        src.verification_status = SourceVerificationStatus.VERIFIED
        src.last_verified_date = date.today()
        src.reviewer_id = actor.id

    for sec in db.query(LegalSection).filter(LegalSection.document_id == doc.id).all():
        sec.verification_status = SourceVerificationStatus.VERIFIED
    for ch in db.query(LegalChunk).filter(LegalChunk.legal_document_id == doc.id).all():
        ch.verification_status = SourceVerificationStatus.VERIFIED

    record_audit(
        db,
        actor=actor,
        action="publish_document",
        entity_type="legal_document",
        entity_id=doc.id,
        previous_value=prev,
        new_value=doc.current_status.value,
        approval_status="approved",
    )
    db.commit()
    db.refresh(doc)
    return doc


def verify_authority_record(
    db: Session,
    *,
    actor: AdminUser,
    authority_id: str,
    verification_status: str,
    official_website: str | None = None,
    official_complaint_portal: str | None = None,
) -> ComplaintAuthority:
    if actor.role == AdminRole.CONTENT_EDITOR:
        raise ForbiddenError("Content editors cannot verify complaint authorities.")

    auth = db.get(ComplaintAuthority, authority_id)
    if not auth:
        raise NotFoundError("Complaint authority not found.")

    if official_website and not is_allowlisted_official_domain(official_website):
        raise ValueError("Official website domain must be on the approved Pakistani government allowlist.")
    if official_complaint_portal and not is_allowlisted_official_domain(official_complaint_portal):
        raise ValueError("Complaint portal domain must be on the approved Pakistani government allowlist.")

    prev = auth.verification_status.value
    auth.verification_status = AuthorityVerificationStatus(verification_status)
    auth.last_verified_date = date.today()
    if official_website is not None:
        auth.official_website = official_website
    if official_complaint_portal is not None:
        auth.official_complaint_portal = official_complaint_portal

    record_audit(
        db,
        actor=actor,
        action="verify_authority",
        entity_type="complaint_authority",
        entity_id=auth.id,
        previous_value=prev,
        new_value=auth.verification_status.value,
        approval_status="approved",
    )
    db.commit()
    db.refresh(auth)
    return auth
