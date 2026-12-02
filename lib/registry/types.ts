// language: TypeScript, file: lib/registry/types.ts, runtime: server + browser (registry = metadata)
// Kontrak SATU registry tool buat seluruh iLikePDF. Entry = data murni; fungsi konversi
// di-import LAZY di dalam run() (dynamic import) biar tiap halaman tool cuma narik chunk-nya sendiri.

import type { LucideIcon } from "lucide-react";
import type { OutFile, ProgressFn } from "@/lib/convert";

export type CatId = "atur" | "dari" | "ke" | "excel" | "gambar" | "dokumen";

export interface FaqItem {
  q: string;
  a: string;
}

/** Teks SEO per tool (diisi di lib/registry/seo-texts.ts). */
export interface SeoText {
  /** <title>, maksimal ~60 karakter, tanpa merek di akhir (template nambah "| iLikePDF"). */
  title: string;
  /** meta description ~150-160 karakter. */
  description: string;
  /** H1 halaman tool. */
  h1: string;
  /** 2-3 paragraf konten SEO di bawah tool. */
  body: string[];
  /** 3-5 FAQ (dipakai FAQPage JSON-LD + akordeon). */
  faq: FaqItem[];
}

export interface OptField {
  key: string;
  label: string;
  type: "text" | "password" | "number" | "range" | "select";
  def: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  hint?: string;
}

export interface ToolEntry {
  /** slug URL: bahasa Indonesia kebab-case, unik. */
  id: string;
  name: string;
  desc: string;
  cat: CatId;
  icon: LucideIcon;
  /** attr accept di input file. */
  accept: string;
  /** validasi ekstensi ketat (lowercase, tanpa titik). */
  exts: string[];
  /** label buat pesan error validasi ("PDF", "gambar HEIC", dst). */
  fileLabel: string;
  multiple?: boolean;
  /** true = tampilin tombol "Ambil foto" (input capture="environment", kamera HP). */
  camera?: boolean;
  /** minimal file sebelum tombol aktif. */
  min?: number;
  /** maksimal file (default tanpa batas, UI nampilin hint kalo ada). */
  maxFiles?: number;
  /** batas ukuran per file dalam MB (UI nampilin, validasi sebelum run). */
  maxSizeMB?: number;
  /** "text" = tool nerima input textarea (di-file-in jadi File sementara). */
  inputMode?: "files" | "text";
  textHint?: string;
  opts?: OptField[];
  cta: string;
  /** true = run nerima AbortSignal, tombol Batal ditampilin. */
  cancellable?: boolean;
  /** label "segera hadir" — run gak dipanggil, tombol nonaktif. */
  soon?: boolean;
  seo: SeoText;
  /** Konversi. Boleh balikin satu atau banyak file; UI normalkan jadi array.
   *  Kode run() HARUS dynamic-import modul beratnya (jangan import statis di atas file). */
  run: (
    files: File[],
    opts: Record<string, string>,
    onProgress?: ProgressFn,
    signal?: AbortSignal
  ) => Promise<OutFile | OutFile[]>;
}