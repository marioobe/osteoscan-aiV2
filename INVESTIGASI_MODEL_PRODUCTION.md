# LAPORAN INVESTIGASI ASAL-USUL `best_model.keras`

---

## 1. POIN 1 — Timestamp & File Lain

**File model production:**
- `C:\xampp\htdocs\osteoscan-ai\backend\app\ml\model_versions\best_model.keras`
- Created: **Fri Jun 19 01:57:33 2026**
- Modified: **Fri Jun 19 01:57:33 2026**
- Size: **26,522,545 bytes** (~26.5 MB)

**File lain di folder model_versions/** — hanya 1 file:
- `README.txt` (184 bytes, dibuat 00:45:36)

**File di OUTPUT_DARI_COLAB:**
| File | Size | Created |
|------|------|---------|
| `osteo_classifier_dense.keras` | **4,378,502 bytes** (~4.4 MB) | Fri Jun 19 13:08:46 2026 |
| `class_indices.json` | 49 bytes | Fri Jun 19 13:08:41 2026 |
| Notebook `.ipynb` | 258 KB | Fri Jun 19 13:09:56 2026 |

**Catatan:** `best_model.keras` (01:57) dibuat **~11 jam SEBELUM** file di OUTPUT_DARI_COLAB (13:08). Ini membuktikan `best_model.keras` berasal dari sesi training yang **BERBEDA** dengan notebook yang ada di folder ini.

---

## 2. POIN 2 — Riwayat Database

**Tabel `model_versions` — hanya 1 record:**
| id | file_name | acc | prec | rec | f1 | status | trained_at | notes |
|----|-----------|-----|------|-----|----|--------|------------|-------|
| 1 | `best_model.keras` | **0.09** | **0.09** | **0.09** | **0.09** | **active** | 2026-06-19 01:57:33 | *(kosong)* |

Semua metrik = **0.09** — nilai ini tidak realistis, kemungkinan admin lupa isi atau pakai nilai default saat upload.

**Tabel `training_jobs` — hanya 1 record:**
| id | status | dataset_snapshot_info | token | started_at | finished_at | error |
|----|--------|-----------------------|-------|------------|-------------|-------|
| 1 | **failed** | 6 sampel (2 Normal, 1 Osteopenia, 3 Osteoporosis) | `61397016c1c547d284b242c67a9f8938` | 2026-06-19 **15:23:54** | 2026-06-19 07:24:37 | "Dibatalkan oleh admin" |

Job training #1 dimulai **14 jam setelah** `best_model.keras` dibuat — job ini adalah percobaan training KEDUA yang gagal/dibatalkan. Tidak ada kaitannya dengan `best_model.keras`.

**Route upload model:** Ada 2 mekanisme upload:
1. `POST /api/admin/models/upload` — manual (admin upload langsung)
2. `POST /api/admin/training/{job_id}/upload-model` — otomatis dari Colab (dengan token job)

Database tidak mencatat mana yang dipakai, tapi karena timestamp ModelVersion (01:57) cocok persis dengan file timestamp, `best_model.keras` kemungkinan **diupload manual** via endpoint `/api/admin/models/upload`.

---

## 3. POIN 3 — Semua Notebook/Script Training

**Hanya 1 notebook ditemukan di seluruh project:**

`OUTPUT_DARI_COLAB/eVOsteoScan_MobileNetV2_Dense.ipynb`

**Arsitektur head classifier di notebook ini:**
```
Dense(256, relu, kernel_regularizer=l2(1e-4))   → 327,936 params
BatchNormalization()                              → 1,024 params
Dropout(0.5)
Dense(128, relu, kernel_regularizer=l2(1e-4))    → 32,896 params
Dropout(0.4)
Dense(3, softmax, kernel_regularizer=l2(1e-4))   → 387 params
Total: 362,243 params
```

Disimpan sebagai **model terpisah** (`Sequential`, input vektor 1280). Ukuran file: **4.4 MB**.

**Arsitektur production `best_model.keras`:**
```
Dense(128, relu)        → (single hidden layer)
Dropout(0.5)
Dense(3, softmax)
```
Model **gabungan** (MobileNetV2 + head jadi satu Keras Model). Total: **158 layer, 6,473,931 params**. Ukuran file: **26.5 MB**.

**Tidak ada notebook/script lain** yang menghasilkan arsitektur dengan 1 hidden layer 128 + Dropout 0.5 seperti `best_model.keras`.

---

## 4. POIN 4 — Ketidakcocokan

**TIDAK ADA** notebook/script di project ini yang menghasilkan arsitektur `best_model.keras` yang aktif di production. Perbedaan detail:

| Aspek | `best_model.keras` (production) | Notebook Colab yang ada |
|-------|-------------------------------|------------------------|
| **Tipe model** | Gabungan (end-to-end) | 2-stage (extractor + classifier pisah) |
| **Jumlah layer Dense** | **1 hidden layer** (128) | **2 hidden layers** (256 → 128) |
| **BatchNormalization** | **Tidak ada** | Ada (setelah Dense 256) |
| **Dropout rate** | 0.5 | 0.5 dan 0.4 |
| **L2 regularization** | Tidak ada (atau default) | `kernel_regularizer=l2(1e-4)` |
| **Input** | (224,224,3) langsung | Vektor fitur 1280 (setelah MobileNetV2) |
| **Preprocessing** | **`/255.0`** | **`preprocess_input`** dari mobilenet_v2 |
| **Total params** | 6,473,931 | 362,243 (classifier only) |
| **File size** | 26.5 MB (full model) | 4.4 MB (classifier only) |

---

## KESIMPULAN

`best_model.keras` yang aktif di production **BUKAN berasal dari notebook `eVOsteoScan_MobileNetV2_Dense.ipynb`** yang tersimpan di folder `OUTPUT_DARI_COLAB`. Model ini dibuat oleh **sesi training Colab yang berbeda** (mungkin notebook lain yang tidak disimpan ke project ini). Ciri-ciri model ini:
- Arsitektur lebih sederhana (1 hidden layer 128, tanpa BatchNorm, tanpa L2)
- Preprocessing `/255.0` (berbeda dengan `preprocess_input` di notebook)
- Model digabung jadi satu (MobileNetV2 + head) — ini tidak dilakukan di notebook manapun

Tidak ada git history atau log di database yang bisa melacak notebook asli yang menghasilkan model ini. Semua metrik di database (0.09) kemungkinan adalah nilai default saat upload yang tidak diisi dengan benar.
