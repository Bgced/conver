// language: TypeScript, file: lib/image/converters.ts, runtime: browser (library berat dynamic import di dalam)
// 10 fungsi kontrak tool gambar Fase 1. Semua:
//   - validasi magic bytes dulu (bukan ngandelin ekstensi), pesan error ramah + nama file
//   - nama hasil lewat safeOutName (lib/names.ts), gak nulis ulang sanitasi
//   - progres onProgress per file SELESEI
//   - memori dibersihin: bitmap.close() + disposeEncoder() (worker terminate)

import type { OutFile, ProgressFn } from "@/lib/convert";
import { safeOutName } from "@/lib/names";
import { detectImageKind, kindLabel, kindMime, type ImageKind } from "./magic";
import { mapQueue, AbortedError } from "./pipeline";
import { decodeToBitmap, closeBitmap } from "./decode";
import { encodeRaster, encodeAvif, disposeEncoder, type RasterFormat } from "./encode";
import { buildIco, parseIcoEntries } from "./ico";
import { decodeBase64, encodeBase64, wrapBase64 } from "./base64";

type Target = RasterFormat | "avif";

const EMPTY_MSG = "File-nya kosong, coba upload ulang ya.";
const NOT_IMAGE_MSG = (name: string): string =>
  `Yah, gagal. "${name}" bukan gambar yang valid. Coba lagi ya.`;
const WRONG_FORMAT_MSG = (name: string, kind: ImageKind, expected: string): string =>
  `Yah, gagal. "${name}" formatnya ${kindLabel(kind)}, bukan ${expected}. Coba pilih file yang bener ya.`;

interface ReadResult {
  file: File;
  bytes: Uint8Array<ArrayBuffer>;
  kind: ImageKind;
}

/** Validasi wajib tiap file: kosong -> ramah; bukan gambar -> ramah; format beda -> nyebut format terdeteksi. */
async function readImage(
  file: File,
  allowed: readonly ImageKind[] | null,
  expected: string,
): Promise<ReadResult> {
  if (file.size === 0) throw new Error(EMPTY_MSG);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length === 0) throw new Error(EMPTY_MSG);
  const kind = detectImageKind(bytes);
  if (!kind) throw new Error(NOT_IMAGE_MSG(file.name));
  if (allowed && !allowed.includes(kind)) {
    throw new Error(WRONG_FORMAT_MSG(file.name, kind, expected));
  }
  return { file, bytes, kind };
}

/** Bungkus error per file biar SELALU nyebut nama file (syarat fail-fast di mapQueue). */
function withName(name: string, err: unknown): Error {
  if (err instanceof AbortedError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes(name)) return err instanceof Error ? err : new Error(msg);
  return new Error(`Yah, gagal. "${name}" gagal diproses. ${msg}`);
}

function parseQuality(raw: string | undefined, def: number): number {
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return def;
  return Math.min(100, Math.max(0, n));
}

function parseTarget<T extends Target>(raw: string | undefined, allowed: readonly T[], def: T): T {
  return allowed.includes(raw as T) ? (raw as T) : def;
}

/** Kualitas default buat konversi tanpa opsi kualitas (lossy). */
const DEFAULT_LOSSY = 92;

/** Decode + encode satu file jadi format target. Bitmap SELALU ditutup. */
async function convertOne(
  v: ReadResult,
  target: Target,
  quality: number,
  outExt: string,
  signal?: AbortSignal,
): Promise<OutFile> {
  const bitmap = await decodeToBitmap({
    bytes: v.bytes,
    kind: v.kind,
    source: v.file,
    name: v.file.name,
  });
  try {
    const blob =
      target === "avif"
        ? await encodeAvif({ bitmap, quality, signal })
        : await encodeRaster({ bitmap, format: target, quality, signal });
    return { name: safeOutName(v.file.name, outExt), blob };
  } finally {
    closeBitmap(bitmap);
  }
}

/** Jalankan konversi per file + selalu beresin worker di akhir. */
async function runAll<T>(
  files: File[],
  fn: (file: File) => Promise<T>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<T[]> {
  try {
    return await mapQueue(files, fn, { concurrency: 2, onProgress, signal });
  } finally {
    disposeEncoder();
  }
}

/* ------------------------------------------------------------------ *
 * 1. HEIC ke JPG/PNG/WebP
 * ------------------------------------------------------------------ */
export async function heicConvert(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const target = parseTarget(opts.format, ["jpg", "png", "webp"], "jpg");
  const out = await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, ["heic"], "HEIC/HEIF");
        return await convertOne(v, target, DEFAULT_LOSSY, target, signal);
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
  return out;
}

