# SUMMARY PERUBAHAN ADMIN PANEL — OsteoScan AI

Dibuat: 19 Juni 2026

---

## 1. BACKEND (FastAPI)

### 1.1 File Baru: `backend/app/routers/admin_scans.py`

Endpoint baru untuk CRUD scan dari sisi admin:

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/admin/scans` | List semua scan (terbaru di atas) |
| PATCH | `/api/admin/scans/{scan_id}` | Update session_id (bisa diisi nama pasien) |
| DELETE | `/api/admin/scans/{scan_id}` | Hapus scan |

Auth: Bearer token JWT admin (via `get_current_admin`).

### 1.2 File Diedit: `backend/app/schemas/admin.py`

Ditambahkan schema:

```python
class ScanAdminResponse(BaseModel):
    """Data scan untuk ditampilkan di dashboard admin."""
    id: int
    session_id: str
    image_url: str
    predicted_class: str
    confidence_score: float
    created_at: datetime

class UpdateScanRequest(BaseModel):
    """Request untuk update data scan dari admin."""
    session_id: Optional[str] = None
```

### 1.3 File Diedit: `backend/app/main.py`

Registrasi router baru:
```python
from app.routers import admin_scans
app.include_router(admin_scans.router)
```

---

## 2. FRONTEND (Next.js)

### 2.1 File Diedit: `frontend/src/lib/api.js`

Ditambahkan 3 fungsi API:

```javascript
getAllScans(token)        → GET  /api/admin/scans
updateScan(token, id, data) → PATCH /api/admin/scans/{id}
deleteScan(token, id)     → DELETE /api/admin/scans/{id}
```

### 2.2 Redesain Total: `frontend/src/app/admin/dashboard/page.js`

**Layout baru:**
- **Header** dengan logo + tombol Beranda & Keluar
- **4 Stat Cards** dengan icon SVG:
  - Total Scans (icon chart-bar, teal)
  - Normal (icon check-circle, hijau `#34D399`)
  - Osteopenia (icon warning, amber `#F5B454`)
  - Osteoporosis (icon x-circle, rose `#F2737A`)
- **Bar Chart** distribusi diagnosis (3 bar: Normal, Osteopenia, Osteoporosis)
- **Pie Chart SVG** proporsi hasil (lingkaran dengan segmen warna)
- **Tabel Riwayat Scan** dengan kolom:
  - Sesi (session_id) — bisa diedit inline (ganti jadi nama pasien)
  - Diagnosis — badge warna sesuai kelas
  - Confidence — progress bar + angka persen
  - Tanggal — format Indonesia
  - X-Ray — tombol "Lihat" yang buka modal
  - Aksi — tombol Edit (pencil) & Hapus (trash)
- **Navigasi cepat** ke Training Pool & Manajemen Model AI
- **Modal** untuk preview X-Ray ukuran penuh

**State management:**
- `stats` + `scans` di-fetch via `Promise.all` saat mount
- `editingScan` + `editSessionId` untuk inline edit
- `expandedScan` untuk image modal
- Token validation + redirect ke `/admin/login` jika tidak valid

### 2.3 Polish: `frontend/src/app/admin/models/page.js`

**Ditambahkan:**
- **Status Model Aktif card** di bagian atas (sebelum daftar model):
  - 3 kolom info: Versi Model, Accuracy, Status (dengan dot animasi)
  - Icon brain dengan gradient teal-to-cyan
- Loading spinner saat fetch data
- Icon SVG untuk empty state
- Animasi spin pada tombol "Aktifkan" saat loading

### 2.4 Polish: `frontend/src/app/admin/training-pool/page.js`

**Ditambahkan:**
- Header konsisten dengan halaman admin lain (logo + tombol Dashboard & Keluar)
- **Image Modal** — klik gambar untuk preview full size
- Loading spinner dengan teks
- Icon SVG untuk empty state
- Animasi spin pada tombol "Setujui" saat loading

---

## 3. DATA FLOW

### Dashboard Page
```
Mount → cek token di localStorage
       → redirect /admin/login jika null
       → Promise.all([getDashboardStats(), getAllScans()])
         → stats → stat cards + charts
         → scans → tabel + modal
```

### Edit Session ID (Inline)
```
Klik icon pencil → set editingScan = scan.id
                  → tampilkan input field
Isi nama → klik save (centang)
         → PATCH /api/admin/scans/{id} { session_id }
         → update state lokal
```

### Delete Scan
```
Klik icon hapus → confirm dialog
                → DELETE /api/admin/scans/{id}
                → filter state (remove dari array)
```

### Image Preview
```
Klik "Lihat" / gambar → set expandedScan = item.id
                      → render modal dengan <img>
Klik backdrop / X    → set expandedScan = null
```

---

## 4. DEPENDENCIES

Frontend: Next.js 14.2.5, React 18, Tailwind CSS 3 (no additional packages)
Backend: FastAPI, SQLAlchemy, Pydantic (existing — no changes)

---

## 5. VERIFIKASI

- ✅ `next build` — Compiled successfully, 0 errors
- ✅ Python syntax check — 3 files OK
- ✅ ESLint — 0 errors (linter configured)

---

## 6. PERBAIKAN — 19 Juni 2026 (Ben Nahak)

### 6.1 Aktivasi Model Otomatis via Admin Panel

**File diedit:** `backend/app/routers/admin_models.py`

Sebelumnya: admin klik "Aktifkan" hanya update status di database, tapi `ACTIVE_MODEL_PATH` di `.env` tetap mengarah ke file lama. Perlu restart manual.

Sekarang: saat admin klik "Aktifkan":
- ✅ `ACTIVE_MODEL_PATH` di `.env` langsung diperbarui ke nama file model baru
- ✅ Cache model di-*reset* (`ml_inference_service._model = None`)
- ✅ Prediksi berikutnya langsung pakai model baru — **tanpa restart server**

### 6.2 Fix Kompatibilitas Keras (quantization_config)

**File diedit:** `backend/app/services/ml_inference_service.py`

Masalah: Model `best_model.keras` disimpan dengan Keras versi lebih baru yang menyertakan `quantization_config` di konfigurasi layer `Dense`. Keras 3.12.1 yang terinstall tidak mengenali parameter ini, menyebabkan error deserialisasi.

Solusi: Monkey-patch `Dense.__init__` untuk menghapus `quantization_config` dari kwargs sebelum inisialisasi layer, lalu dikembalikan ke fungsi asli setelah model selesai dimuat.

Juga ditambahkan:
- ✅ Fallback prediksi simulasi jika file model belum ada
- ✅ Cek `os.path.exists()` sebelum load model (cegah error file not found)

### 6.3 Infrastruktur

- ✅ TensorFlow CPU 2.17.0 + dependensi ML terinstall
- ✅ `.env` — `ACTIVE_MODEL_PATH` diubah ke `best_model.keras`
- ✅ Git 2.45.2 terinstall untuk version control

---

## 7. CREDENTIALS

- **Username admin:** `admin`
- **Password admin:** `admin123`
- **Author:** ben nahak
