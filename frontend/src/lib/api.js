/**
 * Helper terpusat untuk semua panggilan ke backend FastAPI.
 * Supaya base URL & error handling tidak ditulis berulang di setiap halaman.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function uploadScan(file, sessionId) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/api/scan/upload?session_id=${sessionId}`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Gagal memproses foto. Coba lagi.");
  }

  return res.json();
}

export async function getScanHistory(sessionId) {
  const res = await fetch(`${API_URL}/api/scan/history/${sessionId}`);
  if (!res.ok) throw new Error("Gagal mengambil riwayat scan");
  return res.json();
}

export async function loginAdmin(username, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Login gagal. Periksa kembali username/password.");
  }

  return res.json();
}

export async function getDashboardStats(token) {
  const res = await fetch(`${API_URL}/api/admin/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal mengambil data dashboard");
  return res.json();
}

export async function getTrainingPool(token, statusFilter = "pending") {
  const res = await fetch(`${API_URL}/api/admin/training-pool?status_filter=${statusFilter}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal mengambil data training pool");
  return res.json();
}

export async function reviewTrainingPoolItem(token, poolId, status, labelFinal) {
  const res = await fetch(`${API_URL}/api/admin/training-pool/${poolId}/review`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status, label_final: labelFinal || null }),
  });
  if (!res.ok) throw new Error("Gagal mereview item");
  return res.json();
}

export async function getModelVersions(token) {
  const res = await fetch(`${API_URL}/api/admin/models`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal mengambil data model");
  return res.json();
}

export async function uploadModelVersion(token, file, accuracy, precision, recall, f1, notes) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("accuracy", String(accuracy));
  formData.append("precision_score", String(precision));
  formData.append("recall_score", String(recall));
  formData.append("f1_score", String(f1));
  formData.append("notes", notes);

  const res = await fetch(`${API_URL}/api/admin/models/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Gagal upload model");
  }
  return res.json();
}

export async function updateModelVersion(token, modelId, data) {
  const res = await fetch(`${API_URL}/api/admin/models/${modelId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Gagal mengupdate model");
  }
  return res.json();
}

export async function activateModelVersion(token, modelId) {
  const res = await fetch(`${API_URL}/api/admin/models/${modelId}/activate`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal mengaktifkan model");
  return res.json();
}

export async function getAllScans(token) {
  const res = await fetch(`${API_URL}/api/admin/scans`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal mengambil data scan");
  return res.json();
}

export async function updateScan(token, scanId, data) {
  const res = await fetch(`${API_URL}/api/admin/scans/${scanId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal mengupdate scan");
  return res.json();
}

export async function deleteScan(token, scanId) {
  const res = await fetch(`${API_URL}/api/admin/scans/${scanId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal menghapus scan");
  return res.json();
}

export async function triggerTraining(token) {
  const res = await fetch(`${API_URL}/api/admin/training/trigger`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Gagal memulai training");
  }
  return res.json();
}

export async function getTrainingJobs(token) {
  const res = await fetch(`${API_URL}/api/admin/training/jobs`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal mengambil data training job");
  return res.json();
}

export async function cancelTrainingJob(token, jobId) {
  const res = await fetch(`${API_URL}/api/admin/training/${jobId}/cancel`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || "Gagal membatalkan training");
  }
  return res.json();
}
