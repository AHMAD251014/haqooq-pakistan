from getpass import getpass
from sqlalchemy import select
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.admin_user import AdminUser
from app.models.base import AdminRole, new_uuid


def main() -> None:
    print("Haqooq Pakistan — Secure Initial Admin Account Setup")
    username = input("Admin username: ").strip()
    email = input("Admin email: ").strip()
    password = getpass("Password (min 10 chars): ")
    confirm = getpass("Confirm password: ")

    if len(password) < 10 or password != confirm:
        raise SystemExit("Error: Passwords must match and be at least 10 characters.")

    db = SessionLocal()
    try:
        existing = db.scalar(select(AdminUser).where(AdminUser.username == username))
        if existing:
            raise SystemExit(f"User '{username}' already exists.")
        user = AdminUser(
            id=new_uuid(),
            username=username,
            email=email,
            password_hash=hash_password(password),
            role=AdminRole.SUPER_ADMIN,
            is_active=True,
        )
        db.add(user)
        db.commit()
        print(f"Created Super Admin '{username}' successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
