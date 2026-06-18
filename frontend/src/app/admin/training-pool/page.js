"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getTrainingPool, reviewTrainingPoolItem } from "@/lib/api";

const FILTERS = ["pending", "approved", "rejected"];
const FILTER_LABELS = { pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak" };

const CLASS_STYLES = {
  Normal: { text: "text-[#34D399]", bg: "rgba(52, 211, 153, 0.12)", border: "rgba(52, 211, 153, 0.3)" },
  Osteopenia: { text: "text-[#F5B454]", bg: "rgba(245, 180, 84, 0.12)", border: "rgba(245, 180, 84, 0.3)" },
  Osteoporosis: { text: "text-[#F2737A]", bg: "rgba(242, 115, 122, 0.12)", border: "rgba(242, 115, 122, 0.3)" },
};

export default function TrainingPoolPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");
  const [reviewingId, setReviewingId] = useState(null);
  const [expandedImage, setExpandedImage] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    setLoading(true);
    getTrainingPool(token, filter)
      .then(setItems)
      .catch((err) => {
        if (err.message.includes("401") || err.message.toLowerCase().includes("token")) {
          localStorage.removeItem("osteoscan_admin_token");
          router.push("/admin/login");
        }
      })
      .finally(() => setLoading(false));
  }, [router, filter]);

  function handleReview(poolId, status) {
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) return;

    setReviewingId(poolId);
    setActionMsg("");

    const labelEl = document.getElementById(`label-${poolId}`);
    const labelFinal = labelEl ? labelEl.value : "";

    reviewTrainingPoolItem(token, poolId, status, labelFinal)
      .then((res) => {
        setActionMsg(res.message);
        setItems((prev) => prev.filter((item) => item.id !== poolId));
      })
      .catch((err) => setActionMsg(err.message))
      .finally(() => setReviewingId(null));
  }

  function handleLogout() {
    localStorage.removeItem("osteoscan_admin_token");
    router.push("/admin/login");
  }

  return (
    <div className="min-h-screen bg-bg-deep">
      <header className="border-b border-line">
        <div className="max-w-[1180px] mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="font-display text-[18px] font-semibold">
              OsteoScan <span className="text-text-muted font-normal">Admin</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-[13px] text-text-muted hover:text-text-secondary transition-colors">
              Dashboard
            </Link>
            <button onClick={handleLogout}
              className="text-[13px] text-text-secondary border border-line-bright px-4 py-2 rounded-lg hover:text-text-primary transition-colors">
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-8 py-12">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/admin/dashboard" className="text-[13px] text-text-muted hover:text-text-secondary transition-colors">
            &larr; Dashboard
          </Link>
        </div>

        <h1 className="font-display text-[28px] mb-2">Training Pool</h1>
        <p className="text-text-secondary mb-10">Review dan validasi foto kandidat untuk retraining model.</p>

        {actionMsg && (
          <p className="text-teal bg-teal-dim border border-teal/25 rounded-lg px-4 py-3 mb-8 text-[13.5px]">
            {actionMsg}
          </p>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-[13px] px-4 py-2 rounded-lg border transition-colors capitalize ${
                filter === f
                  ? "bg-teal text-[#062220] border-teal font-semibold"
                  : "text-text-secondary border-line-bright hover:text-text-primary"
              }`}>
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-teal border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-text-muted text-[14px]">Memuat data...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-bg-panel border border-line rounded-xl p-10 text-center">
            <svg className="w-10 h-10 text-text-muted mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-text-muted text-[14px]">
              {filter === "pending" ? "Tidak ada item yang menunggu review." : `Belum ada item yang ${FILTER_LABELS[filter].toLowerCase()}.`}
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {items.map((item) => {
              const cs = CLASS_STYLES[item.predicted_class] || CLASS_STYLES.Normal;
              return (
                <div key={item.id} className="bg-bg-panel border border-line rounded-xl p-6 flex flex-col md:flex-row gap-6">
                  {/* Image */}
                  <div className="w-full md:w-[200px] shrink-0">
                    <button onClick={() => setExpandedImage(expandedImage === item.id ? null : item.id)} className="w-full">
                      <img src={item.image_url} alt={`Scan #${item.scan_id}`}
                        className="w-full h-[160px] object-cover rounded-lg border border-line hover:opacity-80 transition-opacity"
                        onError={(e) => { e.target.style.display = "none" }} />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <span className="font-mono text-[13px] text-text-muted">#{item.scan_id}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11.5px] font-medium"
                          style={{ color: cs.text, backgroundColor: cs.bg, border: `1px solid ${cs.border}` }}>
                          {item.predicted_class}
                        </span>
                        <span className="font-mono text-[12px] text-text-muted">
                          {(item.confidence_score * 100).toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-[12.5px] text-text-muted mb-4">
                        Diunggah: {new Date(item.created_at).toLocaleDateString("id-ID", {
                          year: "numeric", month: "long", day: "numeric",
                          hour: "2-digit", minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <div>
                      {filter === "pending" && (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                          <input id={`label-${item.id}`} type="text"
                            placeholder="Koreksi label (opsional)"
                            className="w-full sm:w-48 bg-bg-deep border border-line rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-teal transition-colors" />
                          <div className="flex gap-2">
                            <button onClick={() => handleReview(item.id, "approved")} disabled={reviewingId === item.id}
                              className="text-[13px] font-semibold text-[#062220] bg-teal px-4 py-2 rounded-lg hover:bg-[#5EEAD4] transition-all disabled:opacity-50">
                              {reviewingId === item.id ? (
                                <span className="flex items-center gap-1.5">
                                  <span className="w-3.5 h-3.5 border-2 border-[#062220] border-t-transparent rounded-full animate-spin" />...
                                </span>
                              ) : "Setujui"}
                            </button>
                            <button onClick={() => handleReview(item.id, "rejected")} disabled={reviewingId === item.id}
                              className="text-[13px] text-rose border border-rose/40 px-4 py-2 rounded-lg hover:bg-rose/10 transition-all disabled:opacity-50">
                              Tolak
                            </button>
                          </div>
                        </div>
                      )}
                      {filter !== "pending" && (
                        <span className={`text-[13px] font-medium ${item.status === "approved" ? "text-teal" : "text-rose"}`}>
                          {item.status === "approved" ? "✓ Disetujui" : "✗ Ditolak"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Image Modal */}
      {expandedImage && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setExpandedImage(null)}>
          <div className="bg-bg-panel border border-line rounded-xl max-w-lg w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <span className="font-display text-[15px]">X-Ray Image</span>
              <button onClick={() => setExpandedImage(null)}
                className="text-text-muted hover:text-text-primary transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-5">
              {(() => {
                const item = items.find((i) => i.id === expandedImage);
                return item ? (
                  <img src={item.image_url} alt={`Scan #${item.scan_id}`} className="w-full rounded-lg border border-line" />
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
