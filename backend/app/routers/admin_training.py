"""
Endpoint untuk admin trigger retraining model via Colab (RPD Bagian 2.2 & 4.2).

ALUR:
1. Admin approve foto di Training Pool → status "approved"
2. Admin klik "Mulai Training" → trigger endpoint → buat TrainingJob + manifest
3. Admin copy manifest URL + job_token ke Colab notebook
4. Colab fetch manifest → download gambar → train → upload .keras
5. Server simpan model baru (inactive) → admin tinggal activate
"""
import json
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.core.security import decode_access_token
from app.models.training_job import TrainingJob
from app.models.training_pool import TrainingPool
from app.models.scan import Scan
from app.models.model_version import ModelVersion
from app.schemas.admin import (
    TrainingJobDetailResponse,
    TriggerTrainingResponse,
    CancelTrainingResponse,
)

router = APIRouter(prefix="/api/admin/training", tags=["Admin - Training"])
optional_auth = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

MODEL_STORAGE_DIR = "app/ml/model_versions"


def _get_job_or_404(job_id: int, db: Session) -> TrainingJob:
    job = db.query(TrainingJob).filter(TrainingJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Training job tidak ditemukan")
    return job


@router.post("/trigger", response_model=TriggerTrainingResponse)
def trigger_training(
    request: Request,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Buat training job baru dari pool items yang sudah di-approve admin."""
    approved_items = (
        db.query(TrainingPool, Scan.image_url, Scan.predicted_class)
        .join(Scan, Scan.id == TrainingPool.scan_id)
        .filter(TrainingPool.status == "approved")
        .all()
    )

    if len(approved_items) == 0:
        raise HTTPException(
            status_code=400,
            detail="Tidak ada data di training pool yang sudah disetujui. "
                   "Approve beberapa foto di halaman Training Pool dulu.",
        )

    MIN_SAMPLES_PER_CLASS = 5
    RECOMMENDED_SAMPLES_PER_CLASS = 20
    KNOWN_CLASSES = ["Normal", "Osteopenia", "Osteoporosis"]

    samples = []
    class_dist = {}
    for pool_item, image_url, predicted_class in approved_items:
        label = pool_item.label_final or predicted_class
        label = label.strip()
        for known in KNOWN_CLASSES:
            if label.lower() == known.lower():
                label = known
                break
        else:
            label = predicted_class

        samples.append({
            "image_url": image_url,
            "label": label,
            "scan_id": pool_item.scan_id,
        })
        class_dist[label] = class_dist.get(label, 0) + 1

    low_classes = {}
    for cls in KNOWN_CLASSES:
        cnt = class_dist.get(cls, 0)
        if cnt < MIN_SAMPLES_PER_CLASS:
            low_classes[cls] = cnt

    if low_classes:
        msg_parts = []
        for cls, cnt in sorted(low_classes.items()):
            need = MIN_SAMPLES_PER_CLASS - cnt
            msg_parts.append(
                f"Kelas '{cls}' hanya {cnt} sampel, butuh {need} lagi "
                f"(minimal {MIN_SAMPLES_PER_CLASS} per kelas)"
            )
        detail = " | ".join(msg_parts) + ". Approve lebih banyak foto di Training Pool."
        raise HTTPException(status_code=400, detail=detail)

    below_recommended = {}
    for cls in KNOWN_CLASSES:
        cnt = class_dist.get(cls, 0)
        if cnt < RECOMMENDED_SAMPLES_PER_CLASS:
            below_recommended[cls] = cnt

    warning = None
    if below_recommended:
        cls_list = [f"{k} ({v} sampel)" for k, v in sorted(below_recommended.items())]
        warning = (
            f"Dataset masih sedikit untuk kelas: {', '.join(cls_list)}. "
            f"Training tetap berjalan, tapi hasil model kemungkinan kurang reliable "
            f"untuk dipakai produksi. Disarankan minimal {RECOMMENDED_SAMPLES_PER_CLASS} sampel per kelas."
        )

    job_token = uuid.uuid4().hex
    num_samples = len(samples)

    manifest = {
        "job_id": None,
        "num_samples": num_samples,
        "class_distribution": class_dist,
        "samples": samples,
    }

    job = TrainingJob(
        status="running",
        dataset_snapshot_info=json.dumps(manifest),
        job_token=job_token,
        num_samples=num_samples,
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    manifest["job_id"] = job.id
    job.dataset_snapshot_info = json.dumps(manifest)
    db.commit()

    scheme = request.headers.get("x-forwarded-proto", request.url.scheme)
    host = request.headers.get("host", request.url.hostname)
    manifest_url = f"{scheme}://{host}/api/admin/training/{job.id}/manifest"

    return TriggerTrainingResponse(
        job_id=job.id,
        message=f"Training job #{job.id} dibuat dengan {num_samples} sampel. "
                f"Copy manifest URL & token ke Colab notebook untuk memulai training.",
        num_samples=num_samples,
        manifest_url=manifest_url,
        job_token=job_token,
        warning=warning,
    )


@router.get("/jobs", response_model=list[TrainingJobDetailResponse])
def list_training_jobs(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Riwayat semua training job, terbaru di atas."""
    return db.query(TrainingJob).order_by(TrainingJob.started_at.desc()).all()


@router.get("/{job_id}/manifest")
def get_training_manifest(
    job_id: int,
    token: str = "",
    token_header: str = Depends(optional_auth),
    db: Session = Depends(get_db),
):
    """
    Download manifest dataset untuk training.
    Auth: JWT admin (Authorization header) ATAU token job (?token=xxx).
    Dual auth supaya bisa diakses baik dari browser admin maupun Colab notebook.
    """
    job = _get_job_or_404(job_id, db)

    authenticated = False
    if token_header:
        payload = decode_access_token(token_header)
        if payload is not None:
            authenticated = True

    if not authenticated and job.job_token == token:
        authenticated = True

    if not authenticated:
        raise HTTPException(status_code=403, detail="Unauthorized — butuh JWT admin atau token job yang valid")

    if not job.dataset_snapshot_info:
        raise HTTPException(status_code=404, detail="Manifest tidak ditemukan")

    return json.loads(job.dataset_snapshot_info)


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


@router.patch("/{job_id}/cancel", response_model=CancelTrainingResponse)
def cancel_training_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """
    Batalkan training job yang sedang running.
    Berguna kalau Colab disconnect/gagal di tengah jalan dan job-nya nyangkut.
    """
    job = _get_job_or_404(job_id, db)

    if job.status != "running":
        raise HTTPException(
            status_code=400,
            detail=f"Job #{job_id} berstatus '{job.status}', hanya job 'running' yang bisa dibatalkan.",
        )

    job.status = "failed"
    job.error_message = "Dibatalkan oleh admin"
    job.finished_at = datetime.utcnow()
    db.commit()

    return CancelTrainingResponse(
        message=f"Training job #{job_id} dibatalkan."
    )








