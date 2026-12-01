from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import decode_access_token
from app.models.admin_user import AdminUser
from app.models.base import AdminRole

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> AdminUser:
    if not credentials or not credentials.credentials:
        raise UnauthorizedError("Missing bearer token.")
    payload = decode_access_token(credentials.credentials)
    if not payload or "sub" not in payload:
        raise UnauthorizedError("Invalid or expired authentication token.")
    user = db.get(AdminUser, payload["sub"])
    if not user or not user.is_active:
        raise UnauthorizedError("Admin user account is inactive or missing.")
    return user


def require_roles(*roles: AdminRole):
    def _dep(user: AdminUser = Depends(get_current_admin)) -> AdminUser:
        if user.role not in roles:
            raise ForbiddenError(f"Role '{user.role.value}' cannot perform this action.")
        return user

    return _dep
