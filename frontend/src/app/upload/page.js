"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { uploadScan } from "@/lib/api";
import { getOrCreateSessionId } from "@/lib/session";

/**
 * Halaman Upload (RPD Bagian 4.1 poin 2).
 * Alur: pilih/drag foto -> preview -> centang disclaimer (WAJIB) -> submit -> redirect ke /hasil
 */
export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileSelect(selectedFile) {
    if (!selectedFile) return;
    if (!["image/jpeg", "image/png", "image/jpg"].includes(selectedFile.type)) {
      setError("Format file harus JPG atau PNG.");
      return;
    }
    setError("");
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files[0]);
  }

  async function handleSubmit() {
    if (!file) {
      setError("Silakan pilih foto rontgen terlebih dahulu.");
      return;
    }
    if (!agreed) {
      setError("Kamu harus menyetujui disclaimer sebelum melanjutkan.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const sessionId = getOrCreateSessionId();
      const result = await uploadScan(file, sessionId);
      // Simpan hasil sementara untuk ditampilkan di halaman /hasil
      sessionStorage.setItem("osteoscan_latest_result", JSON.stringify(result));
      router.push("/hasil");
    } catch (err) {
      setError(err.message || "Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="max-w-[720px] mx-auto px-8 py-20">
        <div className="text-center mb-12">
          <span className="block font-mono text-[12px] text-text-muted mb-4">
            <span className="text-teal">// </span>unggah citra
          </span>
          <h1 className="font-display font-medium text-[36px] leading-tight mb-3">
            Unggah Foto Rontgen Lutut
          </h1>
          <p className="text-[15px] text-text-secondary">
            Pastikan foto jelas, tidak buram, dan menampilkan area lutut secara utuh.
          </p>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative cursor-pointer border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
            isDragging ? "border-teal bg-teal-dim" : "border-line-bright bg-bg-panel"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files[0])}
          />

          {previewUrl ? (
            <div className="flex flex-col items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview rontgen" className="max-h-72 rounded-lg object-contain" />
              <span className="text-[13.5px] text-text-secondary">{file.name}</span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setFile(null); setPreviewUrl(null); }}
                className="text-[13px] text-rose hover:underline"
              >
                Hapus & pilih ulang
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-6">
              <div className="w-14 h-14 rounded-full bg-teal-dim flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M12 16V4M7 9l5-5 5 5M5 20h14" stroke="#2DD4BF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-[15px] font-medium">Seret foto ke sini, atau klik untuk pilih file</p>
              <p className="text-[13px] text-text-muted">Format JPG atau PNG, maksimal 8MB</p>
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <label className="flex items-start gap-3 mt-8 p-4 rounded-xl bg-bg-panel border border-line cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-teal"
          />
          <span className="text-[13.5px] text-text-secondary leading-relaxed">
            Saya memahami bahwa hasil prediksi dari sistem ini adalah{" "}
            <strong className="text-text-primary">alat bantu deteksi awal</strong>, bukan
            diagnosis medis resmi. Saya akan berkonsultasi dengan dokter atau radiolog untuk
            kepastian lebih lanjut.
          </span>
        </label>

        {error && (
          <p className="mt-4 text-[13.5px] text-rose bg-rose/10 border border-rose/25 rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-8 text-[15px] font-semibold text-[#062220] bg-teal py-4 rounded-lg hover:bg-[#5EEAD4] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Menganalisis foto..." : "Mulai Analisis"}
        </button>
      </main>

      <Footer />
    </>
  );
}
