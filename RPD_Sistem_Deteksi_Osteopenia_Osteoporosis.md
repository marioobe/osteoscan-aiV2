# RPD — Rencana Pengembangan Sistem Deteksi Osteopenia/Osteoporosis Berbasis AI

> Dokumen ini jadi panduan utama sebelum eksekusi coding (termasuk via opencode). Semua keputusan arsitektur sudah dikonfirmasi lewat diskusi sebelumnya — jangan diubah tanpa alasan kuat.

---

## 1. Ringkasan Proyek

**Nama Sistem:** OsteoScan AI *(nama sementara, bisa diganti)*

**Deskripsi singkat:**
Web aplikasi yang memungkinkan siapa saja mengunggah foto rontgen lutut, lalu sistem AI memprediksi apakah kondisi tulang termasuk **Normal**, **Osteopenia**, atau **Osteoporosis**. Model AI bisa ditingkatkan kualitasnya secara berkala lewat proses retraining yang dikontrol oleh admin, menggunakan data baru yang masuk dari pengguna (setelah melalui quality control).

**Target pengguna:**
- **Pengguna umum** — tidak perlu login, langsung upload & dapat hasil prediksi
- **Admin** — satu-satunya role yang perlu login, mengelola dataset, model AI, dan sistem secara keseluruhan

---

## 2. Keputusan Arsitektur Kunci

Bagian ini berisi keputusan-keputusan penting yang sudah disepakati. **Ini adalah pondasi sistem — jangan diubah sembarangan saat development.**

### 2.1 Model Akses (Tanpa Login untuk User)
- Web terbuka untuk siapa saja, **tidak ada sistem registrasi/login untuk user biasa**
- Login **hanya untuk admin**, lewat route terpisah (misal `/admin/login`)
- Untuk mengimbangi tidak adanya akun user, ditambahkan:
  - **Rate limiting** — batasi jumlah upload per sesi/IP (misal maksimal 5x per hari) untuk mencegah spam/abuse
  - **Disclaimer wajib** — user harus menyetujui pernyataan "ini bukan diagnosis medis resmi" sebelum bisa upload
  - **Session tracking sementara** — pakai session ID (disimpan di cookie/localStorage browser) untuk menampilkan riwayat scan **dalam sesi yang sama saja**, bukan riwayat permanen

### 2.2 Pipeline Training Model (Semi-Otomatis, BUKAN Real-time)

Ini poin paling kritis dari seluruh sistem. **Model TIDAK retrain otomatis setiap kali ada 1 foto baru diupload.** Alasannya:
- Training itu berat secara komputasi (butuh waktu lama, butuh GPU) — kalau dipaksa jalan tiap upload, server bisa macet
- 1 sample foto tidak cukup untuk membuat perubahan model yang berarti, malah berisiko membuat model "lupa" pola yang sudah dipelajari (*catastrophic forgetting*)
- Tanpa filter kualitas, data sampah bisa meracuni proses training (*data poisoning*)

**Alur yang benar:**

```
User upload foto
      |
      v
Foto disimpan (Cloudinary) + diprediksi pakai model yang SUDAH AKTIF (real-time, cepat)
      |
      v
Foto + hasil prediksi masuk "pool data calon training" (status: pending review)
      |
      v
Admin review foto-foto itu secara manual (cek kualitas gambar, konfirmasi/perbaiki label)
      |
      v
Admin approve foto-foto yang layak masuk dataset training
      |
      v
Setelah data baru terkumpul cukup, Admin TRIGGER retraining manual
      |
      v
Sistem kirim dataset (lama + baru) ke proses training (Google Colab, lewat API/manual export)
      |
      v
Training selesai -> sistem tampilkan metrik (accuracy, precision, recall per kelas)
      |
      v
Admin BANDINGKAN model baru vs model lama
      |
      v
  [Lebih baik?] --YA--> Admin aktifkan jadi model produksi
       |
       NO
       |
       v
  Model lama tetap dipakai (rollback otomatis)
```

### 2.3 Stack Teknologi