/* ------------------------------------------------------------------ *
 * 1b. Semua jenis gambar -> JPG/PNG/WebP (dipakai hero homepage).
 *      Penerimaannya longgar: boleh HEIC, TIFF, AVIF, ICO, dan lainnya —
 *      yang penting magic bytes-nya kebaca sebagai gambar.
 * ------------------------------------------------------------------ */
export async function imagesToRaster(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const target = parseTarget(opts.format, ["jpg", "png", "webp"], "jpg");
  const quality = parseQuality(opts.quality, DEFAULT_LOSSY);
  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, null, "image");
        return await convertOne(v, target, quality, target, signal);
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 2. Gambar lain (AVIF/WebP/BMP/GIF/ICO/TIFF/JPG/PNG) ke JPG/PNG
 * ------------------------------------------------------------------ */
const OTHER_RASTER_KINDS: readonly ImageKind[] = [
  "avif", "webp", "bmp", "gif", "ico", "tiff", "jpg", "png",
];

export async function otherToRaster(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const target = parseTarget(opts.format, ["jpg", "png"], "jpg");
  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, OTHER_RASTER_KINDS, "gambar AVIF/WebP/BMP/GIF/TIFF/ICO/JPG/PNG");
        return await convertOne(v, target, DEFAULT_LOSSY, target, signal);
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 3. Ke WebP
 * ------------------------------------------------------------------ */
export async function toWebp(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const quality = parseQuality(opts.quality, 85);
  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, null, "gambar");
        return await convertOne(v, "webp", quality, "webp", signal);
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 4. Ke AVIF (wasm @jsquash/avif di main thread)
 * ---------------------------------------------------------------- */
export async function toAvif(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const quality = parseQuality(opts.quality, 50);
  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, null, "gambar");
        return await convertOne(v, "avif", quality, "avif", signal);
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 5. ICO ke PNG (satu output per ukuran di dalam ICO)
 * ------------------------------------------------------------------ */
