from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from app.core.database import Base


class TrainingPool(Base):
    """
    Pool foto kandidat untuk training ulang. Setiap scan baru otomatis masuk sini
    dengan status 'pending'. Admin yang memutuskan approve/reject (RPD Bagian 2.2 & 4.2).
    """
    __tablename__ = "training_pool"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id"), nullable=False)
    status = Column(String(20), default="pending")    # pending / approved / rejected
    label_final = Column(String(30), nullable=True)    # label terkonfirmasi admin (bisa beda dari prediksi AI)
    reviewed_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
