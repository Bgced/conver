// language: TypeScript, file: lib/image/encode.ts, runtime: browser (client worker + fallback main thread)
// Encode + resize raster (jpg/png/webp) via Web Worker (OffscreenCanvas + convertToBlob).
// Kalau Worker/OffscreenCanvas gak ada (Safari lama), fallback encode di main thread pakai canvas biasa.
// AVIF: dynamic import @jsquash/avif di main thread (wasm-nya udah cukup ringan).

import { AbortedError } from "./pipeline";

export type RasterFormat = "jpg" | "png" | "webp";

export interface RasterEncodeInput {
  /** Sumber piksel: salah satu wajib ada. Bitmap boleh ditransfer ke worker. */
  bitmap?: ImageBitmap;
  imageData?: ImageData;
  /** Ukuran hasil (default = ukuran sumber). */
  width?: number;
  height?: number;
  format: RasterFormat;
  /** 0-100. */
  quality: number;
  signal?: AbortSignal;
}

interface EncodeReq {
  id: number;
  bitmap?: ImageBitmap;
  imageData?: ImageData;
  width?: number;
  height?: number;
  format: RasterFormat;
  quality: number;
}

type EncodeRes = { id: number; blob: Blob } | { id: number; error: string };

interface Pending {
  resolve: (blob: Blob) => void;
  reject: (err: Error) => void;
}

const MIME: Record<RasterFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();

function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return 85;
  return Math.min(100, Math.max(0, Math.round(q)));
}

function abortError(): AbortedError {
  return new AbortedError();
}

/** Tolak SEMUA promise yang lagi nunggu + matiin worker. Dipanggil pas abort / worker error. */
function shutdownAll(err: Error): void {
  for (const [, p] of pending) p.reject(err);
  pending.clear();
  if (worker) {
    try {
      worker.terminate();
    } catch {
      /* udah mati */
    }
    worker = null;
  }
}

function canUseWorker(): boolean {
  return (
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof document !== "undefined"
  );
}

function ensureWorker(): Worker {
  if (worker) return worker;
  const w = new Worker(new URL("./encode.worker.ts", import.meta.url));

  w.onmessage = (ev: MessageEvent<EncodeRes>): void => {
    const data = ev.data;
    const p = pending.get(data.id);
    if (!p) return;
    pending.delete(data.id);
    if ("error" in data) {
      p.reject(new Error(data.error));
    } else {
      p.resolve(data.blob);
    }
  };

  w.onerror = (ev: ErrorEvent): void => {
    // Worker gagal dibundle/load: buang, semua yang nunggu ditolak.
    shutdownAll(new Error(ev.message || "WORKER_LOAD"));
    if (typeof ev.preventDefault === "function") ev.preventDefault();
  };

  worker = w;
  return w;
}

function encodeViaWorker(input: RasterEncodeInput): Promise<Blob> {
  const w = ensureWorker();
  const id = nextId++;
  const req: EncodeReq = {
    id,
    bitmap: input.bitmap,
    imageData: input.imageData,
    width: input.width,
    height: input.height,
    format: input.format,
    quality: clampQuality(input.quality),
  };
  const transfer: Transferable[] = input.bitmap ? [input.bitmap] : [];

  return new Promise<Blob>((resolve, reject) => {
    if (input.signal?.aborted) {
      reject(abortError());
      return;
    }
    pending.set(id, { resolve, reject });

    const onAbort = (): void => {
      const p = pending.get(id);
      if (p) {
        pending.delete(id);
        p.reject(abortError());
      }
      shutdownAll(abortError());
    };
    // Abort -> terminate worker + tolak promise id itu (dan yang lain, emang satu run).
    input.signal?.addEventListener("abort", onAbort, { once: true });

    try {
      w.postMessage(req, transfer);
    } catch (err) {
      pending.delete(id);
      reject(new Error(err instanceof Error ? err.message : "POST_FAIL"));
    }
  });
}

