# OsteoScan AI — Backend (FastAPI)

Backend untuk sistem deteksi Osteopenia/Osteoporosis berbasis AI.
Lihat RPD lengkap di file `RPD_Sistem_Deteksi_Osteopenia_Osteoporosis.md` untuk konteks arsitektur.

## Setup Awal

1. **Buat virtual environment & install dependency**
   ```bash
   python -m venv venv
   source venv/bin/activate   # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Siapkan file `.env`**
   ```bash
   cp .env.example .env
   ```
   Lalu isi `DATABASE_URL`, `CLOUDINARY_*`, dan `JWT_SECRET_KEY` dengan nilai asli.

3. **Siapkan database MySQL**
   Buat database kosong dulu (misal lewat phpMyAdmin/MySQL Workbench):
   ```sql
   CREATE DATABASE osteoscan_db;
   ```
   Tabel-tabel akan otomatis dibuat saat aplikasi pertama kali dijalankan.

4. **Siapkan model AI**
   Training model dilakukan di Google Colab (lihat notebook referensi).
   Setelah selesai, taruh file `.keras` hasil training di:
   ```
   app/ml/model_versions/osteo_model_v1.keras
   ```
   Pastikan nama file ini sesuai dengan `ACTIVE_MODEL_PATH` di file `.env`.

5. **Buat akun admin pertama**
   ```bash
   python create_admin.py
   ```

6. **Jalankan server**
   ```bash
   uvicorn app.main:app --reload
   ```
   Server berjalan di `http://localhost:8000`, dokumentasi API otomatis di `http://localhost:8000/docs`.

## Struktur Folder

```
backend/
├── app/
│   ├── core/          -> konfigurasi, database, security, dependency auth
│   ├── models/        -> model SQLAlchemy (tabel database)
│   ├── schemas/        -> Pydantic schema (validasi request/response)
│   ├── routers/        -> endpoint API
│   ├── services/        -> logika bisnis (Cloudinary, ML inference)
│   ├── ml/
│   │   └── model_versions/  -> tempat menyimpan file model .keras
│   └── main.py          -> entry point aplikasi
├── create_admin.py      -> script buat akun admin
├── requirements.txt
└── .env.example
```

## Catatan Penting (Wajib Dibaca)

- **Tidak ada auto-retrain.** Endpoint upload (`/api/scan/upload`) hanya melakukan
  prediksi pakai model yang sudah aktif. Training model dilakukan manual di luar
  sistem ini (Google Colab), lalu hasil modelnya diupload lewat endpoint admin.
- **Model versioning wajib.** Jangan pernah menimpa file model lama. Setiap model
  baru harus disimpan dengan nama file berbeda (lihat tabel `model_versions`).
- **Endpoint upload dibatasi rate limit** (default 5x/hari per IP) sesuai keputusan
  di RPD — bisa diubah lewat `.env` (`RATE_LIMIT_UPLOAD`).

## Perubahan per 19 Juni 2026

Fitur "Mulai Training" di Admin Panel **dihapus** karena hanya melatih model dari
sampel kecil hasil upload user, bukan dari dataset lengkap Google Drive.
Endpoint `POST /api/admin/training/{job_id}/upload-model` tetap aktif untuk
kompatibilitas dengan Colab notebook.
Workflow training yang benar: jalankan notebook di Google Colab secara manual
dengan dataset lengkap, lalu upload hasil `.keras` via `POST /api/admin/models/upload`.
