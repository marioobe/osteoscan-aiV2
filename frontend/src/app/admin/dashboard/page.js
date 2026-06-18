'use client';

import { deleteScan, getAllScans, getDashboardStats, getModelVersions, updateScan } from '@/lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const DIAGNOSIS_COLORS = {
  Normal: {
    text: 'text-[#34D399]',
    bg: 'rgba(52, 211, 153, 0.12)',
    border: 'rgba(52, 211, 153, 0.3)',
  },
  Osteopenia: {
    text: 'text-[#F5B454]',
    bg: 'rgba(245, 180, 84, 0.12)',
    border: 'rgba(245, 180, 84, 0.3)',
  },
  Osteoporosis: {
    text: 'text-[#F2737A]',
    bg: 'rgba(242, 115, 122, 0.12)',
    border: 'rgba(242, 115, 122, 0.3)',
  },
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [scans, setScans] = useState([]);
  const [error, setError] = useState('');
  const [expandedScan, setExpandedScan] = useState(null);
  const [editingScan, setEditingScan] = useState(null);
  const [editSessionId, setEditSessionId] = useState('');
  const [models, setModels] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('osteoscan_admin_token');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    Promise.all([getDashboardStats(token), getAllScans(token), getModelVersions(token)])
      .then(([statsData, scansData, modelsData]) => {
        setStats(statsData);
        setScans(scansData);
        setModels(modelsData);
      })
      .catch((err) => {
        setError(err.message);
        if (err.message.includes('401') || err.message.toLowerCase().includes('token')) {
          localStorage.removeItem('osteoscan_admin_token');
          router.push('/admin/login');
        }
      });
  }, [router]);

  function tokenGuard() {
    const token = localStorage.getItem('osteoscan_admin_token');
    if (!token) {
      router.push('/admin/login');
      return null;
    }
    return token;
  }

  function handleLogout() {
    localStorage.removeItem('osteoscan_admin_token');
    router.push('/admin/login');
  }

  async function handleDelete(scanId) {
    if (!confirm('Yakin ingin menghapus scan ini?')) return;
    const token = tokenGuard();
    if (!token) return;
    try {
      await deleteScan(token, scanId);
      setScans((prev) => prev.filter((s) => s.id !== scanId));
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEditStart(scan) {
    setEditingScan(scan.id);
    setEditSessionId(scan.session_id);
  }

  async function handleEditSave(scanId) {
    const token = tokenGuard();
    if (!token) return;
    try {
      await updateScan(token, scanId, { session_id: editSessionId });
      setScans((prev) =>
        prev.map((s) => (s.id === scanId ? { ...s, session_id: editSessionId } : s))
      );
      setEditingScan(null);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEditCancel() {
    setEditingScan(null);
    setEditSessionId('');
  }

  const total = stats
    ? stats.distribusi_normal + stats.distribusi_osteopenia + stats.distribusi_osteoporosis
    : 0;

  const getPercentage = (count) => (total > 0 ? ((count / total) * 100).toFixed(1) : 0);

  return (
    <div className="min-h-screen bg-bg-deep">
      {/* Header */}
      <header className="border-b border-line">
        <div className="max-w-[1180px] mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal/20 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-teal"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <span className="font-display text-[18px] font-semibold">
              OsteoScan <span className="text-text-muted font-normal">Admin</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-[13px] text-text-muted hover:text-text-secondary transition-colors"
            >
              Beranda
            </Link>
            <button
              onClick={handleLogout}
              className="text-[13px] text-text-secondary border border-line-bright px-4 py-2 rounded-lg hover:text-text-primary transition-colors"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-8 py-12">
        <h1 className="font-display text-[28px] mb-2">Dashboard Overview</h1>
        <p className="text-text-secondary mb-10">Ringkasan aktivitas sistem secara keseluruhan.</p>

        {error && (
          <p className="text-rose bg-rose/10 border border-rose/25 rounded-lg px-4 py-3 mb-8 text-[13.5px]">
            {error}
          </p>
        )}

        {stats && (
          <>
            {/* Training Pool & Manajemen Model AI */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <Link
                href="/admin/training-pool"
                className="bg-bg-panel border border-line rounded-xl p-6 hover:border-teal/30 transition-all group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-teal/10 flex items-center justify-center group-hover:bg-teal/20 transition-colors">
                    <svg
                      className="w-5 h-5 text-teal"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display text-[16px] group-hover:text-teal transition-colors">
                      Training Pool
                    </h3>
                    <p className="text-[12.5px] text-text-muted">Review & validasi data training</p>
                  </div>
                </div>
              </Link>
              <Link
                href="/admin/models"
                className="bg-bg-panel border border-line rounded-xl p-6 hover:border-teal/30 transition-all group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-teal/10 flex items-center justify-center group-hover:bg-teal/20 transition-colors">
                    <svg
                      className="w-5 h-5 text-teal"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display text-[16px] group-hover:text-teal transition-colors">
                      Manajemen Model AI
                    </h3>
                    <p className="text-[12.5px] text-text-muted">Upload & aktivasi versi model</p>
                  </div>
                </div>
              </Link>
            </div>

            {/* Status Model Aktif */}
            {models.length > 0 && (
              <div className="bg-bg-panel border border-line rounded-xl p-6 mb-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal to-cyan-500 flex items-center justify-center">
                    <svg className="w-6 h-6 text-[#062220]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.113.679-.1 1.387.113 2.046m-4.2 7.104l.15-.15m0 0l.15-.15m-.15 3.827a3.75 3.75 0 01-1.115-2.595m14.4-8.272a3.75 3.75 0 01-.424 3.434m0 0A3.75 3.75 0 0115.06 14.5l-2.372 2.371a2.25 2.25 0 00-.557.941 3.75 3.75 0 00.484 3.045m0 0A3.75 3.75 0 0112 21m0 0a3.75 3.75 0 01-2.272-.696" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display text-[16px]">Status Model Aktif</h3>
                    <p className="text-[12.5px] text-text-muted">Model yang digunakan untuk prediksi saat ini</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-bg-deep border border-line rounded-xl p-4">
                    <div className="flex items-center gap-2 text-text-muted mb-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75" />
                      </svg>
                      <span className="text-[12px] font-medium">Versi Model</span>
                    </div>
                    <div className="text-[18px] font-bold text-text-primary font-mono">
                      {models.find((m) => m.status === "active") ? models.find((m) => m.status === "active").file_name : "-"}
                    </div>
                  </div>
                  <div className="bg-bg-deep border border-line rounded-xl p-4">
                    <div className="flex items-center gap-2 text-text-muted mb-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                      </svg>
                      <span className="text-[12px] font-medium">Accuracy</span>
                    </div>
                    <div className="text-[18px] font-bold text-[#34D399] font-mono">
                      {(() => {
                        const am = models.find((m) => m.status === "active");
                        return am && am.accuracy != null
                          ? `${(am.accuracy * 100).toFixed(1)}%`
                          : "-";
                      })()}
                    </div>
                  </div>
                  <div className="bg-bg-deep border border-line rounded-xl p-4">
                    <div className="flex items-center gap-2 text-text-muted mb-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5} />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
                      </svg>
                      <span className="text-[12px] font-medium">Status</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#34D399] rounded-full animate-pulse" />
                      <span className="text-[16px] font-semibold text-[#34D399]">
                        {models.find((m) => m.status === "active") ? "Aktif" : "Tidak Ada"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                }
                iconBg="bg-teal/10"
                iconColor="text-teal"
                label="Total Scans"
                value={total}
              />
              <StatCard
                icon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                }
                iconBg="bg-[#34D399]/10"
                iconColor="text-[#34D399]"
                label="Normal"
                value={stats.distribusi_normal}
              />
              <StatCard
                icon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                }
                iconBg="bg-[#F5B454]/10"
                iconColor="text-[#F5B454]"
                label="Osteopenia"
                value={stats.distribusi_osteopenia}
              />
              <StatCard
                icon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                    />
                  </svg>
                }
                iconBg="bg-[#F2737A]/10"
                iconColor="text-[#F2737A]"
                label="Osteoporosis"
                value={stats.distribusi_osteoporosis}
              />
            </div>

            {/* Charts Section */}
            <div className="grid lg:grid-cols-2 gap-5 mb-8">
              {/* Bar Chart */}
              <div className="bg-bg-panel border border-line rounded-xl p-6">
                <h3 className="font-display text-[16px] mb-6">Distribusi Diagnosis</h3>
                <div className="space-y-5">
                  <BarRow
                    label="Normal"
                    count={stats.distribusi_normal}
                    pct={getPercentage(stats.distribusi_normal)}
                    barColor="bg-[#34D399]"
                  />
                  <BarRow
                    label="Osteopenia"
                    count={stats.distribusi_osteopenia}
                    pct={getPercentage(stats.distribusi_osteopenia)}
                    barColor="bg-[#F5B454]"
                  />
                  <BarRow
                    label="Osteoporosis"
                    count={stats.distribusi_osteoporosis}
                    pct={getPercentage(stats.distribusi_osteoporosis)}
                    barColor="bg-[#F2737A]"
                  />
                </div>
              </div>

              {/* Pie Chart */}
              <div className="bg-bg-panel border border-line rounded-xl p-6">
                <h3 className="font-display text-[16px] mb-6">Proporsi Hasil</h3>
                {total > 0 ? (
                  <div className="flex flex-col items-center justify-center">
                    <div className="relative w-40 h-40 mb-5">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#1E293B"
                          strokeWidth="18"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#34D399"
                          strokeWidth="18"
                          strokeDasharray={`${(stats.distribusi_normal / total) * 251.2} 251.2`}
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#F5B454"
                          strokeWidth="18"
                          strokeDasharray={`${(stats.distribusi_osteopenia / total) * 251.2} 251.2`}
                          strokeDashoffset={`${-(stats.distribusi_normal / total) * 251.2}`}
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#F2737A"
                          strokeWidth="18"
                          strokeDasharray={`${(stats.distribusi_osteoporosis / total) * 251.2} 251.2`}
                          strokeDashoffset={`${-((stats.distribusi_normal + stats.distribusi_osteopenia) / total) * 251.2}`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-xl font-bold text-text-primary">{total}</div>
                          <div className="text-[11px] text-text-muted">Total</div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-5">
                      <LegendDot color="#34D399" label="Normal" />
                      <LegendDot color="#F5B454" label="Osteopenia" />
                      <LegendDot color="#F2737A" label="Osteoporosis" />
                    </div>
                  </div>
                ) : (
                  <p className="text-text-muted text-[14px] text-center py-8">Belum ada data</p>
                )}
              </div>
            </div>

            {/* Scan History Table */}
            <div className="bg-bg-panel border border-line rounded-xl overflow-hidden">
              <div className="px-6 py-5 border-b border-line flex items-center justify-between">
                <h3 className="font-display text-[16px]">Riwayat Scan</h3>
                <span className="text-[12px] text-text-muted">{scans.length} total</span>
              </div>

              {scans.length === 0 ? (
                <div className="p-12 text-center">
                  <svg
                    className="w-10 h-10 text-text-muted mx-auto mb-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A1.5 1.5 0 0021 19.5V4.5A1.5 1.5 0 0019.5 3H4.5A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21z"
                    />
                  </svg>
                  <p className="text-text-muted text-[14px]">Belum ada scan</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-line">
                        <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          Sesi
                        </th>
                        <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          Diagnosis
                        </th>
                        <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          Confidence
                        </th>
                        <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          Tanggal
                        </th>
                        <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          X-Ray
                        </th>
                        <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {scans.map((scan) => {
                        const dc =
                          DIAGNOSIS_COLORS[scan.predicted_class] || DIAGNOSIS_COLORS.Normal;
                        return (
                          <tr key={scan.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-6 py-4">
                              {editingScan === scan.id ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={editSessionId}
                                    onChange={(e) => setEditSessionId(e.target.value)}
                                    className="w-28 bg-bg-deep border border-teal/30 rounded-lg px-2 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-teal"
                                    autoFocus
                                  />
                                  <button
                                    onClick={() => handleEditSave(scan.id)}
                                    className="p-1.5 text-[#34D399] hover:bg-[#34D399]/10 rounded"
                                  >
                                    <svg
                                      className="w-3.5 h-3.5"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth={2}
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={handleEditCancel}
                                    className="p-1.5 text-text-muted hover:text-text-secondary rounded"
                                  >
                                    <svg
                                      className="w-3.5 h-3.5"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth={2}
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6 18L18 6M6 6l12 12"
                                      />
                                    </svg>
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-full bg-teal/10 flex items-center justify-center">
                                    <svg
                                      className="w-3.5 h-3.5 text-teal"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth={2}
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                      />
                                    </svg>
                                  </div>
                                  <span className="text-[13px] text-text-primary max-w-[120px] truncate">
                                    {scan.session_id}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className="inline-flex px-2.5 py-0.5 rounded-full text-[11.5px] font-medium"
                                style={{
                                  color: dc.text,
                                  backgroundColor: dc.bg,
                                  border: `1px solid ${dc.border}`,
                                }}
                              >
                                {scan.predicted_class}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-20 bg-bg-deep rounded-full h-2 overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                      width: `${(scan.confidence_score * 100).toFixed(0)}%`,
                                      background: `linear-gradient(90deg, ${dc.text.replace('text-', '')}, ${dc.text.replace('text-', '')}88)`,
                                    }}
                                  />
                                </div>
                                <span className="font-mono text-[12px] text-text-muted">
                                  {(scan.confidence_score * 100).toFixed(1)}%
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-[13px] text-text-muted">
                              {new Date(scan.created_at).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() =>
                                  setExpandedScan(expandedScan === scan.id ? null : scan.id)
                                }
                                className="text-[12px] text-teal hover:text-teal/80 font-medium transition-colors"
                              >
                                {expandedScan === scan.id ? 'Tutup' : 'Lihat'}
                              </button>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleEditStart(scan)}
                                  className="p-1.5 text-text-muted hover:text-teal hover:bg-teal/10 rounded-lg transition-colors"
                                  title="Edit sesi"
                                >
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleDelete(scan.id)}
                                  className="p-1.5 text-text-muted hover:text-rose hover:bg-rose/10 rounded-lg transition-colors"
                                  title="Hapus"
                                >
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </>
        )}
      </main>

      {/* Image Modal */}
      {expandedScan && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setExpandedScan(null)}
        >
          <div
            className="bg-bg-panel border border-line rounded-xl max-w-lg w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <span className="font-display text-[15px]">X-Ray Image</span>
              <button
                onClick={() => setExpandedScan(null)}
                className="text-text-muted hover:text-text-primary transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-5">
              {(() => {
                const scan = scans.find((s) => s.id === expandedScan);
                return scan ? (
                  <img
                    src={scan.image_url}
                    alt={`Scan #${scan.id}`}
                    className="w-full rounded-lg border border-line"
                  />
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Sub-components */
function StatCard({ icon, iconBg, iconColor, label, value }) {
  return (
    <div className="bg-bg-panel border border-line rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div
          className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center ${iconColor}`}
        >
          {icon}
        </div>
      </div>
      <div className="text-[22px] font-bold text-text-primary">{value}</div>
      <p className="text-[12.5px] text-text-muted">{label}</p>
    </div>
  );
}

function BarRow({ label, count, pct, barColor }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[13px] mb-1.5">
        <span className="text-text-secondary">{label}</span>
        <span className="text-text-muted">
          {count} ({pct}%)
        </span>
      </div>
      <div className="w-full bg-bg-deep rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[12px] text-text-muted">{label}</span>
    </div>
  );
}