| Layer | Teknologi | Alasan |
|---|---|---|
| Frontend | React (atau Next.js) | Alur aplikasi stateful & multi-step (upload, loading, hasil), butuh komponen reusable untuk dashboard admin |
| Backend | Python — Flask atau FastAPI | Library AI/ML mayoritas di Python, gampang integrasi dengan model |
| Database | MySQL | Data terstruktur dengan relasi jelas (user-scan-hasil-model); kamu sudah familiar dari proyek EduTrack |
| Storage Foto | Cloudinary (cloud storage) | Persistent (tidak hilang saat redeploy), free tier cukup besar, ada fitur optimasi gambar bawaan |
| Training Model | Google Colab | Sudah direncanakan dari awal, cocok untuk proses training yang dipanggil sewaktu-waktu (bukan servis yang nyala 24/7), juga jadi solusi karena spek laptop terbatas |
| AI Framework | TensorFlow/Keras dengan **MobileNetV2** (Transfer Learning) | Sudah punya notebook referensi yang pernah dipakai untuk kasus serupa (klasifikasi pneumonia), tinggal disesuaikan jumlah kelas dan dataset |

> **Referensi kode training:** lihat Bagian 8 — notebook `UAS_Klasifikasi_XRay_Pneumonia_MobileNetV2.ipynb` jadi basis/template untuk training model osteoporosis ini.

### 2.4 Skema Warna & Style (Medical-Tech)

> **Catatan:** skema awal di bawah ini sempat direncanakan bertema terang, tapi setelah dieksplorasi ke desain aktual (lihat Bagian 7), arah final yang dipakai adalah **dark theme "deep clinical tech"** karena terasa lebih presisi dan tidak generic. Detail lengkap palet final ada di Bagian 7.1.

- **Konsep:** dark background (bukan putih) supaya kesan presisi & alat diagnostik profesional, bukan app kesehatan konsumer biasa
- **Aksen utama:** tetap biru-teal sesuai arahan awal, dipadankan dengan biru sekunder
- **Warna semantik hasil prediksi:**
  - Normal → hijau
  - Osteopenia → kuning/oranye (waspada)
  - Osteoporosis → merah/rose (perlu perhatian)
- **Tipografi:** kombinasi font display serif (`Fraunces`) untuk judul + sans-serif (`Inter`) untuk body + monospace (`JetBrains Mono`) untuk label teknis/data
- **Komponen kunci:** upload zone drag & drop dengan preview, loading state informatif, hasil prediksi dengan visual confidence score (progress bar), elemen visual bertema struktur tulang (trabekular) sebagai signature visual

---

## 3. Struktur Database (Gambaran Awal)

> Ini gambaran tabel inti. Bisa disesuaikan saat implementasi, tapi relasi dasarnya seperti ini.

| Tabel | Fungsi |
|---|---|
| `admins` | Data akun admin (username, password hash, role) |
| `scans` | Riwayat scan: session_id, url_foto (Cloudinary), hasil_prediksi, confidence_score, model_version_id, created_at |
| `training_pool` | Foto kandidat training: scan_id, status (pending/approved/rejected), label_final, reviewed_by, reviewed_at |
| `model_versions` | Riwayat versi model: nama_file_model, accuracy, precision, recall, status (active/inactive), trained_at |
| `training_jobs` | Log proses training: dataset_snapshot, status (running/done/failed), started_at, finished_at |
| `audit_logs` *(opsional, nice-to-have)* | Pencatatan aktivitas admin untuk akuntabilitas |

---

## 4. Fitur Sistem

### 4.1 Sisi Pengguna (Tanpa Login)

1. **Landing Page** — penjelasan singkat tentang sistem, disclaimer medis, tombol mulai scan
2. **Halaman Upload**
   - Drag & drop / pilih file foto rontgen lutut
   - Preview gambar sebelum submit
   - Checkbox persetujuan disclaimer (wajib dicentang)
3. **Halaman Hasil**
   - Tampilkan gambar yang diupload
   - Hasil prediksi (Normal/Osteopenia/Osteoporosis) dengan visual confidence score
   - Disclaimer ulang: "bukan pengganti diagnosis dokter"
4. **Riwayat Sesi** — daftar scan yang pernah dilakukan dalam sesi browser yang sama (bukan permanen)

### 4.2 Sisi Admin (Login Wajib)

1. **Login Admin** — autentikasi sederhana (email/username + password)
2. **Dashboard Overview**
   - Total scan (hari ini/bulan ini)
   - Distribusi hasil prediksi (chart)
   - Status model aktif saat ini
