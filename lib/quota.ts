// language: TypeScript, file: lib/quota.ts, runtime: browser (localStorage + sessionStorage).
// Kuota konversi harian + statistik kunjungan, gaya situs referensi (25/25 per hari).
// PENYIMPANAN LOKAL: belum ada backend di repo ini, jadi angkanya per perangkat,
// bukan global — label di UI harus jujur nunjukin itu. Semua fungsi aman dipanggil
// di server side render (langsung balikin nilai netral tanpa akses window).

export const QUOTA_PER_DAY = 25;

/** Harga Premium yang ditampilin di kartu pricing (ganti sesuai kebutuhan). */
export const PREMIUM_PRICE = "Rp15.000 / bulan";

/** Kontak admin buat konfirmasi transfer QRIS. ISI SEBELUM PUBLISH. */
export const ADMIN_CONTACT = "ISI_KONTAK_ADMIN";

const KEY_QUOTA = "conver.quota.v1";
const KEY_STATS = "conver.stats.v1";
const KEY_PREMIUM = "conver.premium.v1";
const KEY_VISIT_DONE = "conver.visit.v1";

const today = (): string => new Date().toISOString().slice(0, 10);

const hasWindow = (): boolean => typeof window !== "undefined";

function readJson<T>(key: string, fallback: T): T {
  if (!hasWindow()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage penuh/blokir: kuota gagal catat bukan alasan buat gagalin konversi
  }
}

interface QuotaState {
  date: string;
  used: number;
}

interface StatsState {
  visits: number;
  files: number;
}

/** Sisa kuota hari ini. Reset otomatis tiap ganti tanggal (waktu perangkat). */
export function getQuota(): { used: number; left: number; date: string; unlimited: boolean } {
  if (isPremium()) return { used: 0, left: Number.POSITIVE_INFINITY, date: today(), unlimited: true };
  const state = readJson<QuotaState>(KEY_QUOTA, { date: today(), used: 0 });
  const used = state.date === today() ? Math.max(0, state.used) : 0;
  return { used, left: Math.max(0, QUOTA_PER_DAY - used), date: today(), unlimited: false };
}

/**
 * Pakai 1 kuota. Balikin false kalau kuota hari ini sudah habis
 * (pemanggil wajib nolak konversinya — jangan panggil setelah run sukses).
 */
export function consumeQuota(n = 1): boolean {
  if (isPremium()) return true;
  const q = getQuota();
  if (q.left < n) return false;
  writeJson(KEY_QUOTA, { date: today(), used: q.used + n });
  return true;
}

/** Hitung kunjungan (sekali per sesi browser) + total file yang diproses. */
export function getStats(): { visits: number; files: number } {
  return readJson<StatsState>(KEY_STATS, { visits: 0, files: 0 });
}

export function recordVisit(): void {
  if (!hasWindow()) return;
  try {
    if (window.sessionStorage.getItem(KEY_VISIT_DONE)) return;
    window.sessionStorage.setItem(KEY_VISIT_DONE, "1");
  } catch {
    return;
  }
  const s = getStats();
  writeJson(KEY_STATS, { visits: s.visits + 1, files: s.files });
}

export function recordFiles(n: number): void {
  const s = getStats();
  writeJson(KEY_STATS, { visits: s.visits, files: s.files + n });
}

/** Status Premium (aktif setelah admin ngasih kode aktivasi pas bayar). */
export function isPremium(): boolean {
  return readJson<string | null>(KEY_PREMIUM, null) !== null;
}

/** Kode aktivasi dari admin. Balikin false kalau inputnya kosong. */
export function activatePremium(code: string): boolean {
  const trimmed = code.trim();
  if (!trimmed) return false;
  writeJson(KEY_PREMIUM, { code: trimmed, at: new Date().toISOString() });
  return true;
}

export function deactivatePremium(): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.removeItem(KEY_PREMIUM);
  } catch {
    // abaikan
  }
}