"""
Dependency untuk melindungi endpoint yang hanya boleh diakses admin.
Dipakai di semua router admin (admin_dashboard, admin_training, dll)
dengan cara: def endpoint(... , current_admin: dict = Depends(get_current_admin))
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.core.security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def get_current_admin(token: str = Depends(oauth2_scheme)) -> dict:
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token tidak valid atau sudah kedaluwarsa",
        )
    return payload