3. **Manajemen Dataset**
   - Upload folder dataset awal (untuk training pertama kali)
   - Lihat daftar foto di "pool data calon training"
   - Review per foto: approve/reject, koreksi label jika perlu
4. **Manajemen Model AI**
   - Lihat versi model aktif & riwayat versi sebelumnya
   - Tombol "Retrain Model" (trigger proses training)
   - Lihat status job training (running/selesai/gagal)
   - Lihat metrik performa model baru vs lama
   - Approve model baru jadi aktif, atau rollback ke versi lama
5. **Riwayat & Monitoring**
   - Lihat semua histori scan (filter by tanggal/hasil)
6. **Manajemen Admin (opsional, nice-to-have)** — kalau perlu lebih dari 1 admin

---

## 5. Tahapan Pengembangan (Saran Urutan Kerja)

Supaya tidak overwhelmed, kerjakan bertahap sesuai urutan ini:

1. **Tahap 1 — Frontend Statis (Prioritas Sekarang)**
   - Bangun tampilan landing page, halaman upload, halaman hasil (pakai data dummy/mock dulu)
   - Fokus ke UI/UX dulu, belum nyambung ke backend asli

2. **Tahap 2 — Backend Dasar + Database**
   - Setup Flask/FastAPI + MySQL
   - Endpoint dasar: terima upload foto, simpan ke Cloudinary, simpan record ke database

3. **Tahap 3 — Integrasi Model AI (Inference)**
   - Latih model pertama kali di Google Colab pakai dataset awal
   - Export model, load di backend, buat endpoint prediksi
   - Sambungkan frontend upload ke endpoint prediksi (hasil real, bukan dummy lagi)

4. **Tahap 4 — Admin Panel: Auth & Dashboard**
   - Sistem login admin
   - Dashboard overview dengan data asli dari database

5. **Tahap 5 — Admin Panel: Dataset & Training Pipeline**
   - Fitur review foto, approve/reject
   - Mekanisme trigger retraining (bisa mulai dari versi manual: admin export dataset, training di Colab, lalu upload model baru manual dulu — otomatisasi penuh via API bisa belakangan)

6. **Tahap 6 — Polish & Pengaman**
   - Rate limiting, disclaimer, session tracking
   - Testing keseluruhan alur, perbaikan bug

---

## 6. Catatan untuk Eksekusi via AI Coding Assistant (opencode)

Saat minta bantuan opencode untuk implementasi, beberapa hal yang perlu ditekankan supaya hasilnya konsisten dengan RPD ini:

- **Jangan biarkan AI membuat training berjalan otomatis di endpoint upload.** Endpoint upload hanya boleh: simpan foto + jalankan inference (prediksi) dengan model yang sudah ada.
- **Pisahkan jelas antara service prediksi dan service training** — secara kode maupun secara konsep, supaya tidak tercampur.
- **Selalu sertakan versioning untuk model** — jangan overwrite file model lama, simpan sebagai file baru dengan nama/versi berbeda supaya bisa rollback.
- Untuk tahap awal, training tidak perlu otomatis terhubung ke Colab via API — proses manual (export dataset, training, upload model baru) sudah cukup untuk skala tugas ini. Otomatisasi penuh adalah pengembangan lanjutan.

---

## 7. Landing Page — Patokan Desain (Sudah Dibuat)

Halaman utama (landing page) sudah dibuat sebagai **patokan visual & struktural** untuk seluruh sistem. File referensi: `halaman-utama-osteoscan.html` (statis HTML/CSS/JS — perlu dikonversi ke komponen React/Next.js saat implementasi sesuai Bagian 2.3).

**opencode WAJIB mengikuti file ini sebagai acuan desain**, bukan membuat desain baru dari nol. Tujuannya supaya seluruh halaman lain (upload, hasil, admin panel) konsisten secara visual dengan landing page ini.

### 7.1 Token Desain (Wajib Dipakai Konsisten di Seluruh Sistem)

