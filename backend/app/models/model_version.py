from sqlalchemy import Column, Integer, String, Float, DateTime, func
from app.core.database import Base


class ModelVersion(Base):
    """
    Riwayat versi model AI. SETIAP training baru WAJIB jadi baris baru di tabel ini
    (jangan overwrite versi lama) — penting untuk rollback. Lihat RPD Bagian 2.2 & 6.
    """
    __tablename__ = "model_versions"

    id = Column(Integer, primary_key=True, index=True)
    file_name = Column(String(150), nullable=False)       # contoh: osteo_model_v2.keras
    accuracy = Column(Float, nullable=True)
    precision_score = Column(Float, nullable=True)
    recall_score = Column(Float, nullable=True)
    f1_score = Column(Float, nullable=True)
    status = Column(String(20), default="inactive")        # active / inactive / rejected
    trained_at = Column(DateTime, server_default=func.now())
    notes = Column(String(255), nullable=True)
