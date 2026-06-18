# Ringkasan Perubahan — Admin Panel & Landing Page

## 1. Server Scripts (Manajemen Server)
| File | Perubahan |
|------|-----------|
| `start-server.ps1` | Script untuk launch backend (uvicorn) + frontend (Next.js) di window terpisah; dukungan flag `-Background` |
| `stop-server.ps1` | Hentikan kedua server via PID file + fallback WMI |
| `start-server.ps1` | **Fix:** `Start-Process` tidak bisa jalankan `npm.cmd` langsung → ganti ke `cmd /c cd /d "{dir}" && npm run dev` |
| `stop-server.ps1` | **Fix:** `$pid` adalah variabel read-only PowerShell → rename ke `$procId`; suppress output WMI dengan `$null =` |

## 2. Backend — API Model Metadata
| Endpoint | Method | Deskripsi |
|----------|--------|-----------|
| `/api/admin/models/{model_id}` | `PATCH` | Update metadata model (accuracy, precision_score, recall_score, f1_score, notes) |
| `/api/models/active` | `GET` | **Baru** — endpoint publik (tanpa JWT), mengembalikan model dengan status `active` |

### Schema: `ModelUpdateRequest`
```json
{
  "accuracy": 0.871,
  "precision_score": 0.854,
  "recall_score": 0.863,
  "f1_score": 0.858,
  "notes": "string"
}
```

### File Backend Baru/Diubah
| File | Perubahan |
|------|-----------|
| `backend/app/routers/public_models.py` | **Baru** — router publik untuk akses model aktif |
| `backend/app/routers/admin_models.py` | Ditambah endpoint `PATCH /{model_id}` |
| `backend/app/schemas/admin.py` | Ditambah `ModelUpdateRequest`, `f1_score` di `ModelVersionResponse` |
| `backend/app/main.py` | Register `public_models_router` |

## 3. Database — Migration
```sql
ALTER TABLE model_versions ADD COLUMN f1_score DOUBLE DEFAULT NULL;
UPDATE model_versions SET f1_score = 0.858 WHERE id = 1;
```

### Data Model Aktif (id=1)
| Kolom | Nilai |
|-------|-------|
| file_name | `best_model.keras` |
| accuracy | 0.871 |
| precision_score | 0.854 |
| recall_score | 0.863 |
| f1_score | 0.858 |
| status | active |

## 4. Frontend — Admin Models (`/admin/models`)
| Komponen | Perubahan |
|----------|-----------|
| Edit per baris | Tombol "Edit" untuk update accuracy, precision, recall, f1_score, notes (input terpisah per model) |
| Upload form | Ditambah input `f1_score` |
| Status card | **Versi Model** pindah ke baris sendiri (`break-all`); grid metrik jadi `md:grid-cols-5` |
| API client (`api.js`) | Ditambah `updateModelVersion(token, modelId, data)` |

## 5. Frontend — Landing Page (`/`) — Admin Teaser
| Bagian | Sebelum | Sesudah |
|--------|---------|---------|
| Data metrik | Statis hardcode (`94.1%`, `93.8%`, dll) | **Dinamis** — fetch dari `/api/models/active` |
| Nama model | `osteo_model_v3.keras` | `activeModel.file_name` |
| Loading state | Tidak ada | Skeleton `animate-pulse` di semua 6 card |
| Kartu fitur | 3 card (Tinjau Data Masuk, Latih Ulang, Bandingkan) | **Dihapus** beserta `AdminFeature` component |
| `ConsoleRow` component | Dipakai | **Dihapus** (tidak terpakai) |

### Mapping Data Dinamis
```
Nilai Statis         → Dinamis
──────────────────────────────────────────────────
osteo_model_v3.keras → activeModel?.file_name
94.1%                → (activeModel?.accuracy * 100).toFixed(1) + '%'
93.8%                → (activeModel?.precision_score * 100).toFixed(1) + '%'
93.5%                → (activeModel?.recall_score * 100).toFixed(1) + '%'
93.6%                → (activeModel?.f1_score * 100).toFixed(1) + '%'
Aktif                → ternary activeModel?.status === 'active'
```

## 6. Environment & Fixes
| Issue | Fix |
|-------|-----|
| `.next` cache corrupt (Cannot find module './819.js') | Hapus folder `.next`, rebuild |
| pymysql SSL `MemoryError` di Windows | Tambah `?ssl_disabled=True` ke `DATABASE_URL` di `.env` |

## 7. File Baru / Diubah — Ringkasan

```
backend/
├── app/
│   ├── routers/
│   │   └── public_models.py          ← BARU
│   ├── schemas/admin.py              ← DIUBAH (+ f1_score, ModelUpdateRequest)
│   ├── routers/admin_models.py       ← DIUBAH (+ PATCH endpoint)
│   └── main.py                       ← DIUBAH (+ register public router)
├── .env                              ← DIUBAH (+ ssl_disabled=True)
│
frontend/
├── src/
│   ├── app/
│   │   ├── page.js                   ← DIUBAH (client component, fetch dinamis)
│   │   └── admin/models/page.js      ← DIUBAH (edit, grid 5-kolom, f1_score)
│   └── lib/api.js                    ← DIUBAH (+ updateModelVersion)
│
root/
├── start-server.ps1                  ← BARU / DIUBAH
├── stop-server.ps1                   ← BARU / DIUBAH
└── SUMMARY_PERUBAHAN_ADMIN_PANEL.md  ← FILE INI
```
