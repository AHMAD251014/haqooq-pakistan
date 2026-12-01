from app.models.base import SourceVerificationStatus


def is_authoritative_status(status: SourceVerificationStatus | str) -> bool:
    val = status.value if isinstance(status, SourceVerificationStatus) else str(status)
    return val == SourceVerificationStatus.VERIFIED.value
