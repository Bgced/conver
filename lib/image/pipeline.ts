// language: TypeScript, file: lib/image/pipeline.ts, runtime: browser (pure antrean, unit-testable)
// Antrean konversi dengan batas paralelisme, progres per file, dan abort yang beneran berhenti.

import type { ProgressFn } from "@/lib/convert";

export interface MapQueueOptions {
  /** Berapa item yang boleh jalan bareng (default 2). */
  concurrency?: number;
  /** Dipanggil tiap satu item SELESAI: (done, total). */
  onProgress?: ProgressFn;
  /** Sinyal batal: item berikutnya nggak akan dimulai. */
  signal?: AbortSignal;
}

/** Error kalau user menekan Batal. */
export class AbortedError extends Error {
  constructor() {
    super("Dibatalin deh. Hasil yang udah jadi gak disimpen.");
    this.name = "AbortedError";
  }
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new AbortedError();
}

/** Jalankan fn untuk tiap item dengan batas paralelisme.
 *  - Fail-fast: error pertama langsung menolak, membawa pesan (yang memuat nama file).
 *  - Abort: cek sebelum mulai tiap item; item yang lagi jalan boleh tuntas, gak ada yang baru.
 *  - onProgress dipanggil tiap item selesai. */
export async function mapQueue<T, R>(
  items: readonly T[],
  fn: (item: T, index: number) => Promise<R>,
  opts: MapQueueOptions = {},
): Promise<R[]> {
  const total = items.length;
  const concurrency = Math.max(1, Math.min(opts.concurrency ?? 2, total || 1));
  const results: R[] = new Array<R>(total);
  const { onProgress, signal } = opts;

  throwIfAborted(signal);
  if (total === 0) return results;

  let next = 0;
  let done = 0;
  let failure: unknown = null;

  const worker = async (): Promise<void> => {
    while (true) {
      if (failure !== null) return;           // fail-fast: jangan mulai item baru
      if (signal?.aborted) throw new AbortedError();
      const i = next;
      if (i >= total) return;
      next = i + 1;
      try {
        results[i] = await fn(items[i] as T, i);
      } catch (err) {
        failure = failure ?? err;
        return;
      }
      done += 1;
      onProgress?.(done, total);
    }
  };

  const runners = Array.from({ length: concurrency }, () => worker());
  // Tunggu SEMUA runner tuntas biar gak ada promise yatim (unhandled rejection),
  // tapi error pertama tetap yang menentukan hasil.
  const settled = await Promise.allSettled(runners);
  if (failure !== null) throw failure;
  for (const s of settled) {
    if (s.status === "rejected") throw s.reason;
  }
  throwIfAborted(signal);
  return results;
}