"""
Endpoint admin untuk mengelola versi model AI (RPD Bagian 4.2 poin 4 & 2.2).

PENTING: endpoint upload di sini HANYA menerima file model (.keras) yang sudah
dilatih MANUAL di Google Colab (lihat notebook referensi RPD Bagian 8).
Tidak ada proses training yang berjalan di server/backend ini.
"""
import os
import shutil
from pathlib import Path
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.models.model_version import ModelVersion
from app.schemas.admin import ModelVersionResponse, ModelUpdateRequest
from app.services import ml_inference_service

router = APIRouter(prefix="/api/admin/models", tags=["Admin - Model AI"])

MODEL_STORAGE_DIR = "app/ml/model_versions"
ENV_FILE = ".env"


def _update_env_active_model_path(file_name: str):
    """Perbarui ACTIVE_MODEL_PATH di file .env agar sesuai model yang diaktifkan."""
    env_path = Path(ENV_FILE)
    if not env_path.exists():
        return

    lines = env_path.read_text(encoding="utf-8").splitlines(keepends=True)
    new_path = f"app/ml/model_versions/{file_name}"
    found = False
    for i, line in enumerate(lines):
        if line.strip().startswith("ACTIVE_MODEL_PATH"):
            lines[i] = f"ACTIVE_MODEL_PATH={new_path}\n"
            found = True
            break

    if not found:
        lines.append(f"ACTIVE_MODEL_PATH={new_path}\n")

    env_path.write_text("".join(lines), encoding="utf-8")


@router.get("", response_model=list[ModelVersionResponse])
def list_model_versions(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Lihat semua riwayat versi model, terbaru di atas."""
    return db.query(ModelVersion).order_by(ModelVersion.trained_at.desc()).all()


@router.post("/upload", response_model=ModelVersionResponse)
def upload_new_model_version(
    file: UploadFile = File(...),
    accuracy: float = 0.0,
    precision_score: float = 0.0,
    recall_score: float = 0.0,
    f1_score: float = 0.0,
    notes: str = "",
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """
    Admin upload file model (.keras) hasil training manual dari Colab.
    Model baru otomatis berstatus 'inactive' -- HARUS di-approve dulu lewat
    endpoint /activate sebelum dipakai untuk prediksi user.
    """
    if not file.filename.endswith(".keras"):
        raise HTTPException(status_code=400, detail="File model harus berformat .keras")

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
        notes=notes,
    )
    db.add(new_version)
    db.commit()
    db.refresh(new_version)
    return new_version


@router.patch("/{model_id}/activate")
def activate_model_version(
    model_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """
    Aktifkan model tertentu jadi model produksi.
    Otomatis menonaktifkan model lain yang sebelumnya aktif (rollback otomatis
    kalau ternyata mau balik ke versi lama, admin tinggal panggil endpoint ini lagi).
    Begitu diaktifkan, ACTIVE_MODEL_PATH di .env langsung diperbarui dan cache
    model di-reset agar prediksi berikutnya langsung pakai model baru — tanpa restart.
    """
    target = db.query(ModelVersion).filter(ModelVersion.id == model_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Versi model tidak ditemukan")

    db.query(ModelVersion).filter(ModelVersion.status == "active").update({"status": "inactive"})
    target.status = "active"
    db.commit()

    _update_env_active_model_path(target.file_name)

    ml_inference_service._model = None

    return {
        "message": f"Model '{target.file_name}' sekarang aktif dan langsung dipakai untuk prediksi."
    }


@router.patch("/{model_id}", response_model=ModelVersionResponse)
def update_model_metadata(
    model_id: int,
    body: ModelUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """
    Update metadata model (accuracy, precision, recall, notes) tanpa upload ulang.
    Berguna kalau admin lupa mengisi nilai accuracy saat upload.
    """
    target = db.query(ModelVersion).filter(ModelVersion.id == model_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Versi model tidak ditemukan")

    if body.accuracy is not None:
        target.accuracy = body.accuracy
    if body.precision_score is not None:
        target.precision_score = body.precision_score
    if body.recall_score is not None:
        target.recall_score = body.recall_score
    if body.f1_score is not None:
        target.f1_score = body.f1_score
    if body.notes is not None:
        target.notes = body.notes

    db.commit()
    db.refresh(target)
    return target
