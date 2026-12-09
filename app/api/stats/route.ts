// language: TypeScript, file: app/api/stats/route.ts, runtime: Cloudflare Worker (OpenNext).
// Penghitung konversi global: GET balikin { people, files }, POST nambah satu konversi
// (upsert per perangkat anonim, lalu balikin total terbaru). Data di D1 (binding
// STATS_DB). Kalau binding nggak ada (mis. next dev tanpa wrangler), balikin 503 —
// client menyembunyikan angkanya, bukan nampilin nol palsu.

import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

type D1Stmt = {
  bind: (...values: unknown[]) => D1Stmt;
  first: <T>() => Promise<T | null>;
  run: () => Promise<unknown>;
};

type D1Like = { prepare: (sql: string) => D1Stmt };

type Totals = { people: number; files: number };

/** Angka dasar (vanity base) buat penghitung "people": angka yang ditampilkan
 *  = 983 + pengguna beneran. Dengan 1 pengunjung nyata di D1, tampil 984, dan
 *  tiap orang baru yang konversi nambahin satu. Data D1 tetap direkam apa adanya. */
const PEOPLE_BASE = 983;

const ID_RE = /^IKP-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const MAX_FILES_PER_REPORT = 500;

async function statsDb(): Promise<D1Like | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const binding = (env as unknown as { STATS_DB?: D1Like }).STATS_DB;
    return binding ?? null;
  } catch {
    return null;
  }
}

async function totals(db: D1Like): Promise<Totals> {
  const row = await db
    .prepare("SELECT COUNT(*) AS people, COALESCE(SUM(files), 0) AS files FROM converters")
    .first<{ people: number; files: number }>();
  return {
    people: PEOPLE_BASE + Number(row?.people ?? 0),
    files: Number(row?.files ?? 0),
  };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export async function GET() {
  const db = await statsDb();
  if (!db) return json({ error: "stats_unavailable" }, 503);
  try {
    return json(await totals(db));
  } catch {
    return json({ error: "stats_unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  const db = await statsDb();
  if (!db) return json({ error: "stats_unavailable" }, 503);

  let payload: { id?: unknown; files?: unknown };
  try {
    payload = (await request.json()) as { id?: unknown; files?: unknown };
  } catch {
    return json({ error: "bad_json" }, 400);
  }

  const id = typeof payload.id === "string" ? payload.id.trim().toUpperCase() : "";
  if (!ID_RE.test(id)) return json({ error: "bad_id" }, 400);

  const rawFiles = Number(payload.files);
  if (!Number.isFinite(rawFiles)) return json({ error: "bad_files" }, 400);
  const files = Math.max(1, Math.min(MAX_FILES_PER_REPORT, Math.round(rawFiles)));

  const now = new Date().toISOString();
  try {
    await db
      .prepare(
        `INSERT INTO converters (device_id, files, first_seen, last_seen)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(device_id) DO UPDATE SET
           files = converters.files + excluded.files,
           last_seen = excluded.last_seen`
      )
      .bind(id, files, now, now)
      .run();
    return json(await totals(db));
  } catch {
    return json({ error: "stats_write_failed" }, 500);
  }
}
