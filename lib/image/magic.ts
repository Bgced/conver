// language: TypeScript, file: lib/image/magic.ts, runtime: pure (server + browser, unit-tested)
// Deteksi jenis gambar dari byte pertama file (magic bytes), tanpa decode apa pun.
// Krusial buat validasi: nama ekstensi bisa bohong, byte nggak bisa.

export type ImageKind =
  | "jpg" | "png" | "webp" | "gif" | "bmp" | "ico"
  | "tiff" | "avif" | "heic" | "svg" | "unknown";

/** Hasil kalau byte-nya bukan gambar (file kosong / teks biasa / format asing). */
export const INVALID: null = null;

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** ISO-BMFF (avif/heic) brands yang kami kenali. */
const BRAND_AVIF = new Set(["avif", "avis"]);
const BRAND_HEIC = new Set(["heic", "heix", "hevc", "hevx", "mif1", "msf1"]);

function ascii(bytes: Uint8Array, start: number, end: number): string {
  let out = "";
  for (let i = start; i < end && i < bytes.length; i++) {
    const c = bytes[i];
    if (c === undefined) break;
    out += String.fromCharCode(c);
  }
  return out;
}

function startsWith(bytes: Uint8Array, sig: readonly number[]): boolean {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

/** Cek container ISO-BMFF: "ftyp" di offset 4, brand utama + brand kompatibel. */
function detectIsoBmff(bytes: Uint8Array): ImageKind | null {
  if (bytes.length < 16) return null;
  if (ascii(bytes, 4, 8) !== "ftyp") return null;

  const major = ascii(bytes, 8, 12);
  if (BRAND_AVIF.has(major)) return "avif";
  if (BRAND_HEIC.has(major) && major !== "mif1" && major !== "msf1") return "heic";

  // major generik (mif1/msf1) atau era-generic: cek brand kompatibel berikutnya.
  // Offset 12..16 = minor version, daftar brand kompatibel mulai di 16.
  const brands: string[] = [major];
  for (let i = 16; i + 4 <= bytes.length && i < 64 + 16; i += 4) {
    brands.push(ascii(bytes, i, i + 4));
  }
  if (brands.some((b) => BRAND_AVIF.has(b))) return "avif";
  if (brands.some((b) => BRAND_HEIC.has(b))) return "heic";
  return null;
}

/** "ftyp" generik yang bukan avif/heic tetap gambar (mis. mp4 video: bukan gambar). */
function looksLikeSvg(bytes: Uint8Array): boolean {
  const head = bytes.subarray(0, Math.min(512, bytes.length));
  let text = "";
  try {
    text = new TextDecoder("utf-8", { fatal: false }).decode(head);
  } catch {
    return false;
  }
  return text.includes("<svg");
}

/** Deteksi jenis gambar dari byte. Balikin null kalau bukan gambar
 *  (file kosong, teks biasa, atau format yang gak kami kenali). */
export function detectImageKind(bytes: Uint8Array): ImageKind | null {
  if (bytes.length === 0) return INVALID;

  // JPEG: SOI marker FFD8FF
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";

  // PNG signature 8 byte
  if (startsWith(bytes, PNG_SIG)) return "png";

  // GIF: GIF87a / GIF89a
  const gifHead = ascii(bytes, 0, 6);
  if (gifHead === "GIF87a" || gifHead === "GIF89a") return "gif";

  // BMP: "BM"
  if (ascii(bytes, 0, 2) === "BM") return "bmp";

  // ICO/CUR: reserved 0, type 1 (ICO) atau 2 (CUR), count >= 1.
  // Catatan: bytes[4..5] itu jumlah entry, BUKAN reserved extra.
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x00 && bytes[1] === 0x00 &&
    (bytes[2] === 0x01 || bytes[2] === 0x02) && bytes[3] === 0x00 &&
    (bytes[4] !== 0x00 || bytes[5] !== 0x00)
  ) return "ico";

  // TIFF: "II*\0" (little endian) atau "MM\0*" (big endian)
  if (startsWith(bytes, [0x49, 0x49, 0x2a, 0x00])) return "tiff";
  if (startsWith(bytes, [0x4d, 0x4d, 0x00, 0x2a])) return "tiff";

  // WebP: "RIFF" .... "WEBP"
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return "webp";

  // AVIF / HEIC: container ISO-BMFF
  const iso = detectIsoBmff(bytes);
  if (iso) return iso;

  // SVG: teks UTF-8 512 byte pertama mengandung "<svg"
  if (looksLikeSvg(bytes)) return "svg";

  return INVALID;
}

/** Label ramah per jenis (dipakai pesan error konverter). */
export function kindLabel(kind: ImageKind): string {
  switch (kind) {
    case "jpg": return "JPG";
    case "png": return "PNG";
    case "webp": return "WebP";
    case "gif": return "GIF";
    case "bmp": return "BMP";
    case "ico": return "ICO";
    case "tiff": return "TIFF";
    case "avif": return "AVIF";
    case "heic": return "HEIC";
    case "svg": return "SVG";
    default: return "format nggak dikenal";
  }
}

/** MIME per jenis (buat data URI & tebak ekstensi hasil decode). */
export function kindMime(kind: ImageKind): string | null {
  switch (kind) {
    case "jpg": return "image/jpeg";
    case "png": return "image/png";
    case "webp": return "image/webp";
    case "gif": return "image/gif";
    case "bmp": return "image/bmp";
    case "ico": return "image/x-icon";
    case "tiff": return "image/tiff";
    case "avif": return "image/avif";
    case "heic": return "image/heic";
    case "svg": return "image/svg+xml";
    default: return null;
  }
}