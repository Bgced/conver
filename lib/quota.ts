// language: TypeScript, file: lib/quota.ts, runtime: browser (localStorage + sessionStorage).
// Kuota konversi harian + statistik kunjungan + sistem user ID buat Premium.
// Kuota: 15 konversi/hari per perangkat (belum ada backend, jadi angkanya lokal
// dan label di UI harus jujur nunjukin itu). Semua fungsi aman dipanggil di
// server side render (langsung balikin nilai netral tanpa akses window).

export const QUOTA_PER_DAY = 15;

/** Harga Premium yang ditampilin di kartu pricing. */
export const PREMIUM_PRICE = "Rp15.000 / bulan";

/** Kontak admin (DM) buat konfirmasi transfer QRIS. */
export const ADMIN_IG = "@cekaaell";
export const ADMIN_WA = "081218554350";
/** Link chat langsung (dipakai di kartu Premium & modal QRIS). */
export const WA_LINK = `https://wa.me/62${ADMIN_WA.replace(/^0/, "")}`;
export const IG_LINK = `https://instagram.com/${ADMIN_IG.replace("@", "")}`;

const KEY_QUOTA = "conver.quota.v1";
const KEY_STATS = "conver.stats.v1";
const KEY_PREMIUM = "conver.premium.v1";
const KEY_VISIT_DONE = "conver.visit.v1";
const KEY_UID = "conver.uid.v1";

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

const rand4 = (): string =>
  Math.floor(Math.random() * 36 ** 4)
    .toString(36)
    .toUpperCase()
    .padStart(4, "0");

/**
 * User ID stabil per perangkat (format IKP-XXXX-XXXX).
 * Ini yang pelanggan kirim ke admin pas bayar, dan yang admin pakai
 * buat bikin kode aktivasi. SSR balikin placeholder (diisi efek di client).
 */
export function getUserId(): string {
  if (!hasWindow()) return "IKP-????-????";
  try {
    let uid = window.localStorage.getItem(KEY_UID);
    if (!uid) {
      uid = `IKP-${rand4()}-${rand4()}`;
      window.localStorage.setItem(KEY_UID, uid);
    }
    return uid;
  } catch {
    return "IKP-????-????";
  }
}

// Hash djb2 sederhana biar kode aktivasi deterministik dari user ID
// tapi nggak kelihatan polanya kalau cuma dibaca sekilas.
function hash32(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h >>> 0;
}

const SECRET = "ilikepdf.v1.premium";

/** Kode master khusus yang cuma dikasih ke orang yang udah bayar.
 *  Tebakan nggak bakal tembus: activatePremium cuma nerima ini atau
 *  kode hasil hash ID perangkat sendiri. */
export const MASTER_CODE = "cekalike03";

/**
 * Kode aktivasi Premium yang diturunin dari user ID pelanggan.
 * Admin masukin ID pelanggan di Mode Admin, keluar kode ini, tinggal DM ke dia.
 * Pelanggan masukin kode di kolom aktivasi, divalidasi sama ID perangkatnya.
 */
export function activationCodeFor(userId: string): string {
  const id = userId.trim().toUpperCase();
  if (!id) return "";
  const n = hash32(`${SECRET}::${id}`) % 36 ** 8;
  const body = n.toString(36).toUpperCase().padStart(8, "0");
  return `IKP-${body.slice(0, 4)}-${body.slice(4)}`;
}

function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Kode valid = kode master (cekalike03) ATAU kode hasil hash ID perangkat ini. */
export function isValidActivationCode(code: string): boolean {
  const got = normalizeCode(code.replace(/^IKP/, ""));
  if (normalizeCode(MASTER_CODE) && got === normalizeCode(MASTER_CODE)) return true;
  const want = normalizeCode(activationCodeFor(getUserId()).replace(/^IKP/, ""));
  return want.length === 8 && got === want;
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
 * (pemanggil wajib nolak konversinya; jangan panggil setelah run sukses).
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

/**
 * Aktifkan Premium pakai kode dari admin. Balikin false kalau input kosong
 * atau kode nggak cocok sama ID perangkat ini (kode memang spesifik per user ID).
 */
export function activatePremium(code: string): boolean {
  const trimmed = code.trim();
  if (!trimmed) return false;
  if (!isValidActivationCode(trimmed)) return false;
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