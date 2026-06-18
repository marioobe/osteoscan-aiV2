"use client";

import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * Halaman Beranda -- konversi dari file patokan `halaman-utama-osteoscan.html`
 * (lihat RPD Bagian 7 untuk detail token desain & struktur section).
 *
 * Section "Admin Teaser" di sini murni SHOWCASE/preview, bukan panel admin asli
 * (panel admin asli ada di /admin/dashboard).
 */
export default function HomePage() {
  const [activeModel, setActiveModel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    fetch(`${API_URL}/api/models/active`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setActiveModel)
      .catch(() => setActiveModel(null))
      .finally(() => setLoading(false));
  }, []);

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
              tulangmu,{' '}
              <em className="italic font-normal bg-gradient-to-r from-teal to-blue bg-clip-text text-transparent">
                sebelum
              </em>
              <br />
              ia membaca dirimu.
            </h1>

            <p className="text-[16.5px] leading-relaxed text-text-secondary max-w-[480px] mb-9">
              Unggah hasil rontgen lutut, dan sistem akan menganalisis pola kepadatan tulang untuk
              membantu mengidentifikasi indikasi awal Osteopenia atau Osteoporosis — dalam hitungan
              detik, tanpa perlu mendaftar.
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
              <a
                href="#flow"
                className="text-[14.5px] font-medium text-text-secondary border-b border-line-bright pb-0.5 hover:text-text-primary hover:border-text-primary transition-colors"
              >
                Lihat cara kerjanya
              </a>
            </div>

            <div className="flex gap-8 pt-7 border-t border-line">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[21px] font-medium">3 Kelas</span>
                <span className="text-[12.5px] text-text-muted">
                  Normal · Osteopenia · Osteoporosis
                </span>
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
              <strong className="text-text-secondary font-medium">
                Bukan diagnosis medis resmi.
              </strong>{' '}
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
              {
                num: '01',
                title: 'Unggah Citra',
                desc: 'Seret foto rontgen lutut atau pilih dari perangkatmu. Format JPG/PNG didukung.',
              },
              {
                num: '02',
                title: 'Setujui Disclaimer',
                desc: 'Konfirmasi bahwa kamu memahami hasil ini bersifat bantu-deteksi, bukan diagnosis final.',
              },
              {
                num: '03',
                title: 'Model Menganalisis',
                desc: 'MobileNetV2 membaca pola kepadatan dan tekstur tulang dari citra dalam hitungan detik.',
              },
              {
                num: '04',
                title: 'Lihat Hasil',
                desc: 'Dapatkan klasifikasi beserta tingkat keyakinan, lengkap dengan rekomendasi langkah lanjutan.',
              },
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
              Model membaca kepadatan struktur trabekular tulang dan mengelompokkannya ke salah satu
              dari tiga kategori berikut.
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

      {/* ============ ADMIN TEASER (showcase — panel berjalan asli ada di /admin) ============ */}
      <section className="bg-bg-panel border-y border-line">
        <div className="max-w-[1180px] mx-auto px-8 py-24">
          <span className="block font-mono text-[12px] text-text-muted mb-4 text-center">
            {/* <span className="text-teal">// </span>untuk admin */}
          </span>
          <h2 className="font-display font-medium text-[30px] leading-tight mb-4 text-center">
            Transparansi Performa Sistem. Kami menampilkan metrik tingkat akurasi kecerdasan buatan
            secara terbuka.
          </h2>
          <p className="text-[15.5px] text-text-secondary leading-relaxed mb-12 text-center max-w-[640px] mx-auto">
            Sistem selalu memakai versi model paling mutakhir untuk memproses dan menganalisis citra
            rontgen lutut Anda.
          </p>

          <div className="max-w-[900px] mx-auto bg-bg-panel border border-line rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal to-cyan-500 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-[#062220]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.113.679-.1 1.387.113 2.046m-4.2 7.104l.15-.15m0 0l.15-.15m-.15 3.827a3.75 3.75 0 01-1.115-2.595m14.4-8.272a3.75 3.75 0 01-.424 3.434m0 0A3.75 3.75 0 0115.06 14.5l-2.372 2.371a2.25 2.25 0 00-.557.941 3.75 3.75 0 00.484 3.045m0 0A3.75 3.75 0 0112 21m0 0a3.75 3.75 0 01-2.272-.696"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-[16px]">Status Model Aktif</h3>
                <p className="text-[12.5px] text-text-muted">
                  Model yang digunakan untuk prediksi saat ini
                </p>
              </div>
            </div>

            <div className="bg-bg-deep border border-line rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 text-text-muted mb-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75"
                  />
                </svg>
                <span className="text-[12px] font-medium">Versi Model</span>
              </div>
              <div className="text-[18px] font-bold text-text-primary font-mono break-all">
                {loading ? (
                  <span className="inline-block w-48 h-5 rounded bg-white/5 animate-pulse align-middle" />
                ) : (
                  activeModel?.file_name || '—'
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-5 gap-4">
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                    />
                  </svg>
                  <span className="text-[12px] font-medium">Accuracy</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {loading ? (
                    <span className="inline-block w-14 h-5 rounded bg-white/5 animate-pulse align-middle" />
                  ) : (
                    `${(activeModel?.accuracy * 100).toFixed(1)}%`
                  )}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                    />
                  </svg>
                  <span className="text-[12px] font-medium">Precision</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {loading ? (
                    <span className="inline-block w-14 h-5 rounded bg-white/5 animate-pulse align-middle" />
                  ) : (
                    `${(activeModel?.precision_score * 100).toFixed(1)}%`
                  )}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                    />
                  </svg>
                  <span className="text-[12px] font-medium">Recall</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {loading ? (
                    <span className="inline-block w-14 h-5 rounded bg-white/5 animate-pulse align-middle" />
                  ) : (
                    `${(activeModel?.recall_score * 100).toFixed(1)}%`
                  )}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                    />
                  </svg>
                  <span className="text-[12px] font-medium">F1 Score</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {loading ? (
                    <span className="inline-block w-14 h-5 rounded bg-white/5 animate-pulse align-middle" />
                  ) : (
                    `${(activeModel?.f1_score * 100).toFixed(1)}%`
                  )}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5} />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
                  </svg>
                  <span className="text-[12px] font-medium">Status</span>
                </div>
                <div className="flex items-center gap-2">
                  {loading ? (
                    <span className="inline-block w-16 h-5 rounded bg-white/5 animate-pulse align-middle" />
                  ) : (
                    <>
                      <div className={`w-2 h-2 rounded-full animate-pulse ${activeModel?.status === 'active' ? 'bg-[#34D399]' : 'bg-amber'}`} />
                      <span className={`text-[16px] font-semibold ${activeModel?.status === 'active' ? 'text-[#34D399]' : 'text-amber'}`}>
                        {activeModel?.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                    </>
                  )}
                </div>
              </div>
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

