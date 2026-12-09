// language: TypeScript, file: lib/image/index.ts, runtime: browser (public API modul gambar Fase 1)
// SATU pintu masuk buat registry tool: SEMUA import berat ada di dalam, file ini
// relatif ringan, dan wajib dipanggil lewat `await import("@/lib/image")` dari komponen.

export type { ImageKind } from "./magic";
export { detectImageKind, kindLabel, kindMime } from "./magic";

export {
  imagesToRaster,
  heicConvert,
  otherToRaster,
  toWebp,
  toAvif,
  icoToPng,
  pngToIco,
  imageToBase64,
  base64ToImage,
  stripExif,
  ocrImage,
} from "./converters";

// Ekspor util murni yang berguna buat unit test & tool terkait.
export { encodeBase64, decodeBase64, guessMime, wrapBase64, parseDataUri, normalizeBase64 } from "./base64";
export { buildIco, parseIcoSizes, parseIcoEntries } from "./ico";
export { mapQueue, AbortedError } from "./pipeline";