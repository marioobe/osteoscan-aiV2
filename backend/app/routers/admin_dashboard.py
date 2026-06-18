"""
Endpoint dashboard overview admin (RPD Bagian 4.2 poin 2).
Semua endpoint di sini WAJIB login admin (pakai get_current_admin).
"""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.models.scan import Scan
from app.models.model_version import ModelVersion
from app.schemas.admin import DashboardStats

router = APIRouter(prefix="/api/admin/dashboard", tags=["Admin - Dashboard"])


@router.get("", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin),
):
    today_start = datetime.combine(datetime.today(), datetime.min.time())
    month_start = today_start.replace(day=1)

    total_hari_ini = db.query(Scan).filter(Scan.created_at >= today_start).count()
    total_bulan_ini = db.query(Scan).filter(Scan.created_at >= month_start).count()

    distribusi_normal = db.query(Scan).filter(Scan.predicted_class == "Normal").count()
    distribusi_osteopenia = db.query(Scan).filter(Scan.predicted_class == "Osteopenia").count()
    distribusi_osteoporosis = db.query(Scan).filter(Scan.predicted_class == "Osteoporosis").count()

    model_aktif = db.query(ModelVersion).filter(ModelVersion.status == "active").first()

    return DashboardStats(
        total_scan_hari_ini=total_hari_ini,
        total_scan_bulan_ini=total_bulan_ini,
        distribusi_normal=distribusi_normal,
        distribusi_osteopenia=distribusi_osteopenia,
        distribusi_osteoporosis=distribusi_osteoporosis,
        model_aktif=model_aktif.file_name if model_aktif else None,
    )
