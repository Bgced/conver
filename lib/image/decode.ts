// language: TypeScript, file: lib/image/decode.ts, runtime: browser (SEMUA library berat dynamic import)
// Decode file gambar apa pun jadi ImageBitmap. Urutan percobaan:
//   1. native createImageBitmap dengan orientasi EXIF otomatis ("from-image")
//   2. createImageBitmap polos + orientasi EXIF manual (putar di canvas)
//   3. jalur khusus: HEIC (heic-decode), TIFF (utif2), AVIF (@jsquash/avif), SVG (Image), ICO (entry PNG)

import type { ImageKind } from "./magic";
import { firstIcoPng } from "./ico";

export interface DecodeInput {
  bytes: Uint8Array<ArrayBuffer>;
  kind: ImageKind;
  /** File asli buat jalur native (createImageBitmap nerima Blob/File). */
  source: Blob;
  /** Nama file asli, buat pesan error yang informatif. */
  name: string;
}

/** Tipe lokal buat heic-decode (package-nya gak nyediain .d.ts). */
interface HeicResult {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
type HeicDecodeFn = (opts: { buffer: ArrayBuffer }) => Promise<HeicResult>;

/** Ambil default export kalau ada (interop CJS/ESM di webpack), kalau gak ada pakai namespace-nya. */
function pickDefault<T>(mod: unknown): T {
  const m = mod as { default?: T };
  return (m.default ?? mod) as T;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  // copy biar aman dari SharedArrayBuffer / offset aneh di input
  return bytes.slice().buffer;
}

/** Salin pixel ke Uint8ClampedArray berbasis ArrayBuffer (syarat overload ImageData). */
function copyClamped(src: ArrayLike<number>): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(src.length);
  out.set(src);
  return out;
}

/** Rapikan pesan error supaya tetap informatif meski library melempar error Inggris. */
function friendly(name: string, detail: string): Error {
  return new Error(`Yah, gagal. "${name}" gagal dibuka gambarnya. ${detail}`);
}

async function decodeHeic(bytes: Uint8Array, name: string): Promise<ImageBitmap> {
  let mod: unknown;
  try {
    mod = await import("heic-decode");
  } catch {
    throw friendly(name, "Library HEIC gagal dimuat, coba refresh halaman ya.");
  }
  const decodeHeicFn = pickDefault<HeicDecodeFn>(mod);
  try {
    const res = await decodeHeicFn({ buffer: toArrayBuffer(bytes) });
    const imageData = new ImageData(copyClamped(res.data), res.width, res.height);
    return await createImageBitmap(imageData);
  } catch {
    throw friendly(name, "Isi HEIC-nya rusak atau bukan foto HEIC beneran.");
  }
}

async function decodeTiff(bytes: Uint8Array, name: string): Promise<ImageBitmap> {
  let UTIF: typeof import("utif2");
  try {
    const mod = await import("utif2");
    UTIF = pickDefault<typeof import("utif2")>(mod);
  } catch {
    throw friendly(name, "Library TIFF gagal dimuat, coba refresh halaman ya.");
  }
  try {
    const buffer = toArrayBuffer(bytes);
    const ifds = UTIF.decode(buffer);
    const first = ifds[0];
    if (!first) throw new Error("no-ifd");
    UTIF.decodeImage(buffer, first);
    const rgba = UTIF.toRGBA8(first);
    const w = first.width;
    const h = first.height;
    if (!w || !h) throw new Error("no-size");
    const clamped = copyClamped(rgba);
    const imageData = new ImageData(clamped, w, h);
    return await createImageBitmap(imageData);
  } catch {
    throw friendly(name, "Format TIFF-nya rusak atau kompresinya belum didukung.");
  }
}

async function decodeAvif(bytes: Uint8Array, name: string): Promise<ImageBitmap> {
  try {
    const { decode } = await import("@jsquash/avif");
    const imageData = await decode(toArrayBuffer(bytes));
    if (!imageData) throw new Error("null");
    return await createImageBitmap(imageData);
  } catch {
    throw friendly(name, "AVIF-nya gagal dibaca. Coba file lain ya.");
  }
}