**Warna (CSS variables):**
```css
--bg-deep: #0B1220        /* background utama */
--bg-panel: #101A2C       /* background card/panel */
--bg-panel-light: #16223A /* background panel level kedua */
--line: rgba(148, 175, 209, 0.14)        /* border tipis */
--line-bright: rgba(148, 175, 209, 0.28) /* border lebih jelas (hover) */
--text-primary: #EDF2FA   /* teks utama */
--text-secondary: #9FB1CC /* teks sekunder/deskripsi */
--text-muted: #5E7090     /* teks tersier/caption */
--teal: #2DD4BF           /* aksen utama, warna brand */
--teal-dim: rgba(45, 212, 191, 0.14)     /* background aksen redup */
--blue: #38BDF8           /* aksen sekunder */
--amber: #F5B454          /* warna semantik: Osteopenia (waspada) */
--rose: #F2737A           /* warna semantik: Osteoporosis (perhatian) */
/* Normal pakai hijau: #34D399 */
```

**Tipografi:**
- Display/judul: `Fraunces` (serif, untuk H1/H2, kesan presisi & elegan — bukan font medical generic)
- Body/teks: `Inter` (sans-serif, untuk paragraf dan UI umum)
- Mono/teknis: `JetBrains Mono` (untuk label data, status, eyebrow text, angka statistik)

**Prinsip layout:**
- Container max-width `1180px`, padding horizontal `32px`
- Border-radius konsisten: `7-9px` untuk button/input kecil, `12-16px` untuk card/panel besar
- Section padding vertikal `100px` (desktop), turun ke `64px` di mobile (`max-width: 900px`)

### 7.2 Struktur Halaman yang Sudah Dibangun

| Section | Fungsi | Catatan untuk Implementasi |
|---|---|---|
| **Header/Nav** (sticky) | Logo, link "Beranda / Cara Kerja / Kategori Hasil", tombol "Mulai Pemeriksaan" | Underline indicator otomatis pindah ke link yang aktif (lihat 8.3). Saat jadi React, ganti logic JS manual jadi berbasis `usePathname()` |
| **Hero** | Headline utama + deskripsi + CTA, dilengkapi panel visual simulasi hasil scan (gambar tulang, confidence bar, 3 kelas) | Panel scan di hero ini **statis/dummy** — nanti di halaman upload asli, panel serupa dipakai tapi datanya real dari hasil prediksi backend |
| **Disclaimer Strip** | Garis peringatan "bukan diagnosis medis resmi" | **Wajib tampil terus**, sesuai keputusan Bagian 2.1 soal disclaimer |
| **Flow (4 langkah)** | Unggah → Setujui Disclaimer → Model Menganalisis → Lihat Hasil | Ini representasi alur upload yang sesungguhnya — jadi acuan urutan step di halaman upload nanti |
| **Classes (3 kategori)** | Card Normal/Osteopenia/Osteoporosis dengan visual bar kepadatan | Bisa dipakai ulang sebagai komponen legend/keterangan di halaman hasil |
| **Admin Teaser** | Penjelasan fitur admin + mockup panel (versi model, status aktif, antrean review) | Ini cuma **showcase/preview**, bukan panel admin asli. Panel admin sungguhan dibangun terpisah dengan data real (lihat Bagian 4.2) |
| **CTA akhir** (`id="scan"`) | Tombol akhir "Unggah Foto Rontgen Sekarang" | Ini adalah **tujuan akhir** dari semua tombol "Mulai Pemeriksaan" di halaman (navbar & hero). Saat routing asli dibuat, ganti anchor `#scan` jadi link ke halaman/route upload sungguhan (misal `/upload`) |
| **Footer** | Disclaimer panjang, link "Masuk Admin" | **Penting:** "Masuk Admin" sengaja ditaruh di footer saja (bukan navbar) — ini keputusan desain final, jangan dipindah ke navbar lagi |

### 7.3 Behavior Interaktif yang Sudah Diimplementasikan

- **Underline navigasi dinamis** — link nav punya garis bawah yang muncul saat hover, dan menempel permanen di link yang sedang "aktif". Saat ini disimulasikan dengan JS sederhana (`classList.add/remove('active')` saat link nav diklik)
- **Reset underline saat ke CTA** — semua link bertujuan `#scan` (navbar maupun hero) akan **menghapus** underline aktif dari menu nav, karena section CTA bukan bagian dari menu Beranda/Cara Kerja/Kategori Hasil
- **Saat dikonversi ke React/Next.js:** ganti logic manual ini dengan deteksi route asli (`usePathname()` atau `useRouter()`), supaya status "aktif" mengikuti URL sungguhan, bukan sekadar klik

