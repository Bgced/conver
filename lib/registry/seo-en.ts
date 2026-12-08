// language: TypeScript, file: lib/registry/seo-en.ts, runtime: server + client.
// Gabungan teks SEO Inggris (68 tool). Dipakai untuk metadata/JSON-LD versi default
// Inggris dan buat konten halaman tool kalau bahasa aktif = en. Kalau sebuah id
// belum punya versi Inggris, pemanggil wajib fallback ke teks Indonesia.
import type { SeoText } from "./types";
import { PART1 } from "./seo-en/part1";
import { PART2 } from "./seo-en/part2";
import { PART3 } from "./seo-en/part3";
import { PART4 } from "./seo-en/part4";
import { PART5 } from "./seo-en/part5";

export const SEO_EN: Record<string, SeoText> = {
  ...PART1,
  ...PART2,
  ...PART3,
  ...PART4,
  ...PART5,
};

/** Teks SEO versi Inggris buat satu tool, fallback ke versi Indonesia. */
export function seoEnOf(id: string, fallback: SeoText): SeoText {
  return SEO_EN[id] ?? fallback;
}
