// language: TypeScript (React), file: lib/tools.tsx, runtime: browser client bundle
// Registry 40 alat Konvecsi: kategori + aksen warna per kategori + spec file + opsi + run().
// Semua run() manggil lib/convert.ts yang jalan 100% di browser (file nggak pernah diunggah).
// Ikon: lucide-react@0.5xx, semua nama di bawah sudah dicek ada di lucide-react.d.ts
// (Trash2/Unlock/Loader2/AlertCircle/FileJson GAK ada di versi ini -> ganti: Trash, LockOpen, LoaderCircle, Info, Braces).

import {
  Scissors, Trash, Copy, ListOrdered, RotateCw, Crop, Hash, Stamp, Info, Layers,
  LockOpen, Minimize2, Maximize2, Image, Images, FileText, Code, FileType, Table,
  FileSpreadsheet, Braces, BookOpen, Globe, FileCode, FileImage, type LucideIcon,
} from "lucide-react";
import type {
  OutFile, ImageFormat, ProgressFn,
} from "./convert";
import {
  mergePdfs, splitPdf, removePages, extractPages, reorderPdf, rotatePdf, cropPdf,
  addPageNumbers, watermarkPdf, setPdfMetadata, flattenPdf, optimizePdf, unlockPdf,
  pdfToImages, pdfToText, pdfToHtml, pdfToDocx, pdfToXlsx, imagesToPdf, txtToPdf,
  mdToPdf, htmlFileToPdf, csvToPdf, jsonToPdf, xlsxToPdf, wordToPdf, csvToJson,
  jsonToCsv, csvToXlsx, xlsxToCsv, convertImage, compressImage, resizeImage,
  svgToRaster,
} from "./convert";

export type CatId = "atur" | "dari" | "ke" | "lain" | "gambar";

export interface Cat {
  id: CatId;
  label: string;
  accent: string;
}

export const CATS: Cat[] = [
  { id: "atur", label: "Atur PDF", accent: "#e11d48" },
  { id: "dari", label: "PDF ke format lain", accent: "#ea580c" },
  { id: "ke", label: "Format lain ke PDF", accent: "#7c3aed" },
  { id: "lain", label: "Konversi lain", accent: "#059669" },
  { id: "gambar", label: "Gambar", accent: "#db2777" },
];

export const catOf = (id: CatId): Cat => CATS.find((c) => c.id === id)!;

export interface OptField {
  key: string;
  label: string;
  type: "text" | "number" | "range" | "select";
  def: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  hint?: string;
}

export interface Tool {
  id: string;
  name: string;
  desc: string;
  cat: CatId;
  icon: LucideIcon;
  accept: string;        // attr accept di input file
  exts: string[];        // validasi ketat ekstensi
  fileLabel: string;     // teks error validasi ("PDF", "gambar JPG/PNG", dst)
  multiple?: boolean;
  min?: number;          // minimal file sebelum boleh jalan
  opts?: OptField[];
  cta: string;
  /** Boleh balikin satu file atau banyak, UI normalkan jadi array. */
  run: (files: File[], opts: Record<string, string>, onProgress?: ProgressFn) => Promise<OutFile | OutFile[]>;
}

const num = (o: Record<string, string>, k: string): number => {
  const v = Number(o[k]);
  return Number.isFinite(v) ? v : 0;
};
const str = (o: Record<string, string>, k: string): string => o[k] ?? "";

const RANGES_OPT = (def: string, label: string): OptField => ({
  key: "ranges", label, type: "text", def,
  hint: "Contoh: 1-3,5,7-9 (gabung angka per hasil pakai koma)",
});

const PDF = { accept: ".pdf", exts: ["pdf"], fileLabel: "PDF" };
const IMG_MIX = {
  accept: ".jpg,.jpeg,.png,.webp",
  exts: ["jpg", "jpeg", "png", "webp"],
  fileLabel: "gambar JPG/PNG/WebP",
};

