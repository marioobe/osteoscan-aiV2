"""
Setup koneksi database menggunakan SQLAlchemy.
Semua model (tabel) di folder models/ akan menggunakan Base ini.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """
    Dependency untuk dipakai di setiap endpoint yang butuh akses database.
    Otomatis menutup koneksi setelah request selesai.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
