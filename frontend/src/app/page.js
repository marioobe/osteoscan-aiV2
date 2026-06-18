import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

/**
 * Halaman Beranda -- konversi dari file patokan `halaman-utama-osteoscan.html`
 * (lihat RPD Bagian 7 untuk detail token desain & struktur section).
 *
 * Section "Admin Teaser" di sini murni SHOWCASE/preview, bukan panel admin asli
 * (panel admin asli ada di /admin/dashboard).
 */
export default function HomePage() {
  return (
    <>
      <Navbar />

      <main className="max-w-[1180px] mx-auto px-8">
        {/* ============ HERO ============ */}
        <section className="pt-24 pb-0 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[12.5px] text-teal bg-teal-dim border border-teal/25 px-3 py-1.5 rounded-full mb-7">
              <span className="w-1.5 h-1.5 rounded-full bg-teal" />
              MOBILENETV2 · TRANSFER LEARNING
            </span>

            <h1 className="font-display font-medium text-[54px] leading-[1.08] tracking-tight mb-6">
              Baca kepadatan
              <br />
              tulangmu, <em className="italic font-normal bg-gradient-to-r from-teal to-blue bg-clip-text text-transparent">sebelum</em>
              <br />
              ia membaca dirimu.
            </h1>

            <p className="text-[16.5px] leading-relaxed text-text-secondary max-w-[480px] mb-9">
              Unggah hasil rontgen lutut, dan sistem akan menganalisis pola kepadatan tulang untuk
              membantu mengidentifikasi indikasi awal Osteopenia atau Osteoporosis — dalam
              hitungan detik, tanpa perlu mendaftar.
            </p>

            <div className="flex items-center gap-5 mb-11">
              <Link
                href="/upload"
                className="text-[15px] font-semibold text-[#062220] bg-teal px-6.5 py-4 rounded-lg inline-flex items-center gap-2.5 hover:bg-[#5EEAD4] hover:-translate-y-0.5 transition-all"
              >
                Unggah Foto Rontgen
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="#062220"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <a href="#flow" className="text-[14.5px] font-medium text-text-secondary border-b border-line-bright pb-0.5 hover:text-text-primary hover:border-text-primary transition-colors">
                Lihat cara kerjanya
              </a>
            </div>

            <div className="flex gap-8 pt-7 border-t border-line">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[21px] font-medium">3 Kelas</span>
                <span className="text-[12.5px] text-text-muted">Normal · Osteopenia · Osteoporosis</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[21px] font-medium">&lt; 5 detik</span>
                <span className="text-[12.5px] text-text-muted">Waktu rata-rata analisis</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[21px] font-medium">224×224</span>
                <span className="text-[12.5px] text-text-muted">Resolusi input citra</span>
              </div>
            </div>
          </div>

          {/* Panel visual simulasi hasil scan -- dummy/statis (RPD 7.4) */}
          <div className="bg-bg-panel border border-line rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-line">
              <span className="font-mono text-[12px] text-text-muted tracking-wide">
                CITRA_RONTGEN_LUTUT_07.JPG
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-teal">
                <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse" />
                MENGANALISIS
              </span>
            </div>

            <div className="relative h-[280px] flex items-center justify-center border-b border-line bg-bg-deep">
              <svg width="132" height="220" viewBox="0 0 80 140" fill="none" className="opacity-90">
                <path
                  d="M30 4C24 4 20 9 21 15c-5 1-8 6-6 12 1 3 3 5 6 6-1 4-1 9 0 13-3 1-5 4-5 8 0 5 4 9 8 9 1 0 2 0 3-1l-1 30c0 4 3 8 7 8h7c4 0 7-4 7-8l-1-30c1 1 2 1 3 1 4 0 8-4 8-9 0-4-2-7-5-8 1-4 1-9 0-13 3-1 5-3 6-6 2-6-1-11-6-12 1-6-3-11-9-11-3 0-6 2-7 4-1-2-4-4-7-4Z"
                  stroke="#2DD4BF"
                  strokeWidth="1.3"
                  strokeOpacity="0.85"
                />
              </svg>
            </div>

            <div className="px-5 py-6">
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-[12.5px] text-text-muted">Prediksi Awal</span>
                <span className="font-mono text-[13px] font-medium text-amber">OSTEOPENIA</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12.5px] text-text-muted">Tingkat Keyakinan</span>
                <span className="font-mono text-[13px] font-medium">87.3%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-4.5">
                <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-amber to-[#F2A33D]" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="border border-line rounded-lg p-2.5 text-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-normal-green block mx-auto mb-1.5" />
                  <span className="text-[11px] text-text-muted">Normal</span>
                </div>
                <div className="border border-amber/45 bg-amber/[0.07] rounded-lg p-2.5 text-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber block mx-auto mb-1.5" />
                  <span className="text-[11px] text-amber font-semibold">Osteopenia</span>
                </div>
                <div className="border border-line rounded-lg p-2.5 text-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose block mx-auto mb-1.5" />
                  <span className="text-[11px] text-text-muted">Osteoporosis</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ DISCLAIMER STRIP ============ */}
        <div className="border-y border-line bg-bg-panel py-4 mt-20 -mx-8 px-8 rounded">
          <div className="flex items-center justify-center gap-2.5 font-mono text-[12.5px] text-text-muted text-center flex-wrap">
            <span>⚠</span>
            <span>
              <strong className="text-text-secondary font-medium">Bukan diagnosis medis resmi.</strong>{" "}
              Hasil prediksi adalah alat bantu deteksi awal — konsultasikan selalu dengan dokter
              atau radiolog untuk diagnosis akhir.
            </span>
          </div>
        </div>

        {/* ============ FLOW ============ */}
        <section id="flow" className="py-24">
          <div className="max-w-[640px] mb-16">
            <span className="block font-mono text-[12px] text-text-muted mb-4">
              <span className="text-teal">// </span>cara kerja
            </span>
            <h2 className="font-display font-medium text-[36px] leading-tight mb-4">
              Empat langkah, satu jawaban awal.
            </h2>
            <p className="text-[15.5px] text-text-secondary leading-relaxed">
              Dari foto rontgen sampai hasil prediksi, prosesnya dirancang sesederhana mungkin —
              tidak perlu akun, tidak perlu instalasi.
            </p>
          </div>

          <div className="grid md:grid-cols-4 border-l border-line">
            {[
              { num: "01", title: "Unggah Citra", desc: "Seret foto rontgen lutut atau pilih dari perangkatmu. Format JPG/PNG didukung." },
              { num: "02", title: "Setujui Disclaimer", desc: "Konfirmasi bahwa kamu memahami hasil ini bersifat bantu-deteksi, bukan diagnosis final." },
              { num: "03", title: "Model Menganalisis", desc: "MobileNetV2 membaca pola kepadatan dan tekstur tulang dari citra dalam hitungan detik." },
              { num: "04", title: "Lihat Hasil", desc: "Dapatkan klasifikasi beserta tingkat keyakinan, lengkap dengan rekomendasi langkah lanjutan." },
            ].map((step) => (
              <div key={step.num} className="border-r border-b md:border-b-0 border-line p-7 pb-9">
                <span className="block font-mono text-[12px] text-teal mb-5">{step.num}</span>
                <h3 className="text-[16.5px] font-semibold mb-2.5">{step.title}</h3>
                <p className="text-[13.5px] text-text-secondary leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============ CLASSES ============ */}
        <section id="classes" className="py-24">
          <div className="max-w-[640px] mb-16">
            <span className="block font-mono text-[12px] text-text-muted mb-4">
              <span className="text-teal">// </span>kategori hasil
            </span>
            <h2 className="font-display font-medium text-[36px] leading-tight mb-4">
              Tiga kemungkinan klasifikasi.
            </h2>
            <p className="text-[15.5px] text-text-secondary leading-relaxed">
              Model membaca kepadatan struktur trabekular tulang dan mengelompokkannya ke salah
              satu dari tiga kategori berikut.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <ClassCard color="bg-normal-green" title="Normal" heights={[100, 90, 95, 85]}>
              Kepadatan tulang berada dalam rentang yang sehat, tanpa indikasi penurunan massa
              tulang yang signifikan.
            </ClassCard>
            <ClassCard color="bg-amber" title="Osteopenia" heights={[70, 45, 60, 35]}>
              Kepadatan tulang lebih rendah dari normal — tahap peringatan dini sebelum berkembang
              menjadi osteoporosis.
            </ClassCard>
            <ClassCard color="bg-rose" title="Osteoporosis" heights={[40, 20, 30, 15]}>
              Penurunan kepadatan tulang yang signifikan, meningkatkan risiko keretakan dan
              memerlukan perhatian lanjutan.
            </ClassCard>
          </div>
        </section>
      </main>

      {/* ============ ADMIN TEASER (showcase saja, bukan panel asli) ============ */}
      <section className="bg-bg-panel border-y border-line">
        <div className="max-w-[1180px] mx-auto px-8 py-24 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <span className="block font-mono text-[12px] text-text-muted mb-4">
              <span className="text-teal">// </span>untuk admin
            </span>
            <h2 className="font-display font-medium text-[30px] leading-tight mb-4">
              Model yang terus belajar, dengan kontrol penuh di tanganmu.
            </h2>
            <p className="text-[15.5px] text-text-secondary leading-relaxed mb-8">
              Setiap hasil baru masuk ke antrean tinjauan. Kamu yang memutuskan kapan model layak
              dilatih ulang.
            </p>

            <AdminFeature title="Tinjau Data Masuk" desc="Periksa kualitas dan label setiap citra sebelum masuk ke dataset pelatihan." />
            <AdminFeature title="Latih Ulang Sesuai Jadwal" desc="Picu pelatihan ulang model secara manual, bukan otomatis tiap unggahan." />
            <AdminFeature title="Bandingkan & Setujui" desc="Lihat metrik akurasi model baru versus lama sebelum mengaktifkannya ke produksi." last />
          </div>

          <div className="bg-bg-deep border border-line rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="font-mono text-[11px] text-text-muted ml-1.5">
                PANEL_ADMIN — MANAJEMEN MODEL
              </span>
            </div>
            <div className="p-5.5 space-y-0">
              <ConsoleRow label="osteo_model_v3.keras" badge="AKTIF" badgeColor="active" />
              <ConsoleRow label="Akurasi validasi" value="94.1%" />
              <ConsoleRow label="osteo_model_v4.keras" badge="MENUNGGU REVIEW" badgeColor="pending" />
              <ConsoleRow label="Antrean data baru" value="14 citra pending" valueColor="text-blue" last />
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-[1180px] mx-auto px-8">
        {/* ============ CTA ============ */}
        <section id="scan" className="text-center py-28">
          <span className="block font-mono text-[12px] text-text-muted mb-4">
            <span className="text-teal">// </span>mulai sekarang
          </span>
          <h2 className="font-display font-medium text-[42px] leading-tight max-w-[600px] mx-auto mb-5">
            Satu unggahan, satu langkah
            <br />
            lebih dekat ke kepastian.
          </h2>
          <p className="text-[15.5px] text-text-secondary max-w-[480px] mx-auto mb-10">
            Gratis, tanpa pendaftaran, dan hasil langsung muncul di hadapanmu.
          </p>
          <Link
            href="/upload"
            className="text-[15px] font-semibold text-[#062220] bg-teal px-6.5 py-4 rounded-lg inline-flex items-center gap-2.5 hover:bg-[#5EEAD4] hover:-translate-y-0.5 transition-all"
          >
            Unggah Foto Rontgen Sekarang
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
}

function ClassCard({ color, title, heights, children }) {
  return (
    <div className="bg-bg-panel border border-line rounded-2xl p-7 hover:-translate-y-1 hover:border-line-bright transition-all">
      <div className="flex items-center justify-between mb-5.5">
        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
        <div className="flex items-end gap-1 h-7">
          {heights.map((h, i) => (
            <span key={i} className={`w-1 rounded-sm block ${color}`} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <h3 className="text-[18px] font-semibold mb-2">{title}</h3>
      <p className="text-[13.5px] text-text-secondary leading-relaxed">{children}</p>
    </div>
  );
}

function AdminFeature({ title, desc, last }) {
  return (
    <div className={`flex gap-3.5 py-4 ${!last ? "border-b border-line" : ""}`}>
      <div className="w-8 h-8 shrink-0 rounded-lg bg-teal-dim flex items-center justify-center">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <path d="M2 8h3l2 5 3-10 2 5h2" stroke="#2DD4BF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div>
        <h4 className="text-[14.5px] font-semibold mb-1">{title}</h4>
        <p className="text-[13px] text-text-muted leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function ConsoleRow({ label, value, badge, badgeColor, valueColor, last }) {
  return (
    <div className={`flex items-center justify-between py-2.75 ${!last ? "border-b border-dashed border-line" : ""}`}>
      <span className="text-[13px] text-text-secondary">{label}</span>
      {badge && (
        <span
          className={`font-mono text-[10.5px] px-2.5 py-1 rounded-full border ${
            badgeColor === "active"
              ? "text-teal bg-teal-dim border-teal/25"
              : "text-amber bg-amber/10 border-amber/25"
          }`}
        >
          {badge}
        </span>
      )}
      {value && <span className={`font-mono text-[12.5px] ${valueColor || "text-text-primary"}`}>{value}</span>}
    </div>
  );
}
