import re
from dataclasses import dataclass, field
from typing import Any, List, Optional

try:
    from app.models.base import SourceVerificationStatus
except Exception:  # pragma: no cover - lightweight unit-test fallback when sqlalchemy is not installed
    SourceVerificationStatus = None  # type: ignore


def is_authoritative_status(status: Any) -> bool:
    if SourceVerificationStatus is not None and isinstance(status, SourceVerificationStatus):
        return status.value == SourceVerificationStatus.VERIFIED.value
    return str(getattr(status, "value", status)) == "verified"


@dataclass
class AlignmentValidationResult:
    passed: bool
    domain_aligned: bool
    excluded_domain_detected: bool
    jurisdiction_compatible: bool
    has_verified_evidence: bool
    action: str  # accept | retry_strict_domain | clarify_or_abstain
    issues: List[str] = field(default_factory=list)


def validate_retrieval_alignment(
    *,
    classification: dict,
    retrieved_chunks: List[dict],
    requested_jurisdiction: str,
) -> AlignmentValidationResult:
    if not retrieved_chunks:
        return AlignmentValidationResult(
            passed=False,
            domain_aligned=False,
            excluded_domain_detected=False,
            jurisdiction_compatible=True,
            has_verified_evidence=False,
            action="clarify_or_abstain",
            issues=["No verified legal evidence chunks matched domain and relevance thresholds."],
        )

    allowed = {classification.get("primary_domain", ""), *(classification.get("secondary_domains") or [])}
    excluded = set(classification.get("excluded_domains") or [])
    issues: List[str] = []
    aligned = 0
    excluded_hit = False
    unverified_hit = False
    jurisdiction_mismatch = False

    for chunk in retrieved_chunks:
        if not is_authoritative_status(chunk.get("verification_status", "")):
            unverified_hit = True
        p_dom = chunk.get("primary_domain") or ""
        s_doms = set(chunk.get("secondary_domains") or [])
        chunk_domains = {d for d in (p_dom, *s_doms) if d}

        if p_dom in excluded and p_dom not in allowed:
            excluded_hit = True
            issues.append(f"Excluded domain '{p_dom}' appeared in '{chunk.get('legal_title', '')}'.")

        if not chunk_domains or any(d in allowed for d in chunk_domains):
            aligned += 1

        c_jur = chunk.get("jurisdiction") or "federal"
        if requested_jurisdiction != "all" and c_jur not in ("federal", requested_jurisdiction):
            jurisdiction_mismatch = True
            issues.append(f"Jurisdiction mismatch: '{chunk.get('legal_title', '')}' ({c_jur}) for '{requested_jurisdiction}'.")

    domain_aligned = aligned > 0 and not excluded_hit
    if not domain_aligned or excluded_hit or jurisdiction_mismatch or unverified_hit:
        if not domain_aligned:
            issues.append(
                f"Domain mismatch for primary_domain='{classification.get('primary_domain')}': {aligned}/{len(retrieved_chunks)} aligned."
            )
        return AlignmentValidationResult(
            passed=False,
            domain_aligned=domain_aligned,
            excluded_domain_detected=excluded_hit,
            jurisdiction_compatible=not jurisdiction_mismatch,
            has_verified_evidence=not unverified_hit,
            action="retry_strict_domain",
            issues=issues,
        )

    return AlignmentValidationResult(
        passed=True,
        domain_aligned=True,
        excluded_domain_detected=False,
        jurisdiction_compatible=True,
        has_verified_evidence=True,
        action="accept",
        issues=[],
    )


def validate_generated_answer(
    *,
    classification: dict,
    answer_text_summary: str,
    cited_sources: list,
    retrieved_chunks: List[dict],
) -> tuple[bool, Optional[str]]:
    excluded = set(classification.get("excluded_domains") or [])
    if "family_law" in excluded and re.search(
        r"\b(nikahnama|haq\s*mehr|khula|talaq|iddat|mflo\s*1961|section\s*498-?a)\b",
        answer_text_summary,
        re.I,
    ):
        return False, "Generated answer leaked excluded Family Law rules into non-family query."

    cited_ids = {
        getattr(s, "source_id", None) if not isinstance(s, dict) else s.get("source_id")
        for s in cited_sources
    }
    has_ssgc_only = "src-ssgc-faq-consumer" in cited_ids and not (
        "src-ogra-ordinance-2002" in cited_ids or "src-ogra-regulations-contracts" in cited_ids
    )
    if (
        has_ssgc_only
        and re.search(r"\bsngpl\b", answer_text_summary, re.I)
        and not re.search(r"\bssgc\b", answer_text_summary, re.I)
    ):
        return False, "SSGC FAQ must be attributed specifically to SSGC rather than generalized without qualification."

    if retrieved_chunks and not cited_sources:
        return False, "Generated answer cited zero verified retrieved source_ids."

    return True, None
