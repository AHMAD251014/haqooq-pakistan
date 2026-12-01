import pytest
from app.core.exceptions import ForbiddenError
from app.core.security import hash_password, verify_password
from app.models.admin_user import AdminUser
from app.models.base import AdminRole, DocumentStatus, new_uuid
from app.models.legal_document import LegalDocument
from app.services.verification_service import publish_legal_document, review_legal_document


def test_editor_cannot_approve_or_publish(db_session):
    editor = AdminUser(
        id=new_uuid(),
        username="editor1",
        email="editor1@haqooq.example",
        password_hash=hash_password("StrongTestPass123!"),
        role=AdminRole.CONTENT_EDITOR,
    )
    reviewer = AdminUser(
        id=new_uuid(),
        username="reviewer1",
        email="rev1@haqooq.example",
        password_hash=hash_password("StrongTestPass123!"),
        role=AdminRole.LEGAL_REVIEWER,
    )
    db_session.add_all([editor, reviewer])
    db_session.flush()

    doc = LegalDocument(
        id="doc-draft-test",
        official_title="Draft Provincial Act",
        short_title="Draft Act",
        document_type="act",
        jurisdiction_id="punjab",
        legal_category="labour",
        issuing_authority="Punjab Assembly",
        source_id="src-const-1973",
        current_status=DocumentStatus.NEEDS_REVIEW,
    )
    db_session.add(doc)
    db_session.commit()

    with pytest.raises(ForbiddenError):
        review_legal_document(db_session, actor=editor, document_id=doc.id, decision="approved")

    approved = review_legal_document(db_session, actor=reviewer, document_id=doc.id, decision="approved")
    assert approved.current_status == DocumentStatus.APPROVED

    published = publish_legal_document(db_session, actor=reviewer, document_id=doc.id)
    assert published.current_status == DocumentStatus.PUBLISHED
    assert verify_password("StrongTestPass123!", editor.password_hash) is True
