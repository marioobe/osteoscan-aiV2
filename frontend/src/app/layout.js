import "./globals.css";

export const metadata = {
  title: "OsteoScan AI — Deteksi Dini Kepadatan Tulang",
  description:
    "Unggah foto rontgen lutut dan dapatkan prediksi awal kondisi kepadatan tulang (Normal, Osteopenia, Osteoporosis) menggunakan AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