### 7.4 Yang BELUM Difungsikan (Perlu Dibangun saat Backend Siap)

Landing page ini murni **frontend statis/UI patokan** — berikut yang masih perlu disambungkan:
- Form upload foto sungguhan (saat ini cuma anchor link ke section CTA, belum ada elemen `<input type="file">` fungsional)
- Logika disclaimer checkbox yang benar-benar memblokir submit kalau belum dicentang
- Endpoint prediksi asli yang mengisi panel hasil (saat ini semua angka/hasil di panel scan adalah dummy/statis)
- Session tracking sungguhan untuk riwayat scan (lihat Bagian 2.1)
- Halaman/route terpisah untuk: Upload, Hasil, dan seluruh Admin Panel (Bagian 4.2) — landing page ini hanya mencakup halaman Beranda

---

## 8. Referensi Notebook Training: `UAS_Klasifikasi_XRay_Pneumonia_MobileNetV2.ipynb`

Notebook ini sebelumnya dipakai untuk klasifikasi pneumonia (2 kelas: Normal/Pneumonia) dan jadi **basis/template** untuk training model osteoporosis ini, karena arsitekturnya (MobileNetV2 + Transfer Learning) cocok juga dipakai untuk klasifikasi citra rontgen lutut. Alasan MobileNetV2 dipilih juga relevan dengan kondisi laptop kamu yang spek terbatas — model ini ringan dan training-nya tetap bisa jalan lancar di Google Colab (gratis, pakai GPU dari Google).

### 8.1 Struktur Notebook (32 cell)

| Bagian | Isi |
|---|---|
| Import Library | TensorFlow/Keras, MobileNetV2, ImageDataGenerator, sklearn metrics, matplotlib, seaborn |
| Setup Dataset | Mount Google Drive, ekstrak dataset, load dengan `ImageDataGenerator` (split otomatis 80:20) |
| Bangun Model | Load MobileNetV2 (`weights='imagenet'`), bekukan base model (`trainable = False`), tambah `GlobalAveragePooling2D` + `Dense` output |
| Training | `model.fit()` dengan `EarlyStopping` (monitor `val_loss`, patience 2) |
| Evaluasi | Classification report, confusion matrix, visualisasi grafik akurasi/loss |
| Simpan Model | Export ke format `.keras`, disimpan ke Google Drive |
| Uji 1 Gambar | Load model, prediksi single image |
| UI Demo | Gradio (opsional) dan Streamlit + localtunnel untuk demo cepat di Colab |

### 8.2 Detail Teknis yang Dipakai (dari notebook lama)

```python
# Arsitektur dasar
img_height, img_width = 224, 224
batch_size = 32

base_model = MobileNetV2(input_shape=(224, 224, 3), include_top=False, weights='imagenet')
base_model.trainable = False  # freeze base model di awal

x = base_model.output
x = GlobalAveragePooling2D()(x)
predictions = Dense(2, activation='softmax')(x)  # <- ini yang perlu diubah jadi 3

model.compile(optimizer='adam',
              loss='sparse_categorical_crossentropy',
              metrics=['accuracy'])

# Training
early_stop = EarlyStopping(monitor='val_loss', patience=2, restore_best_weights=True)
epochs = 10
```

### 8.3 Penyesuaian yang WAJIB Dilakukan untuk Kasus Osteoporosis

Karena kasus kamu beda dari notebook asal (pneumonia = 2 kelas, kasus kamu = **3 kelas**), ini hal-hal yang harus disesuaikan saat dipakai ulang:

1. **Jumlah neuron output** — ubah `Dense(2, activation='softmax')` jadi `Dense(3, activation='softmax')` untuk 3 kelas: Normal, Osteopenia, Osteoporosis
2. **Struktur folder dataset** — pastikan folder dataset punya 3 subfolder sesuai nama kelas, karena `ImageDataGenerator.flow_from_directory()` otomatis baca label dari nama folder:
   ```
   Dataset_Rontgen_Lutut/
   ├── Normal/
   ├── Osteopenia/
   └── Osteoporosis/
   ```