/** Encode lewat canvas biasa di main thread (fallback Safari lama / Worker gak ada). */
async function encodeOnMainThread(input: RasterEncodeInput): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error("NO_DOM");
  }
  const srcW = input.bitmap?.width ?? input.imageData?.width ?? 0;
  const srcH = input.bitmap?.height ?? input.imageData?.height ?? 0;
  const w = Math.max(1, Math.round(input.width ?? srcW));
  const h = Math.max(1, Math.round(input.height ?? srcH));
  if (!srcW || !srcH) throw new Error("NO_INPUT");

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("NO_CTX");
  ctx.imageSmoothingQuality = "high";

  if (input.format === "jpg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }

  if (input.bitmap) {
    ctx.drawImage(input.bitmap, 0, 0, w, h);
  } else if (input.imageData) {
    const tmp = await createImageBitmap(input.imageData);
    ctx.drawImage(tmp, 0, 0, w, h);
    tmp.close();
  } else {
    throw new Error("NO_INPUT");
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("TOBLOB_NULL"));
      },
      MIME[input.format],
      clampQuality(input.quality) / 100,
    );
  });
}

/** Pesan error yang ramah buat kegagalan encode (judge-nya di browser). */
function friendlyEncodeError(): string {
  return "Browser kamu gagal nge-encode gambarnya. Coba file atau format lain ya.";
}

/** Encode raster (jpg/png/webp) dengan opsi resize. Selalu cek signal dulu. */
export async function encodeRaster(input: RasterEncodeInput): Promise<Blob> {
  if (input.signal?.aborted) throw abortError();

  if (canUseWorker()) {
    try {
      return await encodeViaWorker(input);
    } catch (err) {
      if (err instanceof AbortedError) throw err;
      // Bitmap udah ditransfer ke worker (gak bisa dipakai ulang): nggak bisa fallback.
      if (input.bitmap && isNeutered(input.bitmap)) {
        throw new Error(friendlyEncodeError());
      }
      // Selain itu (worker gagal total): lanjut ke jalur main thread.
    }
  }

  try {
    return await encodeOnMainThread(input);
  } catch (err) {
    if (err instanceof AbortedError) throw err;
    throw new Error(friendlyEncodeError());
  }
}

/** Deteksi ImageBitmap yang udah ditransfer (width jadi 0 / close dipanggil). */
function isNeutered(bitmap: ImageBitmap): boolean {
  try {
    return bitmap.width === 0 && bitmap.height === 0;
  } catch {
    return true;
  }
}

/** Rapikan resource encoder (terminate worker + tolak yang masih nunggu). */
export function disposeEncoder(): void {
  shutdownAll(abortError());
}

/** Gambar bitmap ke ukuran target lalu ambil ImageData-nya (buat AVIF / jalur wasm). */
export async function rasterizeToImageData(
  bitmap: ImageBitmap,
  width?: number,
  height?: number,
): Promise<ImageData> {
  const w = Math.max(1, Math.round(width ?? bitmap.width));
  const h = Math.max(1, Math.round(height ?? bitmap.height));

  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h);
    }
  }
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h);
    }
  }
  throw new Error("NO_CANVAS");
}

export interface AvifEncodeInput {
  bitmap?: ImageBitmap;
  imageData?: ImageData;
  width?: number;
  height?: number;
  /** 0-100. */
  quality: number;
  signal?: AbortSignal;
}

/** Encode AVIF via @jsquash/avif (wasm) di main thread.
 *  Kalau gagal/unsupported, lempar Error berbahasa Indonesia yang ramah. */
export async function encodeAvif(input: AvifEncodeInput): Promise<Blob> {
  if (input.signal?.aborted) throw abortError();
  const unsupported = (): Error =>
    new Error(
      "Browser kamu belum bisa nge-encode AVIF. Coba pakai Chrome, Edge, atau Firefox terbaru ya.",
    );

  try {
    const { encode } = await import("@jsquash/avif");
    let imageData = input.imageData;
    if (!imageData) {
      if (!input.bitmap) throw new Error("NO_INPUT");
      imageData = await rasterizeToImageData(input.bitmap, input.width, input.height);
    }
    const q = clampQuality(input.quality);
    const buf = await encode(imageData, { quality: q, qualityAlpha: q });
    if (input.signal?.aborted) throw abortError();
    if (!buf || buf.byteLength === 0) throw unsupported();
    return new Blob([buf], { type: "image/avif" });
  } catch (err) {
    if (err instanceof AbortedError) throw err;
    if (err instanceof Error && err.message === "NO_CANVAS") throw unsupported();
    if (err instanceof Error && err.message === "NO_INPUT") {
      throw new Error("Gambarnya nggak bisa dibaca, coba upload ulang ya.");
    }
    throw unsupported();
  }
}