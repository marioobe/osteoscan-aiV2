from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, func
from app.core.database import Base


class Scan(Base):
    """
    Riwayat setiap kali ada foto rontgen yang diunggah & diprediksi.
    Tidak terkait ke akun user (karena user tidak login) — dilacak pakai session_id
    yang disimpan di cookie/localStorage browser. Lihat RPD Bagian 2.1.
    """
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), index=True, nullable=False)
    image_url = Column(String(500), nullable=False)         # URL dari Cloudinary
    predicted_class = Column(String(30), nullable=False)     # Normal / Osteopenia / Osteoporosis
    confidence_score = Column(Float, nullable=False)         # 0.0 - 1.0
    model_version_id = Column(Integer, ForeignKey("model_versions.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