async function decodeIco(bytes: Uint8Array<ArrayBuffer>, source: Blob, name: string): Promise<ImageBitmap> {
  const png = firstIcoPng(bytes);
  if (png) {
    try {
      return await createImageBitmap(new Blob([png], { type: "image/png" }));
    } catch {
      // jatuh ke percobaan native di bawah
    }
  }
  try {
    return await createImageBitmap(source, { imageOrientation: "from-image" });
  } catch {
    throw friendly(name, "Isi ICO-nya bukan PNG, browser belum bisa buka ikon ini.");
  }
}

async function decodeSvg(source: Blob, name: string): Promise<ImageBitmap> {
  const url = URL.createObjectURL(source);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("svg-load"));
      img.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error("svg-empty");
    }
    return await createImageBitmap(img);
  } catch {
    throw friendly(name, "SVG-nya rusak atau nggak punya ukuran (width/height) yang jelas.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Baca EXIF orientation (1-8) dari byte. Gak ada EXIF -> null. */
async function readExifOrientation(bytes: Uint8Array): Promise<number | null> {
  try {
    const exifr = await import("exifr");
    const orient = await exifr.orientation(bytes);
    return typeof orient === "number" && orient >= 1 && orient <= 8 ? orient : null;
  } catch {
    return null;
  }
}

/** Putar/flop bitmap sesuai EXIF orientation 1-8 lewat canvas. */
async function applyOrientation(bitmap: ImageBitmap, orientation: number): Promise<ImageBitmap> {
  const w = bitmap.width;
  const h = bitmap.height;
  const swapped = orientation >= 5;
  const canvas = document.createElement("canvas");
  canvas.width = swapped ? h : w;
  canvas.height = swapped ? w : h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas-ctx");
  ctx.imageSmoothingQuality = "high";

  switch (orientation) {
    case 2: ctx.transform(-1, 0, 0, 1, w, 0); break;
    case 3: ctx.transform(-1, 0, 0, -1, w, h); break;
    case 4: ctx.transform(1, 0, 0, -1, 0, h); break;
    case 5: ctx.transform(0, 1, 1, 0, 0, 0); break;
    case 6: ctx.transform(0, 1, -1, 0, h, 0); break;
    case 7: ctx.transform(0, -1, -1, 0, h, w); break;
    case 8: ctx.transform(0, -1, 1, 0, 0, w); break;
    default: break;
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  const out = await createImageBitmap(canvas);
  closeBitmap(bitmap);
  return out;
}

/** Tutup bitmap biar memori GPU/CPU-nya balik. Aman dipanggil berkali-kali. */
export function closeBitmap(bitmap: ImageBitmap | null | undefined): void {
  if (!bitmap) return;
  try {
    bitmap.close();
  } catch {
    /* browser tertentu nggak punya close(), abaikan */
  }
}

/** Decode file gambar apa pun jadi ImageBitmap. Selalu tutup bitmap lama saat fallback dipakai. */
export async function decodeToBitmap(input: DecodeInput): Promise<ImageBitmap> {
  const { bytes, kind, source, name } = input;

  // Format yang emang gak didukung native: langsung jalur khusus.
  if (kind === "tiff") return decodeTiff(bytes, name);
  if (kind === "ico") return decodeIco(bytes, source, name);
  if (kind === "heic") {
    // Safari modern bisa buka HEIC native; coba dulu, gagal baru pakai heic-decode.
    try {
      return await createImageBitmap(source, { imageOrientation: "from-image" });
    } catch {
      return decodeHeic(bytes, name);
    }
  }

  // 1) native dengan orientasi EXIF otomatis
  try {
    return await createImageBitmap(source, { imageOrientation: "from-image" });
  } catch {
    /* lanjut ke fallback */
  }

  // 2) native polos + orientasi EXIF manual
  let plain: ImageBitmap | null = null;
  try {
    plain = await createImageBitmap(source);
  } catch {
    plain = null;
  }
  if (plain) {
    const orientation = await readExifOrientation(bytes);
    if (orientation && orientation !== 1) {
      try {
        return await applyOrientation(plain, orientation);
      } catch {
        closeBitmap(plain);
        throw friendly(name, "Rotasi EXIF-nya gagal diterapkan.");
      }
    }
    return plain;
  }

  // 3) jalur khusus per format
  if (kind === "avif") return decodeAvif(bytes, name);
  if (kind === "svg") return decodeSvg(source, name);
  throw friendly(name, "Formatnya bukan gambar yang bisa dibuka browser.");
}