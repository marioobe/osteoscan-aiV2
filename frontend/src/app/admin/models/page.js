"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getModelVersions, uploadModelVersion, activateModelVersion, updateModelVersion } from "@/lib/api";

export default function ModelsPage() {
  const router = useRouter();
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");
  const [activatingId, setActivatingId] = useState(null);

  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ accuracy: "", precision_score: "", recall_score: "", f1_score: "", notes: "" });

  const activeModel = models.find((m) => m.status === "active");
  const latestModel = models.length > 0 ? models[0] : null;

  useEffect(() => {
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    setLoading(true);
    getModelVersions(token)
      .then(setModels)
      .catch((err) => {
        if (err.message.includes("401") || err.message.toLowerCase().includes("token")) {
          localStorage.removeItem("osteoscan_admin_token");
          router.push("/admin/login");
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  function fetchModels() {
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) return;
    getModelVersions(token).then(setModels).catch(() => {});
  }

  function handleActivate(modelId) {
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) return;

    setActivatingId(modelId);
    setActionMsg("");

    activateModelVersion(token, modelId)
      .then((res) => {
        setActionMsg(res.message);
        fetchModels();
      })
      .catch((err) => setActionMsg(err.message))
      .finally(() => setActivatingId(null));
  }

  function startEdit(model) {
    setEditingId(model.id);
    setEditForm({
      accuracy: model.accuracy != null ? String(model.accuracy * 100) : "",
      precision_score: model.precision_score != null ? String(model.precision_score * 100) : "",
      recall_score: model.recall_score != null ? String(model.recall_score * 100) : "",
      f1_score: model.f1_score != null ? String(model.f1_score * 100) : "",
      notes: model.notes || "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm({ accuracy: "", precision_score: "", recall_score: "", f1_score: "", notes: "" });
  }

  async function saveEdit(modelId) {
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) return;

    const data = {};
    if (editForm.accuracy !== "") data.accuracy = parseFloat(editForm.accuracy) / 100;
    if (editForm.precision_score !== "") data.precision_score = parseFloat(editForm.precision_score) / 100;
    if (editForm.recall_score !== "") data.recall_score = parseFloat(editForm.recall_score) / 100;
    if (editForm.f1_score !== "") data.f1_score = parseFloat(editForm.f1_score) / 100;
    if (editForm.notes !== "") data.notes = editForm.notes;

    try {
      await updateModelVersion(token, modelId, data);
      setActionMsg("Model berhasil diperbarui.");
      cancelEdit();
      fetchModels();
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    const token = localStorage.getItem("osteoscan_admin_token");
    if (!token) return;

    const form = e.target;
    const file = form.file.files[0];
    if (!file) return;

    setUploading(true);
    setUploadError("");

    try {
      const accuracy = (parseFloat(form.accuracy.value) || 0) / 100;
      const precision = (parseFloat(form.precision.value) || 0) / 100;
      const recall = (parseFloat(form.recall.value) || 0) / 100;
      const f1 = (parseFloat(form.f1.value) || 0) / 100;
      const notes = form.notes.value;

      await uploadModelVersion(token, file, accuracy, precision, recall, f1, notes);
      setShowUpload(false);
      setActionMsg("Model berhasil diupload.");
      fetchModels();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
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

        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-[28px] mb-2">Manajemen Model AI</h1>
            <p className="text-text-secondary">Kelola versi model yang digunakan untuk prediksi.</p>
          </div>
          <button onClick={() => setShowUpload(!showUpload)}
            className="text-[13px] font-semibold text-[#062220] bg-teal px-4 py-2.5 rounded-lg hover:bg-[#5EEAD4] transition-all">
            {showUpload ? "Batal" : "+ Upload Model Baru"}
          </button>
        </div>

        {actionMsg && (
          <p className="text-teal bg-teal-dim border border-teal/25 rounded-lg px-4 py-3 mb-8 text-[13.5px]">
            {actionMsg}
          </p>
        )}

        {/* Model Status Card */}
        {!loading && models.length > 0 && (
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

            <div className="bg-bg-deep border border-line rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 text-text-muted mb-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75" />
                </svg>
                <span className="text-[12px] font-medium">Versi Model</span>
              </div>
              <div className="text-[18px] font-bold text-text-primary font-mono break-all">
                {activeModel ? activeModel.file_name : "-"}
              </div>
            </div>

            <div className="grid md:grid-cols-5 gap-4">
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                  <span className="text-[12px] font-medium">Accuracy</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {activeModel && activeModel.accuracy != null
                    ? `${(activeModel.accuracy * 100).toFixed(1)}%`
                    : "-"}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                  <span className="text-[12px] font-medium">Precision</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {activeModel && activeModel.precision_score != null
                    ? `${(activeModel.precision_score * 100).toFixed(1)}%`
                    : "-"}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                  <span className="text-[12px] font-medium">Recall</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {activeModel && activeModel.recall_score != null
                    ? `${(activeModel.recall_score * 100).toFixed(1)}%`
                    : "-"}
                </div>
              </div>
              <div className="bg-bg-deep border border-line rounded-xl p-4">
                <div className="flex items-center gap-2 text-text-muted mb-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                  <span className="text-[12px] font-medium">F1 Score</span>
                </div>
                <div className="text-[18px] font-bold text-[#34D399] font-mono">
                  {activeModel && activeModel.f1_score != null
                    ? `${(activeModel.f1_score * 100).toFixed(1)}%`
                    : "-"}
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
                    {activeModel ? "Aktif" : "Tidak Ada"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {showUpload && (
          <form onSubmit={handleUpload} className="bg-bg-panel border border-line rounded-xl p-7 mb-8">
            <h2 className="font-display text-[18px] mb-5">Upload Model Baru</h2>
            <div className="grid md:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-[13px] text-text-secondary mb-2">File Model (.keras)</label>
                <input type="file" name="file" accept=".keras" required
                  className="w-full text-[13px] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-[13px] file:font-semibold file:bg-teal file:text-[#062220] hover:file:bg-[#5EEAD4] file:cursor-pointer bg-bg-deep border border-line rounded-lg px-3 py-2 focus:outline-none focus:border-teal transition-colors" />
              </div>
              <div>
                <label className="block text-[13px] text-text-secondary mb-2">Accuracy (%)</label>
                <input type="number" name="accuracy" step="0.1" min="0" max="100" placeholder="95"
                  className="w-full bg-bg-deep border border-line rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-teal transition-colors" />
              </div>
              <div>
                <label className="block text-[13px] text-text-secondary mb-2">Precision (%)</label>
                <input type="number" name="precision" step="0.1" min="0" max="100" placeholder="94"
                  className="w-full bg-bg-deep border border-line rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-teal transition-colors" />
              </div>
              <div>
                <label className="block text-[13px] text-text-secondary mb-2">Recall (%)</label>
                <input type="number" name="recall" step="0.1" min="0" max="100" placeholder="93"
                  className="w-full bg-bg-deep border border-line rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-teal transition-colors" />
              </div>
              <div>
                <label className="block text-[13px] text-text-secondary mb-2">F1 Score (%)</label>
                <input type="number" name="f1" step="0.1" min="0" max="100" placeholder="92"
                  className="w-full bg-bg-deep border border-line rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-teal transition-colors" />
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-[13px] text-text-secondary mb-2">Catatan</label>
              <textarea name="notes" rows={2} placeholder="Deskripsi model, dataset yang dipakai, dll."
                className="w-full bg-bg-deep border border-line rounded-lg px-3 py-2.5 text-[14px] focus:outline-none focus:border-teal transition-colors resize-none" />
            </div>
            {uploadError && (
              <p className="text-[13px] text-rose bg-rose/10 border border-rose/25 rounded-lg px-4 py-3 mb-5">{uploadError}</p>
            )}
            <button type="submit" disabled={uploading}
              className="text-[14px] font-semibold text-[#062220] bg-teal px-6 py-2.5 rounded-lg hover:bg-[#5EEAD4] transition-all disabled:opacity-50">
              {uploading ? "Mengupload..." : "Upload"}
            </button>
          </form>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-teal border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-text-muted text-[14px]">Memuat data...</span>
          </div>
        ) : models.length === 0 ? (
          <div className="bg-bg-panel border border-line rounded-xl p-10 text-center">
            <svg className="w-10 h-10 text-text-muted mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="text-text-muted text-[14px]">Belum ada versi model yang diupload.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {models.map((model) => (
              <div key={model.id}
                className={`bg-bg-panel border rounded-xl p-6 transition-colors ${
                  model.status === "active" ? "border-teal/40" : "border-line hover:border-line-bright"
                }`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span className="font-mono text-[14px] font-medium text-text-primary">{model.file_name}</span>
                      {model.status === "active" ? (
                        <span className="text-[11px] font-semibold text-[#062220] bg-teal px-2.5 py-0.5 rounded-full">AKTIF</span>
                      ) : (
                        <span className="text-[11px] text-text-muted border border-line-bright px-2.5 py-0.5 rounded-full">Tidak Aktif</span>
                      )}
                    </div>
                    {editingId === model.id ? (
                      <div className="flex flex-wrap gap-x-4 gap-y-3">
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">Accuracy (%)</label>
                          <input type="number" step="0.1" min="0" max="100"
                            value={editForm.accuracy}
                            onChange={(e) => setEditForm({ ...editForm, accuracy: e.target.value })}
                            className="w-24 bg-bg-deep border border-line rounded px-2.5 py-1.5 text-[13px] focus:outline-none focus:border-teal" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">Precision (%)</label>
                          <input type="number" step="0.1" min="0" max="100"
                            value={editForm.precision_score}
                            onChange={(e) => setEditForm({ ...editForm, precision_score: e.target.value })}
                            className="w-24 bg-bg-deep border border-line rounded px-2.5 py-1.5 text-[13px] focus:outline-none focus:border-teal" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">Recall (%)</label>
                          <input type="number" step="0.1" min="0" max="100"
                            value={editForm.recall_score}
                            onChange={(e) => setEditForm({ ...editForm, recall_score: e.target.value })}
                            className="w-24 bg-bg-deep border border-line rounded px-2.5 py-1.5 text-[13px] focus:outline-none focus:border-teal" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-text-muted mb-1">F1 Score (%)</label>
                          <input type="number" step="0.1" min="0" max="100"
                            value={editForm.f1_score}
                            onChange={(e) => setEditForm({ ...editForm, f1_score: e.target.value })}
                            className="w-24 bg-bg-deep border border-line rounded px-2.5 py-1.5 text-[13px] focus:outline-none focus:border-teal" />
                        </div>
                        <div className="w-full">
                          <label className="block text-[11px] text-text-muted mb-1">Catatan</label>
                          <textarea rows={1}
                            value={editForm.notes}
                            onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                            className="w-full bg-bg-deep border border-line rounded px-2.5 py-1.5 text-[13px] focus:outline-none focus:border-teal resize-none" />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-text-muted">
                        {model.accuracy != null && (
                          <span>Accuracy: <strong className="text-text-secondary">{(model.accuracy * 100).toFixed(1)}%</strong></span>
                        )}
                        {model.precision_score != null && (
                          <span>Precision: <strong className="text-text-secondary">{(model.precision_score * 100).toFixed(1)}%</strong></span>
                        )}
                        {model.recall_score != null && (
                          <span>Recall: <strong className="text-text-secondary">{(model.recall_score * 100).toFixed(1)}%</strong></span>
                        )}
                        {model.f1_score != null && (
                          <span>F1 Score: <strong className="text-text-secondary">{(model.f1_score * 100).toFixed(1)}%</strong></span>
                        )}
                        <span>
                          Dibuat: {new Date(model.trained_at).toLocaleDateString("id-ID", {
                            year: "numeric", month: "long", day: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {editingId === model.id ? (
                      <>
                        <button onClick={() => saveEdit(model.id)}
                          className="text-[13px] font-semibold text-[#062220] bg-teal px-4 py-2 rounded-lg hover:bg-[#5EEAD4] transition-all">
                          Simpan
                        </button>
                        <button onClick={cancelEdit}
                          className="text-[13px] text-text-muted border border-line-bright px-4 py-2 rounded-lg hover:text-text-primary transition-all">
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(model)}
                          className="text-[13px] text-text-muted border border-line-bright px-3 py-2 rounded-lg hover:text-text-primary hover:border-text-muted transition-all">
                          Edit
                        </button>
                        {model.status !== "active" && (
                          <button onClick={() => handleActivate(model.id)} disabled={activatingId === model.id}
                            className="text-[13px] text-teal border border-teal/40 px-4 py-2 rounded-lg hover:bg-teal/10 transition-all disabled:opacity-50">
                            {activatingId === model.id ? (
                              <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 border-2 border-teal border-t-transparent rounded-full animate-spin" />
                                ...
                              </span>
                            ) : "Aktifkan"}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}


      </main>
    </div>
  );
}
