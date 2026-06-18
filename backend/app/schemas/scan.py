from pydantic import BaseModel
from datetime import datetime


class ScanResultResponse(BaseModel):
    """Response yang dikirim ke frontend setelah prediksi selesai."""
    id: int
    image_url: str
    predicted_class: str
    confidence_score: float
    created_at: datetime

    class Config:
        from_attributes = True


class ScanHistoryItem(BaseModel):
    """Item riwayat scan untuk ditampilkan di halaman riwayat sesi (RPD 4.1 poin 4)."""
    id: int
    image_url: str
    predicted_class: str
    confidence_score: float
    created_at: datetime

    class Config:
        from_attributes = True
