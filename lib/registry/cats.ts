// language: TypeScript, file: lib/registry/cats.ts, runtime: server + browser
// 6 kategori Conver + identitas warna masing-masing (single source: token di app/globals.css).

import type { CatId } from "./types";

export interface CatDef {
  id: CatId;
  label: string;
  emoji: string;
  /** warna solid kategori (border, ikon, chip) — dari @theme token. */
  accent: string;
  /** nama CSS var gradient identitas ("--grad-atur" dll). */
  gradVar: string;
  /** tagline kategori buat homepage. */
  headline: string;
}

export const CATS: CatDef[] = [
  { id: "atur", label: "Atur PDF", emoji: "📎", accent: "#ff4d3d", gradVar: "--grad-atur", headline: "Gabung, pecah, putar, sampai watermark." },
  { id: "dari", label: "PDF ke format lain", emoji: "📤", accent: "#a855f7", gradVar: "--grad-dari", headline: "PDF jadi gambar, teks, HTML." },
  { id: "ke", label: "Format lain ke PDF", emoji: "📥", accent: "#3d7bff", gradVar: "--grad-ke", headline: "Foto, HTML, Markdown jadi PDF." },
  { id: "excel", label: "Excel dan data", emoji: "📊", accent: "#a3e635", gradVar: "--grad-excel", headline: "CSV, JSON, Excel saling pindah." },
  { id: "gambar", label: "Gambar", emoji: "🖼️", accent: "#ff2d95", gradVar: "--grad-gambar", headline: "HEIC, AVIF, OCR, kompres, base64." },
  { id: "dokumen", label: "Dokumen dan teks", emoji: "📝", accent: "#ffb020", gradVar: "--grad-dokumen", headline: "Word, teks, Markdown, HTML." },
];

export const catOf = (id: CatId): CatDef =>
  CATS.find((c) => c.id === id) ?? CATS[0];