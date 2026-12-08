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
  { id: "atur", label: "Atur PDF", icon: SlidersHorizontal, accent: "#e0a526", gradVar: "--grad-atur", headline: "Gabung, pecah, putar, sampai watermark." },
  { id: "dari", label: "PDF ke format lain", icon: Download, accent: "#14b8a6", gradVar: "--grad-dari", headline: "PDF jadi gambar, teks, HTML." },
  { id: "ke", label: "Format lain ke PDF", icon: Upload, accent: "#3b82f6", gradVar: "--grad-ke", headline: "Foto, HTML, Markdown jadi PDF." },
  { id: "excel", label: "Excel dan data", icon: Table, accent: "#a3d61e", gradVar: "--grad-excel", headline: "CSV, JSON, Excel saling pindah." },
  { id: "gambar", label: "Gambar", icon: Image, accent: "#22b8d6", gradVar: "--grad-gambar", headline: "HEIC, AVIF, OCR, kompres, base64." },
  { id: "dokumen", label: "Dokumen dan teks", icon: FileText, accent: "#e8dcc2", gradVar: "--grad-dokumen", headline: "Word, teks, Markdown, HTML." },
];

export const catOf = (id: CatId): CatDef =>
  CATS.find((c) => c.id === id) ?? CATS[0];