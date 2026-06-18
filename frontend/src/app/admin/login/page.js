"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAdmin } from "@/lib/api";

/**
 * Halaman login KHUSUS admin (RPD Bagian 2.1 & 4.2 poin 1).
 * User biasa tidak punya halaman login -- ini satu-satunya pintu masuk berbasis akun.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await loginAdmin(username, password);
      localStorage.setItem("osteoscan_admin_token", data.access_token);
      router.push("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-bg-deep px-6">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-9">
          <Link href="/" className="inline-flex items-center gap-2.5 font-display text-[19px] font-semibold mb-6">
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
          <h1 className="font-display text-[24px] mb-2">Masuk sebagai Admin</h1>
          <p className="text-[13.5px] text-text-muted">Khusus untuk pengelola sistem</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-bg-panel border border-line rounded-2xl p-7">
          <label className="block text-[13px] text-text-secondary mb-2">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full bg-bg-deep border border-line rounded-lg px-4 py-3 text-[14px] mb-4 focus:outline-none focus:border-teal transition-colors"
            placeholder="masukkan username"
          />

          <label className="block text-[13px] text-text-secondary mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-bg-deep border border-line rounded-lg px-4 py-3 text-[14px] mb-5 focus:outline-none focus:border-teal transition-colors"
            placeholder="••••••••"
          />

          {error && (
            <p className="text-[13px] text-rose bg-rose/10 border border-rose/25 rounded-lg px-4 py-3 mb-5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full text-[14.5px] font-semibold text-[#062220] bg-teal py-3.5 rounded-lg hover:bg-[#5EEAD4] transition-all disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="text-center mt-6">
          <Link href="/" className="text-[13px] text-text-muted hover:text-text-secondary transition-colors">
            ← Kembali ke beranda
          </Link>
        </p>
      </div>
    </main>
  );
}
