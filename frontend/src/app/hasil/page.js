"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CLASS_INFO = {
  Normal: {
    color: "text-normal-green",
    bg: "bg-normal-green/10",
    border: "border-normal-green/30",
    desc: "Kepadatan tulang berada dalam rentang yang sehat, tanpa indikasi penurunan massa tulang yang signifikan.",
  },
  Osteopenia: {
    color: "text-amber",
    bg: "bg-amber/10",
    border: "border-amber/30",
    desc: "Kepadatan tulang lebih rendah dari normal — tahap peringatan dini sebelum berkembang menjadi osteoporosis.",
  },
  Osteoporosis: {
    color: "text-rose",
    bg: "bg-rose/10",
    border: "border-rose/30",
    desc: "Penurunan kepadatan tulang yang signifikan, meningkatkan risiko keretakan dan memerlukan perhatian lanjutan.",
  },
};

/**
 * Halaman Hasil (RPD Bagian 4.1 poin 3).
 * Data diambil dari sessionStorage yang diisi oleh halaman /upload setelah
 * prediksi backend selesai -- bukan data dummy.
 */
export default function HasilPage() {
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("osteoscan_latest_result");
    if (!stored) {
      setNotFound(true);
      return;
    }
    setResult(JSON.parse(stored));
  }, []);

  if (notFound) {
    return (
      <>
        <Navbar />
        <main className="max-w-[600px] mx-auto px-8 py-28 text-center">
          <h1 className="font-display text-[28px] mb-4">Belum ada hasil untuk ditampilkan</h1>
          <p className="text-text-secondary mb-8">
            Sepertinya kamu membuka halaman ini langsung. Unggah foto rontgen terlebih dahulu untuk
            melihat hasil prediksi.
          </p>
          <Link href="/upload" className="text-[15px] font-semibold text-[#062220] bg-teal px-6 py-3.5 rounded-lg inline-block">
            Unggah Foto Sekarang
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  if (!result) return null; // sebentar saat baca sessionStorage

  const info = CLASS_INFO[result.predicted_class] || CLASS_INFO.Normal;
  const confidencePercent = Math.round(result.confidence_score * 100);

  return (
    <>
      <Navbar />

      <main className="max-w-[680px] mx-auto px-8 py-16">
        <div className="text-center mb-10">
          <span className="block font-mono text-[12px] text-text-muted mb-4">
            <span className="text-teal">// </span>hasil analisis
          </span>
          <h1 className="font-display font-medium text-[32px]">Hasil Pemeriksaan Kamu</h1>
        </div>

        <div className="bg-bg-panel border border-line rounded-2xl overflow-hidden mb-8">
          <div className="relative h-64 bg-bg-deep flex items-center justify-center border-b border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.image_url} alt="Hasil rontgen yang diunggah" className="h-full w-full object-contain" />
          </div>

          <div className="p-7">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] text-text-muted">Prediksi</span>
              <span className={`font-mono text-[15px] font-semibold ${info.color}`}>
                {result.predicted_class.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13px] text-text-muted">Tingkat Keyakinan</span>
              <span className="font-mono text-[15px] font-medium">{confidencePercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-6">
              <div className={`h-full rounded-full ${info.color.replace("text-", "bg-")}`} style={{ width: `${confidencePercent}%` }} />
            </div>

            <div className={`rounded-xl border p-5 ${info.bg} ${info.border}`}>
              <p className="text-[14px] text-text-secondary leading-relaxed">{info.desc}</p>
            </div>
          </div>
        </div>

        <div className="bg-amber/10 border border-amber/25 rounded-xl p-5 mb-8 flex gap-3">
          <span className="text-amber">⚠</span>
          <p className="text-[13px] text-text-secondary leading-relaxed">
            <strong className="text-text-primary">Ingat:</strong> hasil ini adalah alat bantu
            deteksi awal, bukan diagnosis medis resmi. Konsultasikan ke dokter atau radiolog untuk
            kepastian dan penanganan lebih lanjut.
          </p>
        </div>

        <div className="flex gap-4">
          <Link
            href="/upload"
            className="flex-1 text-center text-[14.5px] font-semibold text-[#062220] bg-teal py-3.5 rounded-lg hover:bg-[#5EEAD4] transition-all"
          >
            Periksa Foto Lain
          </Link>
          <Link
            href="/"
            className="flex-1 text-center text-[14.5px] font-medium text-text-secondary border border-line-bright py-3.5 rounded-lg hover:text-text-primary transition-all"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
