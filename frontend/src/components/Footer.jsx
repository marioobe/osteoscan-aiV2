import Link from "next/link";

/**
 * Footer reusable. Link "Masuk Admin" SENGAJA di sini, bukan di navbar
 * -- ini keputusan desain final (RPD Bagian 7.2), jangan dipindah ke navbar lagi.
 */
export default function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <div className="max-w-[1180px] mx-auto px-8">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-9">
          <div className="flex items-center gap-2.5 font-display text-[19px] font-semibold">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path
                d="M14 2C11 2 9.5 4.5 10 7c-2 0-4 1.5-4 4.2 0 1.6.8 2.8 1.8 3.6-1 .9-1.8 2.1-1.8 3.7 0 2.7 2 4.5 4 4.5.6 1.8 2.2 3 4 3s3.4-1.2 4-3c2 0 4-1.8 4-4.5 0-1.6-.8-2.8-1.8-3.7 1-.8 1.8-2 1.8-3.6C22 8.5 20 7 18 7c.5-2.5-1-5-4-5Z"
                stroke="#2DD4BF"
                strokeWidth="1.4"
              />
              <circle cx="14" cy="14" r="1.6" fill="#2DD4BF" />
            </svg>
            OsteoScan <span className="text-text-muted font-normal">AI</span>
          </div>
          <p className="max-w-[460px] text-[12.5px] text-text-muted leading-relaxed">
            OsteoScan AI adalah alat bantu deteksi awal berbasis kecerdasan buatan dan tidak
            menggantikan pemeriksaan medis profesional. Selalu konsultasikan hasil dengan dokter
            atau radiolog.
          </p>
        </div>
        <div className="flex justify-between items-center pt-6 border-t border-line text-[12.5px] text-text-muted font-mono">
          <span>© 2026 OSTEOSCAN AI — PROYEK AKADEMIK</span>
          <Link
            href="/admin/login"
            className="text-[12px] px-3.5 py-1.5 border border-line-bright rounded-md hover:text-text-primary hover:border-text-secondary transition-all"
          >
            Masuk Admin →
          </Link>
        </div>
      </div>
    </footer>
  );
}
