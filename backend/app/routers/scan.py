"""
Endpoint untuk USER BIASA (tanpa login) — sesuai RPD Bagian 2.1.

ALUR (RPD Bagian 2.2):
1. User upload foto -> simpan ke Cloudinary
2. Foto langsung diprediksi pakai model yang SUDAH AKTIF (cepat, real-time)
3. Hasil disimpan ke tabel `scans`
4. Foto otomatis masuk ke `training_pool` dengan status "pending"
   (BUKAN langsung dipakai untuk retraining — itu baru terjadi
   kalau admin approve & trigger retraining manual)

PENTING: endpoint ini TIDAK memicu training apapun. Hanya inference + simpan data.
"""
from fastapi import APIRouter, Depends, UploadFile, File, Request, HTTPException
from sqlalchemy.orm import Session
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.database import get_db
from app.services.cloudinary_service import upload_image_to_cloudinary
from app.services.ml_inference_service import predict_image
from app.models.scan import Scan
from app.models.training_pool import TrainingPool
from app.schemas.scan import ScanResultResponse, ScanHistoryItem

router = APIRouter(prefix="/api/scan", tags=["Scan (User)"])
limiter = Limiter(key_func=get_remote_address)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/jpg"}
MAX_FILE_SIZE_MB = 8


@router.post("/upload", response_model=ScanResultResponse)
@limiter.limit("5/day")  # Rate limiting sesuai RPD 2.1 — cegah spam upload
async def upload_and_predict(
    request: Request,
    file: UploadFile = File(...),
    session_id: str = "anonymous",  # frontend kirim session_id dari cookie/localStorage
    db: Session = Depends(get_db),
):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Format file harus JPG atau PNG")

    file_bytes = await file.read()

    if len(file_bytes) > MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"Ukuran file maksimal {MAX_FILE_SIZE_MB}MB")

    # 1. Upload ke Cloudinary
    image_url = upload_image_to_cloudinary(file_bytes)

    # 2. Prediksi pakai model aktif (inference saja, bukan training)
    prediction = predict_image(file_bytes)

    # 3. Simpan ke tabel scans
    new_scan = Scan(
        session_id=session_id,
        image_url=image_url,
        predicted_class=prediction["predicted_class"],
        confidence_score=prediction["confidence_score"],
    )
    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)

    # 4. Otomatis masuk pool training dengan status pending (BUKAN langsung dipakai training)
    pool_entry = TrainingPool(scan_id=new_scan.id, status="pending")
    db.add(pool_entry)
    db.commit()

    return new_scan


@router.get("/history/{session_id}", response_model=list[ScanHistoryItem])
def get_scan_history(session_id: str, db: Session = Depends(get_db)):
    """Riwayat scan dalam sesi browser yang sama (RPD 4.1 poin 4) — bukan riwayat permanen."""
    scans = db.query(Scan).filter(Scan.session_id == session_id).order_by(Scan.created_at.desc()).all()
    return scans