3. **Label mapping** — saat decode hasil prediksi (`np.argmax`), pastikan urutan index sesuai urutan folder (biasanya alfabetis: Normal=0, Osteopenia=1, Osteoporosis=2 — **cek ulang** dengan `train_gen.class_indices` agar tidak salah mapping)
4. **Penamaan file model** — ganti `mobilenetv2_pneumoniaV2.keras` jadi sesuatu yang sesuai konvensi versioning di Bagian 3 (misal `osteo_model_v1.keras`, `osteo_model_v2.keras`, dst — **jangan overwrite** file lama, ini penting untuk rollback)
5. **Evaluasi metrik per kelas** — karena ada 3 kelas (bukan 2), classification report dan confusion matrix otomatis menyesuaikan, tapi perlu diperhatikan kalau dataset osteoporosis biasanya **tidak seimbang** (jumlah data Normal biasanya lebih banyak dari Osteopenia/Osteoporosis) — pertimbangkan `class_weight` di `model.fit()` kalau hasil training bias ke satu kelas
6. **Bagian UI Demo (Gradio/Streamlit)** — ini bisa diabaikan untuk kebutuhan produksi, karena sistem kamu sudah punya frontend sendiri (React/Next.js). Bagian ini hanya berguna untuk **uji cepat model** di Colab sebelum diintegrasikan ke backend asli.

### 8.4 Posisi Notebook Ini dalam Pipeline Sistem

Mengacu ke alur di **Bagian 2.2**, notebook ini berperan di tahap:

```
Admin trigger retraining
      |
      v
[NOTEBOOK INI DIJALANKAN DI COLAB] <- training ulang dengan dataset lama + data baru
      |
      v
Export model (.keras) -> upload manual ke sistem / lewat admin panel
      |
      v
Sistem evaluasi & admin approve/reject model baru
```

Untuk tahap awal (sesuai Bagian 6), proses ini **manual**: admin export dataset dari sistem, upload ke Drive, jalankan notebook ini di Colab, lalu upload hasil model `.keras` balik ke sistem lewat admin panel. Integrasi otomatis (Colab dipanggil langsung lewat API dari backend) adalah pengembangan lanjutan, bukan prioritas sekarang.

---

## 9. Pengembangan Lanjutan (Nice-to-Have, Bukan Prioritas Sekarang)

- Audit log aktivitas admin
- Multi-admin dengan role berbeda (super admin vs admin biasa)
- Notifikasi otomatis ke admin saat pool data training sudah mencapai jumlah tertentu
- Integrasi otomatis penuh Colab via API/webhook (tanpa proses manual)
- Export laporan statistik dalam bentuk PDF

---

## 10. Perubahan — Fitur "Mulai Training" di Admin Panel

### 10.1 Status: Dihapus/Dinonaktifkan per 19 Juni 2026

Fitur tombol "Mulai Training" di halaman Admin Panel → Manajemen Model AI beserta
seluruh endpoint backend yang mendukungnya (trigger, manifest, jobs list, cancel)
telah **dihapus**.

### 10.2 Alasan

Fitur "Mulai Training" hanya melatih model dari sampel manifest yang baru diupload
user (jumlah sangat kecil, contoh 6 gambar), **bukan** dari dataset asli yang lengkap
(~300–630 gambar per kelas di Google Drive). Akibatnya model yang dihasilkan lewat
jalur ini kualitasnya tidak bisa diandalkan secara statistik.

### 10.3 Workflow Training yang Benar

a. Jalankan notebook `eVOsteoScan_MobileNetV2_Dense_UPDATED.ipynb` secara **MANUAL**
   di Google Colab, pastikan menggunakan dataset lengkap dari Google Drive
   (jangan isi `API_BASE_URL`/`JOB_TOKEN` di Training Config supaya tidak skip
   ke manifest kecil).
b. Setelah training selesai dan model gabungan (`osteo_full_model.keras`) tersimpan,
   download file tersebut.
c. Upload manual lewat Admin Panel → Manajemen Model AI → **"+ Upload Model Baru"**
   (menggunakan endpoint `POST /api/admin/models/upload`).

### 10.4 Catatan untuk Pengembangan ke Depan

Kalau suatu saat ingin membangun fitur retraining otomatis dari feedback user,
itu harus **menggabungkan** sampel baru **DENGAN** dataset asli yang lengkap,
bukan menggantikannya.
