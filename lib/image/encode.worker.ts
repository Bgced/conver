// language: TypeScript, file: lib/image/encode.worker.ts, runtime: browser Web Worker (module worker)
// Proses berat (resize + encode jpg/png/webp) jalan di worker biar UI nggak ngelag.
// Protokol: { id, bitmap|imageData, width?, height?, format, quality } -> { id, blob } | { id, error }

type RasterFormat = "jpg" | "png" | "webp";

interface EncodeReq {
  id: number;
  /** Ditransfer (ownership pindah ke worker, worker yang wajib close). */
  bitmap?: ImageBitmap;
  /** Alternatif kalau bitmap gak bisa ditransfer. */
  imageData?: ImageData;
  width?: number;
  height?: number;
  format: RasterFormat;
  /** 0-100. */
  quality: number;
}

type EncodeRes = { id: number; blob: Blob } | { id: number; error: string };

const MIME: Record<RasterFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** Scope worker: DOM lib ngetipe `self` sebagai Window, jadi dipetakan manual. */
const scope = self as unknown as {
  onmessage: ((ev: MessageEvent<EncodeReq>) => void) | null;
  postMessage(msg: EncodeRes): void;
};

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0.85;
  return Math.min(1, Math.max(0, n));
}

function fail(req: EncodeReq, err: unknown): void {
  try {
    req.bitmap?.close();
  } catch {
    /* bitmap mungkin udah ditutup/dineuter */
  }
  const msg = err instanceof Error ? err.message : String(err);
  scope.postMessage({ id: req.id, error: msg });
}

async function handle(req: EncodeReq): Promise<void> {
  try {
    if (typeof OffscreenCanvas === "undefined") {
      throw new Error("NO_OFFSCREEN");
    }
    const srcW = req.bitmap?.width ?? req.imageData?.width ?? 0;
    const srcH = req.bitmap?.height ?? req.imageData?.height ?? 0;
    const w = Math.max(1, Math.round(req.width ?? srcW));
    const h = Math.max(1, Math.round(req.height ?? srcH));
    if (!srcW || !srcH) throw new Error("NO_INPUT");

    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("NO_CTX");
    ctx.imageSmoothingQuality = "high";

    // JPG gak punya alpha: flatten ke latar putih biar gak jadi hitam.
    if (req.format === "jpg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }

    if (req.bitmap) {
      ctx.drawImage(req.bitmap, 0, 0, w, h);
      try {
        req.bitmap.close();
      } catch {
        /* ditutup dua kali aman */
      }
    } else if (req.imageData) {
      const tmp = await createImageBitmap(req.imageData);
      ctx.drawImage(tmp, 0, 0, w, h);
      tmp.close();
    } else {
      throw new Error("NO_INPUT");
    }

    const blob = await canvas.convertToBlob({
      type: MIME[req.format],
      quality: clamp01(req.quality / 100),
    });
    if (!blob) throw new Error("ENCODE_NULL");
    scope.postMessage({ id: req.id, blob });
  } catch (err) {
    fail(req, err);
  }
}

scope.onmessage = (ev: MessageEvent<EncodeReq>): void => {
  void handle(ev.data);
};