from sqlalchemy import Column, Integer, String, DateTime, func
from app.core.database import Base


class Admin(Base):
    """Tabel akun admin. Hanya admin yang bisa login ke sistem (sesuai RPD 2.1)."""
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default="admin")  # admin / super_admin
    created_at = Column(DateTime, server_default=func.now())
