// language: TypeScript, file: lib/stats.ts, runtime: browser.
// Klien penghitung konversi global: baca total dari /api/stats, lapor tiap konversi
// sukses (ID perangkat anonim + jumlah file), lalu sebar update lewat event
// "conver:stats" biar semua komponen yang nampilin angka ikut segar.
// Kalau API belum siap (mis. next dev tanpa binding D1), semua fungsi balikin null
// dan UI nyembunyiin angkanya — nggak pernah nampilin angka palsu.

import { getUserId } from "@/lib/quota";
import type { TKey } from "@/lib/i18n";

export type GlobalStats = { people: number; files: number };

const EVT = "conver:stats";
const REFRESH_MS = 15_000;

let cache: GlobalStats | null = null;
let inflight: Promise<GlobalStats | null> | null = null;

function publish(stats: GlobalStats | null) {
  if (!stats) return;
  cache = stats;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<GlobalStats>(EVT, { detail: stats }));
  }
}

/** Angka terakhir yang berhasil dibaca (buat render pertama tanpa nunggu fetch). */
export function cachedStats(): GlobalStats | null {
  return cache;
}

function parseStats(payload: unknown): GlobalStats | null {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload as { people?: unknown; files?: unknown };
  const people = Number(raw.people);
  const files = Number(raw.files);
  if (!Number.isFinite(people) || !Number.isFinite(files)) return null;
  if (people < 0 || files < 0) return null;
  return { people: Math.floor(people), files: Math.floor(files) };
}

async function request(method: "GET" | "POST", body?: unknown): Promise<GlobalStats | null> {
  try {
    const res = await fetch("/api/stats", {
      method,
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      keepalive: method === "POST",
    });
    if (!res.ok) return null;
    return parseStats(await res.json());
  } catch {
    return null;
  }
}

/** Baca total global terbaru. Permintaan paralel digabung jadi satu. */
export async function fetchGlobalStats(): Promise<GlobalStats | null> {
  if (inflight) return inflight;
  inflight = request("GET").then((stats) => {
    inflight = null;
    publish(stats);
    return stats;
  });
  return inflight;
}

/** Lapor satu konversi sukses. Balikin total terbaru (atau null kalau gagal). */
export async function reportConversion(files: number): Promise<GlobalStats | null> {
  const count = Math.max(1, Math.min(500, Math.round(files)));
  const stats = await request("POST", { id: getUserId(), files: count });
  publish(stats);
  return stats;
}

/** Berlangganan update angka. Balikin fungsi buat berhenti. */
export function onGlobalStats(cb: (stats: GlobalStats) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => cb((e as CustomEvent<GlobalStats>).detail);
  window.addEventListener(EVT, handler);
  return () => window.removeEventListener(EVT, handler);
}

/** Interval refresh yang aman: cuma jalan pas tab kelihatan. */
export const STATS_REFRESH_MS = REFRESH_MS;

/**
 * Kalimat statistik yang gramatikal: bentuk tunggal/jamak Inggris diurus di sini
 * supaya "1 people have converted 1 files" nggak pernah muncul.
 */
export function statsLabel(
  stats: GlobalStats,
  t: (k: TKey, vars?: Record<string, string | number>) => string,
  n: (value: number) => string
): string {
  const { people, files } = stats;
  if (people <= 0) {
    if (files <= 0) return t("stats.none");
    return files === 1
      ? t("stats.filesOnlyOne")
      : t("stats.filesOnly", { n: n(files) });
  }
  if (files <= 0) {
    return people === 1 ? t("stats.peopleOne") : t("stats.people", { n: n(people) });
  }
  if (people === 1 && files === 1) return t("stats.bothOneOne");
  if (people === 1) return t("stats.bothOnePerson", { files: n(files) });
  if (files === 1) return t("stats.bothOneFile", { people: n(people) });
  return t("stats.both", { people: n(people), files: n(files) });
}
