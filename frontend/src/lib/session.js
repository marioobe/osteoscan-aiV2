/**
 * Helper session tracking tanpa login (RPD Bagian 2.1).
 * Setiap browser dapat 1 session_id unik yang disimpan di localStorage,
 * dipakai untuk menampilkan riwayat scan SEMENTARA (bukan riwayat permanen per akun).
 */

const SESSION_KEY = "osteoscan_session_id";

export function getOrCreateSessionId() {
  if (typeof window === "undefined") return null;

  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}
