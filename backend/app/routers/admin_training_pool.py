"""
Endpoint untuk admin mereview foto-foto kandidat training (RPD Bagian 4.2 poin 3 & 2.2).
Admin approve/reject di sini -- INI bagian "quality control" sebelum data
dipakai untuk retraining model.
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.models.training_pool import TrainingPool
from app.models.scan import Scan
from app.schemas.admin import TrainingPoolItem, ReviewTrainingPoolRequest

router = APIRouter(prefix="/api/admin/training-pool", tags=["Admin - Training Pool"])


@router.get("", response_model=list[TrainingPoolItem])
def list_training_pool(
    status_filter: str = "pending",
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Daftar foto di pool training, default tampilkan yang masih 'pending'."""
    query = (
        db.query(
            TrainingPool.id,
            TrainingPool.scan_id,
            Scan.image_url,
            Scan.predicted_class,
            Scan.confidence_score,
            TrainingPool.status,
            TrainingPool.created_at,
        )
        .join(Scan, Scan.id == TrainingPool.scan_id)
        .filter(TrainingPool.status == status_filter)
    )
    return query.all()


@router.patch("/{pool_id}/review")
def review_training_pool_item(
    pool_id: int,
    payload: ReviewTrainingPoolRequest,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Admin approve/reject satu item, sekaligus opsional koreksi label."""
    item = db.query(TrainingPool).filter(TrainingPool.id == pool_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    if payload.status not in ("approved", "rejected"):
        raise HTTPException(status_code=400, detail="status harus 'approved' atau 'rejected'")

    item.status = payload.status
    item.label_final = payload.label_final
    item.reviewed_by = current_admin.get("admin_id")
    item.reviewed_at = datetime.utcnow()

    db.commit()
    return {"message": f"Item #{pool_id} berhasil di-{payload.status}"}