export const TOOLS: Tool[] = [
  // ── Atur PDF ──────────────────────────────────────────────
  {
    id: "gabung-pdf", name: "Gabung PDF", cat: "atur", icon: Images, ...PDF,
    desc: "Gabungin beberapa PDF jadi satu file, urut sesuai daftar file.",
    multiple: true, min: 2, cta: "Gabungkan PDF",
    run: (f) => mergePdfs(f),
  },
  {
    id: "pecah-pdf", name: "Pecah PDF", cat: "atur", icon: Scissors, ...PDF,
    desc: "Potong PDF jadi beberapa file sesuai rentang halaman yang kamu tulis.",
    opts: [RANGES_OPT("1-2,3-4", "Rentang halaman per hasil")], cta: "Pecah PDF",
    run: (f, o) => splitPdf(f[0], str(o, "ranges")),
  },
  {
    id: "hapus-halaman", name: "Hapus halaman", cat: "atur", icon: Trash, ...PDF,
    desc: "Buang halaman yang nggak kamu butuhin, sisanya jadi PDF baru.",
    opts: [RANGES_OPT("1", "Halaman yang dihapus")], cta: "Hapus halaman",
    run: (f, o) => removePages(f[0], str(o, "ranges")),
  },
  {
    id: "ambil-halaman", name: "Ambil halaman", cat: "atur", icon: Copy, ...PDF,
    desc: "Ambil halaman pilihan doang keluar jadi PDF kecil.",
    opts: [RANGES_OPT("1-3", "Halaman yang diambil")], cta: "Ambil halaman",
    run: (f, o) => extractPages(f[0], str(o, "ranges")),
  },
  {
    id: "urutkan-halaman", name: "Atur urutan halaman", cat: "atur", icon: ListOrdered, ...PDF,
    desc: "Susun ulang halaman pakai urutan nomor versi kamu.",
    opts: [{
      key: "order", label: "Urutan halaman baru", type: "text", def: "3,1,2",
      hint: "Nomor halaman dipisah koma, tiap nomor cuma boleh sekali",
    }], cta: "Atur urutan",
    run: (f, o) => reorderPdf(f[0], str(o, "order")),
  },
  {
    id: "putar-pdf", name: "Putar PDF", cat: "atur", icon: RotateCw, ...PDF,
    desc: "Putar semua halaman PDF searah jarum jam.",
    opts: [{
      key: "deg", label: "Sudut putaran", type: "select", def: "90",
      options: [
        { value: "90", label: "90°" },
        { value: "180", label: "180°" },
        { value: "270", label: "270°" },
      ],
    }], cta: "Putar PDF",
    run: (f, o) => rotatePdf(f[0], num(o, "deg")),
  },
  {
    id: "crop-pdf", name: "Crop PDF", cat: "atur", icon: Crop, ...PDF,
    desc: "Pangkas tepi PDF dari setiap sisi (persen dari lebar/tinggi).",
    opts: [
      { key: "left", label: "Kiri (%)", type: "number", def: "5", min: 0, max: 45 },
      { key: "top", label: "Atas (%)", type: "number", def: "5", min: 0, max: 45 },
      { key: "right", label: "Kanan (%)", type: "number", def: "5", min: 0, max: 45 },
      { key: "bottom", label: "Bawah (%)", type: "number", def: "5", min: 0, max: 45 },
    ], cta: "Crop PDF",
    run: (f, o) => cropPdf(f[0], { left: num(o, "left"), top: num(o, "top"), right: num(o, "right"), bottom: num(o, "bottom") }),
  },
  {
    id: "nomor-halaman", name: "Nomor halaman", cat: "atur", icon: Hash, ...PDF,
    desc: "Tambahin nomor halaman di bawah tiap halaman.",
    opts: [
      { key: "start", label: "Mulai dari nomor", type: "number", def: "1", min: 1, max: 9999 },
      { key: "template", label: "Teks nomor", type: "text", def: "Halaman {n}", hint: "{n} diganti nomor halamannya" },
    ], cta: "Tambah nomor",
    run: (f, o) => addPageNumbers(f[0], num(o, "start"), str(o, "template")),
  },
  {
    id: "watermark-pdf", name: "Watermark", cat: "atur", icon: Stamp, ...PDF,
    desc: "Cap teks diagonal ke semua halaman (misal: DRAF / RAHASIA).",
    opts: [
      { key: "text", label: "Teks watermark", type: "text", def: "DRAF" },
      { key: "angle", label: "Sudut (derajat)", type: "number", def: "-45", min: -90, max: 90 },
      { key: "opacity", label: "Kekerasan (%)", type: "range", def: "30", min: 5, max: 100 },
    ], cta: "Beri watermark",
    run: (f, o) => watermarkPdf(f[0], str(o, "text"), num(o, "angle"), num(o, "opacity")),
  },
  {
    id: "metadata-pdf", name: "Edit metadata PDF", cat: "atur", icon: Info, ...PDF,
    desc: "Ganti judul, penulis, subjek, sama kata kunci yang keliatan di properties.",
    opts: [
      { key: "title", label: "Judul", type: "text", def: "" },
      { key: "author", label: "Penulis", type: "text", def: "" },
      { key: "subject", label: "Subjek", type: "text", def: "" },
      { key: "keywords", label: "Kata kunci (pisah koma)", type: "text", def: "" },
    ], cta: "Simpan metadata",
    run: (f, o) => setPdfMetadata(f[0], { title: str(o, "title"), author: str(o, "author"), subject: str(o, "subject"), keywords: str(o, "keywords") }),
  },
  {
    id: "flatten-pdf", name: "Flatten PDF", cat: "atur", icon: Layers, ...PDF,
    desc: "Kunci isi form biar jadi bagian tetap dari halaman, nggak bisa diedit lagi.",
    cta: "Flatten PDF",
    run: (f) => flattenPdf(f[0]),
  },
  {
    id: "kompres-pdf", name: "Kompres PDF", cat: "atur", icon: Minimize2, ...PDF,
    desc: "Re-save PDF pakai object stream. Hasilnya tergantung isi file, nggak dijanjiin dramatic.",
    cta: "Kompres PDF",
    run: (f) => optimizePdf(f[0]),
  },
  {
    id: "buka-kunci-pdf", name: "Buka kunci PDF", cat: "atur", icon: LockOpen, ...PDF,
    desc: "Buang kunci editing (owner password) biar PDF bisa diubah bebas.",
    cta: "Buka kunci",
    run: (f) => unlockPdf(f[0]),
  },

  // ── PDF ke format lain ────────────────────────────────────
  {
    id: "pdf-ke-jpg", name: "PDF ke JPG", cat: "dari", icon: Image, ...PDF,
    desc: "Tiap halaman PDF jadi gambar JPG berkualitas tinggi.",
    opts: [{
      key: "scale", label: "Resolusi", type: "select", def: "2",
      options: [
        { value: "1", label: "Standar (1x)" },
        { value: "2", label: "Tinggi (2x)" },
        { value: "3", label: "Super (3x)" },
      ],
    }], cta: "Konversi ke JPG",
    run: (f, o, p) => pdfToImages(f[0], "jpg", num(o, "scale") || 2, p),
  },
  {
    id: "pdf-ke-png", name: "PDF ke PNG", cat: "dari", icon: Image, ...PDF,
    desc: "Tiap halaman PDF jadi PNG tanpa kompresi lossy.",
    opts: [{
      key: "scale", label: "Resolusi", type: "select", def: "2",
      options: [
        { value: "1", label: "Standar (1x)" },
        { value: "2", label: "Tinggi (2x)" },
        { value: "3", label: "Super (3x)" },
      ],
    }], cta: "Konversi ke PNG",
    run: (f, o, p) => pdfToImages(f[0], "png", num(o, "scale") || 2, p),
  },
  {
    id: "pdf-ke-webp", name: "PDF ke WebP", cat: "dari", icon: Image, ...PDF,
    desc: "Halaman PDF jadi WebP, file lebih kecil buat web.",
    opts: [{
      key: "scale", label: "Resolusi", type: "select", def: "2",
      options: [
        { value: "1", label: "Standar (1x)" },
        { value: "2", label: "Tinggi (2x)" },
        { value: "3", label: "Super (3x)" },
      ],
    }], cta: "Konversi ke WebP",
    run: (f, o, p) => pdfToImages(f[0], "webp", num(o, "scale") || 2, p),
  },
  {
    id: "pdf-ke-teks", name: "PDF ke teks", cat: "dari", icon: FileText, ...PDF,
    desc: "Ambil semua tulisan dari PDF jadi file .txt polos.",
    cta: "Ekstrak teks",
    run: (f) => pdfToText(f[0]),
  },
  {
    id: "pdf-ke-html", name: "PDF ke HTML", cat: "dari", icon: Code, ...PDF,
    desc: "Tiap halaman jadi section HTML, teks tetep di posisi aslinya.",
    cta: "Konversi ke HTML",
    run: (f) => pdfToHtml(f[0]),
  },
  {
    id: "pdf-ke-word", name: "PDF ke Word", cat: "dari", icon: FileType, ...PDF,
    desc: "Teks PDF keluar jadi dokumen .docx yang bisa diedit di Word.",
    cta: "Konversi ke DOCX",
    run: (f) => pdfToDocx(f[0]),
  },
  {
    id: "pdf-ke-excel", name: "PDF ke Excel", cat: "dari", icon: Table, ...PDF,
    desc: "Tiap halaman jadi 1 sheet Excel, token teks jadi kolom.",
    cta: "Konversi ke XLSX",
    run: (f) => pdfToXlsx(f[0]),
  },

  // ── Format lain ke PDF ────────────────────────────────────
  {
    id: "jpg-ke-pdf", name: "JPG ke PDF", cat: "ke", icon: Image,
    accept: ".jpg,.jpeg", exts: ["jpg", "jpeg"], fileLabel: "gambar JPG",
    desc: "Gambar JPG jadi PDF, ukuran halaman ngikutin gambar.",
    multiple: true, cta: "Bikin PDF",
    run: (f) => imagesToPdf(f),
  },
  {
    id: "png-ke-pdf", name: "PNG ke PDF", cat: "ke", icon: Image,
    accept: ".png", exts: ["png"], fileLabel: "gambar PNG",
    desc: "Gambar PNG (termasuk yang transparan) jadi PDF.",
    multiple: true, cta: "Bikin PDF",
    run: (f) => imagesToPdf(f),
  },
  {
    id: "webp-ke-pdf", name: "WebP ke PDF", cat: "ke", icon: Image, ...IMG_MIX,
    desc: "Gambar WebP jadi PDF lewat re-encode ke PNG.",
    multiple: true, cta: "Bikin PDF",
    run: (f) => imagesToPdf(f),
  },
  {
    id: "gambar-ke-pdf", name: "Gabung gambar ke PDF", cat: "ke", icon: Images, ...IMG_MIX,
    desc: "Beberapa JPG/PNG/WebP digabung jadi satu PDF, urut sesuai daftar.",
    multiple: true, cta: "Gabung jadi PDF",
    run: (f) => imagesToPdf(f),
  },
  {
    id: "html-ke-pdf", name: "HTML ke PDF", cat: "ke", icon: Globe,
    accept: ".html,.htm", exts: ["html", "htm"], fileLabel: "file HTML",
    desc: "Render isi halaman HTML ke PDF A4.",
    cta: "Render ke PDF",
    run: (f) => htmlFileToPdf(f[0]),
  },
  {
    id: "markdown-ke-pdf", name: "Markdown ke PDF", cat: "ke", icon: BookOpen,
    accept: ".md,.markdown", exts: ["md", "markdown"], fileLabel: "file Markdown",
    desc: "File .md dirender rapi (heading, list, code) jadi PDF.",
    cta: "Render ke PDF",
    run: (f) => mdToPdf(f[0]),
  },
  {
    id: "teks-ke-pdf", name: "Teks ke PDF", cat: "ke", icon: FileText,
    accept: ".txt", exts: ["txt"], fileLabel: "file teks",
    desc: "File .txt polos jadi PDF A4 dengan rapi.",
    cta: "Bikin PDF",
    run: (f) => txtToPdf(f[0]),
  },
  {
    id: "csv-ke-pdf", name: "CSV ke PDF", cat: "ke", icon: Table,
    accept: ".csv", exts: ["csv"], fileLabel: "file CSV",
    desc: "Tabel CSV dirender jadi tabel di PDF.",
    cta: "Bikin PDF",
    run: (f) => csvToPdf(f[0]),
  },
  {
    id: "json-ke-pdf", name: "JSON ke PDF", cat: "ke", icon: Braces,
    accept: ".json", exts: ["json"], fileLabel: "file JSON",
    desc: "JSON di-prettify terus dicetak ke PDF.",
    cta: "Bikin PDF",
    run: (f) => jsonToPdf(f[0]),
  },
  {
    id: "excel-ke-pdf", name: "Excel ke PDF", cat: "ke", icon: FileSpreadsheet,
    accept: ".xls,.xlsx", exts: ["xls", "xlsx"], fileLabel: "file Excel",
    desc: "Semua sheet Excel dirender jadi tabel di PDF.",
    cta: "Bikin PDF",
    run: (f) => xlsxToPdf(f[0]),
  },
  {
    id: "word-ke-pdf", name: "Word ke PDF", cat: "ke", icon: FileType,
    accept: ".docx", exts: ["docx"], fileLabel: "file DOCX",
    desc: "Dokumen .docx (paragraf, list, tabel) jadi PDF. Format .doc lama belum didukung.",
    cta: "Bikin PDF",
    run: (f) => wordToPdf(f[0]),
  },

  // ── Konversi lain ─────────────────────────────────────────
  {
    id: "csv-ke-json", name: "CSV ke JSON", cat: "lain", icon: Braces,
    accept: ".csv", exts: ["csv"], fileLabel: "file CSV",
    desc: "Tiap baris CSV jadi satu objek JSON.",
    cta: "Konversi ke JSON",
    run: (f) => csvToJson(f[0]),
  },
  {
    id: "json-ke-csv", name: "JSON ke CSV", cat: "lain", icon: Table,
    accept: ".json", exts: ["json"], fileLabel: "file JSON",
    desc: "Array of objek JSON jadi tabel CSV.",
    cta: "Konversi ke CSV",
    run: (f) => jsonToCsv(f[0]),
  },
  {
    id: "csv-ke-xlsx", name: "CSV ke Excel", cat: "lain", icon: FileSpreadsheet,
    accept: ".csv", exts: ["csv"], fileLabel: "file CSV",
    desc: "CSV jadi workbook .xlsx beneran.",
    cta: "Konversi ke XLSX",
    run: (f) => csvToXlsx(f[0]),
  },
  {
    id: "xlsx-ke-csv", name: "Excel ke CSV", cat: "lain", icon: FileText,
    accept: ".xls,.xlsx", exts: ["xls", "xlsx"], fileLabel: "file Excel",
    desc: "Tiap sheet keluar jadi file .csv sendiri.",
    cta: "Konversi ke CSV",
    run: (f) => xlsxToCsv(f[0]),
  },

  // ── Gambar ────────────────────────────────────────────────
  {
    id: "kompres-gambar", name: "Kompres gambar", cat: "gambar", icon: Minimize2, ...IMG_MIX,
    desc: "Turunin ukuran JPG/PNG/WebP lewat re-encode, kualitas atur sendiri.",
    multiple: true,
    opts: [{ key: "quality", label: "Kualitas (%)", type: "range", def: "60", min: 10, max: 95 }],
    cta: "Kompres",
    run: (f, o) => compressImage(f, num(o, "quality") || 60),
  },
  {
    id: "ubah-ukuran-gambar", name: "Ubah ukuran gambar", cat: "gambar", icon: Maximize2, ...IMG_MIX,
    desc: "Resize lebar gambar, tinggi ngikutin rasio asli.",
    multiple: true,
    opts: [{ key: "width", label: "Lebar baru (px)", type: "number", def: "1280", min: 16, max: 8000 }],
    cta: "Resize",
    run: (f, o) => resizeImage(f, num(o, "width") || 1280),
  },
  {
    id: "jpg-ke-png", name: "JPG ke PNG", cat: "gambar", icon: Image,
    accept: ".jpg,.jpeg", exts: ["jpg", "jpeg"], fileLabel: "gambar JPG",
    desc: "Re-encode JPG jadi PNG.",
    multiple: true, cta: "Konversi",
    run: (f) => convertImage(f, "png", 0.95),
  },
  {
    id: "png-ke-jpg", name: "PNG ke JPG", cat: "gambar", icon: Image,
    accept: ".png", exts: ["png"], fileLabel: "gambar PNG",
    desc: "PNG jadi JPG (background transparan otomatis jadi putih).",
    multiple: true, cta: "Konversi",
    run: (f) => convertImage(f, "jpg", 0.92),
  },
  {
    id: "svg-ke-raster", name: "SVG ke PNG/JPG", cat: "gambar", icon: FileImage,
    accept: ".svg", exts: ["svg"], fileLabel: "file SVG",
    desc: "SVG dirender ke raster pakai browser, bisa pilih format keluarannya.",
    multiple: true,
    opts: [{
      key: "target", label: "Format keluaran", type: "select", def: "png",
      options: [
        { value: "png", label: "PNG" },
        { value: "jpg", label: "JPG" },
        { value: "webp", label: "WebP" },
      ],
    }], cta: "Render SVG",
    run: (f, o) => svgToRaster(f, str(o, "target") as ImageFormat),
  },
];

export const toolOf = (id: string): Tool => TOOLS.find((t) => t.id === id)!;
export const toolsByCat = (cat: CatId): Tool[] => TOOLS.filter((t) => t.cat === cat);
export const defaultOpts = (t: Tool): Record<string, string> =>
  Object.fromEntries((t.opts ?? []).map((o) => [o.key, o.def]));