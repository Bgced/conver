// language: TypeScript, file: lib/registry/index.ts, runtime: server (generateStaticParams,
// generateMetadata, sitemap, homepage) + helper konversi client.
// Registry TUNGGAL: entry = meta dari modul legacy (di-import lazy, perilaku nggak berubah)
// atau entry Fase 1 di ./image. Teks SEO satu sumber di ./seo-texts.

import type { CatId, ToolEntry } from "./types";
import { SEO } from "./seo-texts";
import { IMAGE_ENTRIES } from "./image";
import { EXTRA_ENTRIES } from "./extra";
import { MORE_ENTRIES } from "./more";

/** Kategori BARU per tool legacy (mapping id -> CatId baru). Tool lama dipindah
 *  ke registry tanpa ubah perilakunya; kategori cuma identitas tampilan/SEO. */
export const CAT_MAP: Record<string, CatId> = {
  // Atur PDF
  "gabung-pdf": "atur", "pecah-pdf": "atur", "hapus-halaman": "atur",
  "ambil-halaman": "atur", "urutkan-halaman": "atur", "putar-pdf": "atur",
  "crop-pdf": "atur", "nomor-halaman": "atur", "watermark-pdf": "atur",
  "metadata-pdf": "atur", "flatten-pdf": "atur", "kompres-pdf": "atur",
  "buka-kunci-pdf": "atur",
  // PDF ke format lain
  "pdf-ke-jpg": "dari", "pdf-ke-png": "dari", "pdf-ke-webp": "dari",
  // Dokumen dan teks
  "pdf-ke-teks": "dokumen", "pdf-ke-html": "dokumen", "pdf-ke-word": "dokumen",
  // Format lain ke PDF
  "jpg-ke-pdf": "ke", "png-ke-pdf": "ke", "webp-ke-pdf": "ke",
  "gambar-ke-pdf": "ke",
  // Dokumen dan teks
  "html-ke-pdf": "dokumen", "markdown-ke-pdf": "dokumen", "teks-ke-pdf": "dokumen",
  "word-ke-pdf": "dokumen",
  // Excel dan data
  "csv-ke-pdf": "excel", "json-ke-pdf": "excel", "excel-ke-pdf": "excel",
  "pdf-ke-excel": "excel", "csv-ke-json": "excel", "json-ke-csv": "excel",
  "csv-ke-xlsx": "excel", "xlsx-ke-csv": "excel",
  // Gambar (lama)
  "kompres-gambar": "gambar", "ubah-ukuran-gambar": "gambar",
  "jpg-ke-png": "gambar", "png-ke-jpg": "gambar", "svg-ke-raster": "gambar",
};

/** Slug buat generateStaticParams/sitemap: 40 tool legacy (dari modulnya, lazy)
 *  + semua entry Fase 1 + 7 tool tambahan (extra) + 10 tool baru (more). */
export async function allSlugs(): Promise<string[]> {
  const legacy = await legacyTools();
  return [
    ...legacy.map((t) => t.id),
    ...IMAGE_ENTRIES.map((e) => e.id),
    ...EXTRA_ENTRIES.map((e) => e.id),
    ...MORE_ENTRIES.map((e) => e.id),
  ];
}

export function seoOf(id: string) {
  const s = SEO[id];
  if (!s) throw new Error(`Teks SEO belum ada buat tool "${id}" (lib/registry/seo-texts.ts).`);
  return s;
}

async function legacyTools() {
  // Lazy: pdfjs/xlsx/docx/mammoth masuk chunk terpisah, bukan bundle halaman.
  const mod = await import("@/lib/tools");
  return mod.TOOLS;
}

/** Entry lengkap (meta + run + seo + kategori). Dipakai sisi server. */
export async function loadEntry(id: string): Promise<ToolEntry> {
  const image = IMAGE_ENTRIES.find((e) => e.id === id);
  if (image) return { ...image, seo: seoOf(id), cat: CAT_MAP[image.id] ?? image.cat };

  const extra = EXTRA_ENTRIES.find((e) => e.id === id);
  if (extra) return { ...extra, seo: seoOf(id), source: "extra" } as ToolEntry & { source: string };

  const more = MORE_ENTRIES.find((e) => e.id === id);
  if (more) return { ...more, seo: seoOf(id), source: "extra" } as ToolEntry & { source: string };

  const legacy = await legacyTools();
  const t = legacy.find((x) => x.id === id);
  if (!t) throw new Error(`Tool "${id}" nggak ada di registry.`);
  const cat = CAT_MAP[id];
  if (!cat) throw new Error(`Tool "${id}" belum punya kategori di CAT_MAP.`);
  return {
    id: t.id,
    name: t.name,
    desc: t.desc,
    cat,
    icon: t.icon,
    accept: t.accept,
    exts: t.exts,
    fileLabel: t.fileLabel,
    multiple: t.multiple,
    min: t.min,
    opts: t.opts,
    cta: t.cta,
    seo: seoOf(id),
    run: (files, opts, onProgress) => t.run(files, opts, onProgress),
    source: "legacy",
  } as ToolEntry & { source: string };
}

/** Subset yang boleh dikirim server -> client props (tanpa fungsi & komponen). */
export interface ToolProps {
  id: string;
  name: string;
  /** H1 SEO dari registry (versi kuat dari name) — yang dirender sebagai <h1> halaman. */
  h1: string;
  desc: string;
  cat: CatId;
  accept: string;
  exts: string[];
  fileLabel: string;
  multiple?: boolean;
  /** true = tampilin tombol "Ambil foto" (input capture="environment"). */
  camera?: boolean;
  min?: number;
  maxFiles?: number;
  maxSizeMB?: number;
  inputMode?: "files" | "text";
  textHint?: string;
  opts?: import("./types").OptField[];
  cta: string;
  cancellable?: boolean;
  soon?: boolean;
  source: "legacy" | "image" | "extra";
}

export async function loadToolProps(id: string): Promise<ToolProps> {
  const e = await loadEntry(id);
  const { run: _run, icon: _icon, seo: _seo, ...rest } = e as ToolEntry & { source?: string };
  void _run; void _icon;
  return {
    ...rest,
    h1: _seo?.h1 ?? e.name,
    source: IMAGE_ENTRIES.some((x) => x.id === id)
      ? "image"
      : EXTRA_ENTRIES.some((x) => x.id === id) || MORE_ENTRIES.some((x) => x.id === id)
        ? "extra"
        : "legacy",
  };
}