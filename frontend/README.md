# OsteoScan AI — Frontend (Next.js App Router)

Konsumsi API dari backend FastAPI. Lihat RPD lengkap di
`RPD_Sistem_Deteksi_Osteopenia_Osteoporosis.md` untuk konteks arsitektur,
dan Bagian 7 khususnya untuk token desain (warna, font, dll).

## Setup Awal

1. **Install dependency**
   ```bash
   npm install
   ```

2. **Siapkan environment variable**
   ```bash
   cp .env.local.example .env.local
   ```
   Pastikan `NEXT_PUBLIC_API_URL` mengarah ke backend yang sedang berjalan
   (default `http://localhost:8000`).

3. **Jalankan dev server**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Struktur Folder

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.js              -> Beranda (landing page)
│   │   ├── upload/page.js        -> Halaman upload foto rontgen
│   │   ├── hasil/page.js          -> Halaman hasil prediksi
│   │   ├── admin/
│   │   │   ├── login/page.js      -> Login admin
│   │   │   └── dashboard/page.js   -> Dashboard overview admin
│   │   ├── layout.js              -> Root layout
│   │   └── globals.css
│   ├── components/
│   │   ├── Navbar.jsx              -> Navbar reusable (active state berbasis route)
│   │   └── Footer.jsx              -> Footer reusable (link "Masuk Admin" di sini)
│   └── lib/
│       ├── api.js                  -> Semua fungsi pemanggilan API backend
│       └── session.js               -> Helper session_id tanpa login (localStorage)
├── tailwind.config.js                -> Token warna & font (samakan dengan RPD Bagian 7.1)
└── .env.local.example
```

## Catatan Penting

- **"Masuk Admin" sengaja hanya ada di footer**, tidak di navbar — ini keputusan desain
  final, jangan dipindahkan (lihat komentar di `components/Footer.jsx`).
- **Halaman admin yang belum dibuat:** Training Pool review & Manajemen Model AI
  (RPD Bagian 4.2 poin 3 & 4). Endpoint backend-nya sudah siap, tinggal dibuatkan
  halaman React mengikuti pola proteksi token yang sama seperti
  `app/admin/dashboard/page.js` (cek token di localStorage, redirect ke
  `/admin/login` kalau tidak ada).
- **Token admin disimpan di `localStorage`** dengan key `osteoscan_admin_token`.
  Untuk skala tugas ini sudah cukup; kalau mau lebih aman ke depannya bisa
  dipindah ke httpOnly cookie.
- **Session tracking user** (tanpa login) memakai `localStorage` key
  `osteoscan_session_id`, dibuat otomatis lewat `lib/session.js`.
