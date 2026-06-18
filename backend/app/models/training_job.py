from sqlalchemy import Column, Integer, String, DateTime, Text, func
from app.core.database import Base


class TrainingJob(Base):
    """
    Log setiap kali admin trigger proses retraining.
    status: running / done / failed.
    Lihat RPD Bagian 2.2 — proses ini SEMI-OTOMATIS, dipicu manual oleh admin,
    bukan otomatis tiap ada upload baru.
    """
    __tablename__ = "training_jobs"

    id = Column(Integer, primary_key=True, index=True)
    status = Column(String(20), default="running")     # running / done / failed
    dataset_snapshot_info = Column(Text, nullable=True)  # info ringkas dataset yang dipakai (jumlah data, dll)
    error_message = Column(Text, nullable=True)
    started_at = Column(DateTime, server_default=func.now())
    finished_at = Column(DateTime, nullable=True)
