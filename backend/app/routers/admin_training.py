"""
Endpoint upload model hasil training dari Google Colab.
Digunakan oleh notebook Colab untuk mengirim .keras setelah training selesai.
Tidak ada proses trigger training dari Admin Panel — fitur "Mulai Training" sudah dihapus.
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.training_job import TrainingJob
from app.models.model_version import ModelVersion

router = APIRouter(prefix="/api/admin/training", tags=["Admin - Training"])

MODEL_STORAGE_DIR = "app/ml/model_versions"


def _get_job_or_404(job_id: int, db: Session) -> TrainingJob:
    job = db.query(TrainingJob).filter(TrainingJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Training job tidak ditemukan")
    return job


@router.post("/{job_id}/upload-model")
def upload_trained_model(
    job_id: int,
    token: str = "",
    file: UploadFile = File(...),
    accuracy: float = Form(0.0),
    precision_score: float = Form(0.0),
    recall_score: float = Form(0.0),
    f1_score: float = Form(0.0),
    notes: str = Form(""),
    db: Session = Depends(get_db),
):
    """
    Colab upload .keras hasil training via HTTP POST.
    Auth: token job (?token=xxx) — bukan JWT admin.
    """
    job = _get_job_or_404(job_id, db)

    if job.job_token != token:
        raise HTTPException(status_code=403, detail="Token job tidak valid")

    if job.status != "running":
        raise HTTPException(status_code=400, detail=f"Job sudah {job.status}, tidak bisa upload model lagi")

    if not file.filename.endswith(".keras"):
        raise HTTPException(status_code=400, detail="File model harus berformat .keras")

    import os, shutil
    os.makedirs(MODEL_STORAGE_DIR, exist_ok=True)
    save_path = os.path.join(MODEL_STORAGE_DIR, file.filename)
    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    new_version = ModelVersion(
        file_name=file.filename,
        accuracy=accuracy,
        precision_score=precision_score,
        recall_score=recall_score,
        f1_score=f1_score,
        status="inactive",
        notes=notes or f"Hasil training dari job #{job_id}",
    )
    db.add(new_version)
    db.commit()
    db.refresh(new_version)

    job.status = "done"
    job.finished_at = datetime.utcnow()
    db.commit()

    return {
        "message": f"Model '{file.filename}' berhasil diupload dari training job #{job_id}. "
                    f"Sekarang aktifkan di halaman Manajemen Model AI.",
        "model_version_id": new_version.id,
    }



