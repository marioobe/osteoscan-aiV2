"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Navbar reusable untuk semua halaman.
 * Active state sekarang berbasis route asli (usePathname), sesuai catatan
 * RPD Bagian 7.3 -- menggantikan logic JS manual yang dipakai di landing page statis.
 *
 * "Masuk Admin" SENGAJA tidak ada di sini -- ditaruh di footer saja (keputusan final, RPD 7.2).
 */
export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Beranda" },
    { href: "/#flow", label: "Cara Kerja" },
    { href: "/#classes", label: "Kategori Hasil" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-bg-deep/80 backdrop-blur-md border-b border-line">
      <nav className="max-w-[1180px] mx-auto px-8 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-display text-[19px] font-semibold">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path
              d="M14 2C11 2 9.5 4.5 10 7c-2 0-4 1.5-4 4.2 0 1.6.8 2.8 1.8 3.6-1 .9-1.8 2.1-1.8 3.7 0 2.7 2 4.5 4 4.5.6 1.8 2.2 3 4 3s3.4-1.2 4-3c2 0 4-1.8 4-4.5 0-1.6-.8-2.8-1.8-3.7 1-.8 1.8-2 1.8-3.6C22 8.5 20 7 18 7c.5-2.5-1-5-4-5Z"
              stroke="#2DD4BF"
              strokeWidth="1.4"
            />
            <circle cx="14" cy="14" r="1.6" fill="#2DD4BF" />
          </svg>
          OsteoScan <span className="text-text-muted font-normal">AI</span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          <div className="flex gap-7 text-[14.5px] text-text-secondary">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href === "/" && pathname === "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative pb-1.5 transition-colors hover:text-text-primary group ${
                    isActive ? "text-text-primary" : ""
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-0 bottom-0 w-full h-[1.5px] bg-teal origin-left transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </div>
          <Link
            href="/upload"
            className="text-sm font-semibold text-[#062220] bg-teal px-4.5 py-2.5 rounded-lg hover:bg-[#5EEAD4] transition-all inline-flex items-center gap-2"
          >
            Mulai Pemeriksaan →
          </Link>
        </div>
      </nav>
    </header>
  );
}
