"""
Entry point utama aplikasi backend OsteoScan AI.
Jalankan dengan: uvicorn app.main:app --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.database import Base, engine
from app.routers import auth, scan, admin_dashboard, admin_training_pool, admin_models, admin_scans, admin_training
from app.routers.public_models import router as public_models_router
from app.routers.scan import limiter

# Membuat semua tabel di database kalau belum ada
# (untuk skala tugas ini cukup pakai ini; untuk produksi serius sebaiknya pakai Alembic migration)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="OsteoScan AI API",
    description="Backend untuk sistem deteksi Osteopenia/Osteoporosis berbasis AI",
    version="1.0.0",
)

# Rate limiting (sesuai RPD 2.1)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS supaya frontend Next.js bisa akses API ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Daftarkan semua router
app.include_router(auth.router)
app.include_router(scan.router)
app.include_router(admin_dashboard.router)
app.include_router(admin_training_pool.router)
app.include_router(admin_models.router)
app.include_router(admin_scans.router)
app.include_router(public_models_router)
app.include_router(admin_training.router)


@app.get("/")
def root():
    return {"message": "OsteoScan AI API aktif", "docs": "/docs"}
