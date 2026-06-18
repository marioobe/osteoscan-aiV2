# OsteoScan AI

Sistem deteksi dini Osteopenia/Osteoporosis dari foto rontgen lutut menggunakan AI
(MobileNetV2). Proyek UAS — Universitas Timor, Program Studi Teknologi Informasi.

## Dokumen Acuan

- **`RPD_Sistem_Deteksi_Osteopenia_Osteoporosis.md`** — Rencana Pengembangan lengkap.
  **Baca ini dulu sebelum coding apapun.** Semua keputusan arsitektur, alur sistem,
  dan token desain dijelaskan di sini.
- **`halaman-utama-referensi.html`** — file HTML statis asli landing page (patokan
  visual sebelum dikonversi ke Next.js). Dokumentasinya ada di RPD Bagian 7.

## Struktur Project

```
osteoscan/
├── RPD_Sistem_Deteksi_Osteopenia_Osteoporosis.md   <- baca dulu
├── halaman-utama-referensi.html
├── backend/        <- FastAPI (lihat backend/README.md)
└── frontend/       <- Next.js App Router (lihat frontend/README.md)
```

## Quick Start

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # lalu isi sesuai kredensial kamu
python create_admin.py
uvicorn app.main:app --reload
```

**Frontend (terminal baru):**
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Buka `http://localhost:3000` untuk halaman user, dan `http://localhost:3000/admin/login`
untuk panel admin. Dokumentasi API backend otomatis ada di `http://localhost:8000/docs`.

## Status Implementasi

| Bagian | Status |
|---|---|
| Beranda (landing page) | ✅ Selesai |
| Upload & hasil prediksi (user) | ✅ Selesai (frontend + backend) |
| Login admin | ✅ Selesai |
| Dashboard admin (overview) | ✅ Selesai |
| Training Pool review (admin) | ✅ Selesai (frontend + backend) |
| Manajemen Model AI (admin) | ✅ Selesai (frontend + backend) |
| Training model (Colab) | 📓 Lihat notebook referensi di RPD Bagian 8 |
