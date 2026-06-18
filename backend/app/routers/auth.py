"""
Endpoint autentikasi — KHUSUS admin (RPD Bagian 2.1: user biasa tidak punya akun/login).
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, create_access_token
from app.models.admin import Admin
from app.schemas.auth import AdminLoginRequest, AdminLoginResponse

router = APIRouter(prefix="/api/auth", tags=["Auth Admin"])


@router.post("/login", response_model=AdminLoginResponse)
def login_admin(payload: AdminLoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.username == payload.username).first()

    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau password salah",
        )

    token = create_access_token({"sub": admin.username, "admin_id": admin.id, "role": admin.role})
    return AdminLoginResponse(access_token=token)