export async function icoToPng(
  files: File[],
  _opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const nested = await runAll(
    files,
    async (file): Promise<OutFile[]> => {
      try {
        const v = await readImage(file, ["ico"], "ikon ICO");
        const entries = parseIcoEntries(v.bytes);
        const pngEntries = entries.filter((e) => {
          const p = v.bytes.subarray(e.offset, e.offset + e.length);
          return p.length >= 4 && p[0] === 0x89 && p[1] === 0x50 && p[2] === 0x4e && p[3] === 0x47;
        });

        if (pngEntries.length === 0) {
          // ICO lama (payload BMP): serahkan ke decoder umum.
          const single = await convertOne(v, "png", 100, "png", signal);
          return [single];
        }

        const outs: OutFile[] = [];
        const oneShot = pngEntries.length === 1;
        for (const entry of pngEntries) {
          const payload = v.bytes.slice(entry.offset, entry.offset + entry.length);
          const blobPng = new Blob([payload], { type: "image/png" });
          const bitmap = await createImageBitmap(blobPng, { imageOrientation: "from-image" });
          try {
            const blob = await encodeRaster({ bitmap, format: "png", quality: 100, signal });
            outs.push({
              name: oneShot
                ? safeOutName(v.file.name, "png")
                : safeOutName(`${v.file.name}-${entry.size}`, "png"),
              blob,
            });
          } finally {
            closeBitmap(bitmap);
          }
        }
        return outs;
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
  return nested.flat();
}

/* ------------------------------------------------------------------ *
 * 6. PNG ke ICO (satu ICO berisi semua ukuran terpilih)
 * ------------------------------------------------------------------ */
function parseIcoSizesOpt(raw: string | undefined): number[] {
  const src = raw ?? "16,32,48,64,128,256";
  const out: number[] = [];
  for (const part of src.split(",")) {
    const n = Number.parseInt(part.trim(), 10);
    if (Number.isFinite(n) && n >= 1 && n <= 256 && !out.includes(n)) out.push(n);
  }
  return out.sort((a, b) => a - b);
}

export async function pngToIco(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const sizes = parseIcoSizesOpt(opts.sizes);
  if (sizes.length === 0) {
    throw new Error("Pilih minimal satu ukuran ikon ya (1 sampai 256 px).");
  }

  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, ["png"], "gambar PNG");
        const bitmap = await decodeToBitmap({
          bytes: v.bytes,
          kind: v.kind,
          source: v.file,
          name: v.file.name,
        });
        try {
          const entries: { size: number; png: Uint8Array }[] = [];
          for (const size of sizes) {
            const blob = await encodeRaster({
              bitmap,
              width: size,
              height: size,
              format: "png",
              quality: 100,
              signal,
            });
            entries.push({ size, png: new Uint8Array(await blob.arrayBuffer()) });
          }
          const icoBytes = buildIco(entries);
          return {
            name: safeOutName(v.file.name, "ico"),
            blob: new Blob([icoBytes], { type: "image/x-icon" }),
          };
        } finally {
          closeBitmap(bitmap);
        }
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 7. Gambar ke Base64 (hasil .txt)
 * ------------------------------------------------------------------ */
function parseLineWidth(raw: string | undefined): number {
  const n = Number.parseInt(raw ?? "76", 10);
  if (!Number.isFinite(n) || n < 0) return 76;
  return Math.min(4096, n);
}

export async function imageToBase64(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const asDataUri = opts.dataUri !== "0";
  const width = parseLineWidth(opts.lineWidth);

  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, null, "gambar");
        const b64 = wrapBase64(encodeBase64(v.bytes), width);
        const mime = kindMime(v.kind) ?? "application/octet-stream";
        const text = asDataUri ? `data:${mime};base64,${b64}` : b64;
        return {
          name: safeOutName(v.file.name, "txt"),
          blob: new Blob([text], { type: "text/plain;charset=utf-8" }),
        };
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 8. Base64 ke Gambar (input .txt, tipe ditebak dari magic bytes)
 * ------------------------------------------------------------------ */
export async function base64ToImage(
  files: File[],
  _opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  return await runAll(
    files,
    async (file) => {
      if (file.size === 0) throw new Error(EMPTY_MSG);
      try {
        const text = await file.text();
        let bytes: Uint8Array<ArrayBuffer>;
        try {
          bytes = decodeBase64(text);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          throw new Error(`Yah, gagal. "${file.name}" ${msg}`);
        }
        const kind = detectImageKind(bytes);
        if (!kind) {
          throw new Error(
            `Yah, gagal. "${file.name}" isinya bukan gambar base64 yang valid. Coba tempel ulang ya.`,
          );
        }
        return {
          name: safeOutName(file.name, kind),
          blob: new Blob([bytes], { type: kindMime(kind) ?? "application/octet-stream" }),
        };
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 9. Hapus metadata EXIF (re-encode, EXIF otomatis hilang)
 * ------------------------------------------------------------------ */
export async function stripExif(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const allowed: readonly ImageKind[] = ["jpg", "png", "webp"];
  const raw = opts.format;
  const forceTarget: RasterFormat | null =
    raw === undefined || raw === "sama" ? null : parseTarget(raw, ["jpg", "png", "webp"], "jpg");

  return await runAll(
    files,
    async (file) => {
      try {
        const v = await readImage(file, allowed, "foto JPG/PNG/WebP");
        // "sama" = ikut format asli file-nya; selain itu pakai pilihan user.
        const target: RasterFormat = forceTarget ?? (v.kind === "png" ? "png" : v.kind === "webp" ? "webp" : "jpg");
        return await convertOne(v, target, target === "png" ? 100 : 95, target, signal);
      } catch (err) {
        throw withName(file.name, err);
      }
    },
    onProgress,
    signal,
  );
}

/* ------------------------------------------------------------------ *
 * 10. OCR gambar ke teks (tesseract.js, hasil .txt per file)
 * ------------------------------------------------------------------ */
const OCR_KINDS: readonly ImageKind[] = ["png", "jpg", "webp", "bmp", "gif", "tiff"];

export async function ocrImage(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile[]> {
  const langs = (opts.langs ?? "").trim() || "ind+eng";

  let worker: Awaited<ReturnType<typeof import("tesseract.js")["createWorker"]>> | null = null;
  try {
    const mod = await import("tesseract.js");
    // Interop: webpack balikin CJS sebagai namespace dengan `default` = module.exports.
    const T = mod.default ?? mod;
    try {
      worker = await T.createWorker(langs);
    } catch {
      throw new Error(
        "OCR-nya gagal dimuat. Koneksi internet lagi down atau browser kamu belum didukung. Coba lagi ya.",
      );
    }

    return await runAll(
      files,
      async (file) => {
        try {
          const v = await readImage(file, OCR_KINDS, "gambar berisi tulisan");
          const w = worker;
          if (!w) throw new Error("OCR-nya gagal dimuat. Coba lagi ya.");
          if (signal?.aborted) throw new AbortedError();
          const res = await w.recognize(v.file);
          if (signal?.aborted) throw new AbortedError();
          const text = (res.data.text ?? "").trim();
          const body = text || "Gak ada tulisan yang kebaca di gambar ini.";
          return {
            name: safeOutName(v.file.name, "txt"),
            blob: new Blob([body], { type: "text/plain;charset=utf-8" }),
          };
        } catch (err) {
          if (err instanceof AbortedError) throw err;
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes("gagal") || msg.includes(file.name)) throw err;
          throw new Error(`Yah, gagal. OCR-nya gagal jalan di "${file.name}". Coba lagi ya.`);
        }
      },
      onProgress,
      signal,
    );
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        /* worker mungkin udah mati */
      }
    }
  }
}