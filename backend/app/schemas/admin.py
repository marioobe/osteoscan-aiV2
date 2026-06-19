from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class DashboardStats(BaseModel):
    """Data untuk dashboard overview admin (RPD 4.2 poin 2)."""
    total_scan_hari_ini: int
    total_scan_bulan_ini: int
    distribusi_normal: int
    distribusi_osteopenia: int
    distribusi_osteoporosis: int
    model_aktif: Optional[str]


class TrainingPoolItem(BaseModel):
    """Item foto di pool training yang perlu direview admin (RPD 4.2 poin 3)."""
    id: int
    scan_id: int
    image_url: str
    predicted_class: str
    confidence_score: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ReviewTrainingPoolRequest(BaseModel):
    """Request saat admin approve/reject foto di pool training."""
    status: str  # "approved" atau "rejected"
    label_final: Optional[str] = None


class ModelVersionResponse(BaseModel):
    """Info satu versi model AI (RPD 4.2 poin 4)."""
    id: int
    file_name: str
    accuracy: Optional[float]
    precision_score: Optional[float]
    recall_score: Optional[float]
    f1_score: Optional[float]
    status: str
    trained_at: datetime

    class Config:
        from_attributes = True


class ScanAdminResponse(BaseModel):
    """Data scan untuk ditampilkan di dashboard admin."""
    id: int
    session_id: str
    image_url: str
    predicted_class: str
    confidence_score: float
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateScanRequest(BaseModel):
    """Request untuk update data scan dari admin."""
    session_id: Optional[str] = None


class ModelUpdateRequest(BaseModel):
    accuracy: Optional[float] = None
    precision_score: Optional[float] = None
    recall_score: Optional[float] = None
    f1_score: Optional[float] = None
    notes: Optional[str] = None


class TrainingJobResponse(BaseModel):
    """Status proses training yang sedang/sudah berjalan."""
    id: int
    status: str
    dataset_snapshot_info: Optional[str]
    error_message: Optional[str]
    started_at: datetime
    finished_at: Optional[datetime]

    class Config:
        from_attributes = True


class TrainingJobDetailResponse(TrainingJobResponse):
    """Detail training job termasuk token & jumlah sampel (untuk display admin)."""
    job_token: Optional[str] = None
    num_samples: Optional[int] = None


class TriggerTrainingResponse(BaseModel):
    """Response setelah admin trigger training."""
    job_id: int
    message: str
    num_samples: int
    manifest_url: str
    job_token: str
    warning: Optional[str] = None


class CancelTrainingResponse(BaseModel):
    """Response setelah admin batalkan training job."""
    message: str
