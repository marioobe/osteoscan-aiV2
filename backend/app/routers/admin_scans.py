"""
Endpoint admin untuk CRUD riwayat scan (list, edit session_id, hapus).
Semua endpoint WAJIB login admin (pakai get_current_admin).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.models.scan import Scan
from app.schemas.admin import ScanAdminResponse, UpdateScanRequest

router = APIRouter(prefix="/api/admin/scans", tags=["Admin - Scans"])


@router.get("", response_model=list[ScanAdminResponse])
def list_all_scans(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Ambil semua data scan, terbaru di atas."""
    return db.query(Scan).order_by(Scan.created_at.desc()).all()


@router.patch("/{scan_id}", response_model=ScanAdminResponse)
def update_scan(
    scan_id: int,
    body: UpdateScanRequest,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Update data scan (misal: ganti session_id jadi nama pasien)."""
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan tidak ditemukan")

    if body.session_id is not None:
        scan.session_id = body.session_id

    db.commit()
    db.refresh(scan)
    return scan


@router.delete("/{scan_id}")
def delete_scan(
    scan_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    """Hapus data scan berdasarkan ID."""
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan tidak ditemukan")

    db.delete(scan)
    db.commit()
    return {"message": f"Scan #{scan_id} berhasil dihapus"}
