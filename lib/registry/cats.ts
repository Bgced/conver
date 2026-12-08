// language: TypeScript, file: lib/registry/cats.ts, runtime: server + browser
// 6 kategori iLikePDF + identitas warna masing-masing (single source: token di app/globals.css).
// Aturan UI: TANPA emoji (semua ikon = lucide) dan TANPA gradient campur —
// tiap kategori satu warna solid dari accent-nya sendiri.

import type { LucideIcon } from "lucide-react";
import {
  SlidersHorizontal,
  Download,
  Upload,
  Table,
  Image,
  FileText,
} from "lucide-react";

import type { CatId } from "./types";

export interface CatDef {
  id: CatId;
  label: string;
  /** ikon lucide (pengganti emoji). */
  icon: LucideIcon;
  /** warna solid kategori (border, ikon, chip) — dari @theme token. */
  accent: string;
  /** nama CSS var background solid identitas ("--grad-atur" dll; isinya 1 warna). */
  gradVar: string;
  /** tagline kategori buat homepage. */
  headline: string;
}

export const CATS: CatDef[] = [
  { id: "atur", label: "Atur PDF", icon: SlidersHorizontal, accent: "#c9a227", gradVar: "--grad-atur", headline: "Gabung, pecah, putar, sampai watermark." },
  { id: "dari", label: "PDF ke format lain", icon: Download, accent: "#2e9e8f", gradVar: "--grad-dari", headline: "PDF jadi gambar, teks, HTML." },
  { id: "ke", label: "Format lain ke PDF", icon: Upload, accent: "#5b8fd6", gradVar: "--grad-ke", headline: "Foto, HTML, Markdown jadi PDF." },
  { id: "excel", label: "Excel dan data", icon: Table, accent: "#8fb63d", gradVar: "--grad-excel", headline: "CSV, JSON, Excel saling pindah." },
  { id: "gambar", label: "Gambar", icon: Image, accent: "#3fb0c0", gradVar: "--grad-gambar", headline: "HEIC, AVIF, OCR, kompres, base64." },
  { id: "dokumen", label: "Dokumen dan teks", icon: FileText, accent: "#d6cdb8", gradVar: "--grad-dokumen", headline: "Word, teks, Markdown, HTML." },
];

export const catOf = (id: CatId): CatDef =>
  CATS.find((c) => c.id === id) ?? CATS[0];