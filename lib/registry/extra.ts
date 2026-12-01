// language: TypeScript, file: lib/registry/extra.ts, runtime: server + browser (metadata saja)
// 7 tool tambahan biar fitur paritas sama situs referensi: Lindungi PDF,
// Grayscale PDF, HEIC ke PDF, SVG ke PDF, AVIF ke JPG, AVIF ke PNG, Semua ke PDF.
// Aturan registry yang sama: run() WAJIB dynamic-import modul beratnya.

import { Lock, Contrast, Smartphone, FileImage, Layers, Sparkles, Image } from "lucide-react";

import type { OptField, ToolEntry } from "./types";

/** Opsi layout halaman buat tool yang nyimpen gambar/dokumen jadi PDF. */
const PAGE_SIZE_OPT: OptField = {
  key: "page",
  label: "Ukuran halaman",
  type: "select",
  def: "a4",
  options: [
    { value: "a4", label: "A4" },
    { value: "letter", label: "Letter" },
    { value: "original", label: "Ukuran asli file" },
  ],
  hint: "Foto lebar otomatis dapat halaman landscape, jadi nggak perlu diputar manual.",
};

const MARGIN_OPT: OptField = {
  key: "margin",
  label: "Margin",
  type: "select",
  def: "18",
  options: [
    { value: "0", label: "Tanpa margin" },
    { value: "18", label: "Tipis (18 pt)" },
    { value: "36", label: "Normal (36 pt)" },
  ],
  hint: "Cuma dipakai kalau ukurannya A4 atau Letter.",
};

const QUALITY_OPT: OptField = {
  key: "quality",
  label: "Kualitas JPEG",
  type: "range",
  def: "85",
  min: 40,
  max: 100,
  step: 5,
  hint: "Makin tinggi makin tajam, makin besar ukurannya.",
};

export const EXTRA_ENTRIES: Omit<ToolEntry, "seo">[] = [
  {
    id: "lindungi-pdf",
    name: "Lindungi PDF",
    desc: "Kunci PDF pakai password biar cuma orang yang tahu sandinya yang bisa buka.",
    cat: "atur",
    icon: Lock,
    accept: ".pdf",
    exts: ["pdf"],
    fileLabel: "PDF",
    maxSizeMB: 100,
    cancellable: true,
    cta: "Kunci PDF",
    opts: [
      {
        key: "open",
        label: "Password buka",
        type: "password",
        def: "",
        hint: "Wajib isi minimal salah satu password. Minimal 4 karakter.",
      },
      {
        key: "owner",
        label: "Password pemilik",
        type: "password",
        def: "",
        hint: "Buat ngatur izin nanti. Kalau kosong, otomatis pakai password buka.",
      },
      {
        key: "perm",
        label: "Izin buat pembaca",
        type: "select",
        def: "penuh",
        options: [
          { value: "penuh", label: "Semua izin: cetak, salin, edit" },
          { value: "tanpa-salin", label: "Boleh cetak, dilarang salin teks" },
          { value: "ketat", label: "Ketat: cuma boleh dibuka, nggak boleh apa-apa" },
        ],
      },
    ],
    run: async (files, opts, _p, signal) => {
      const { protectPdf } = await import("@/lib/convert");
      return protectPdf(
        files[0]!,
        {
          open: opts.open ?? "",
          owner: opts.owner ?? "",
          perm: opts.perm ?? "penuh",
        },
        signal
      );
    },
  },

  {
    id: "grayscale-pdf",
    name: "Grayscale PDF",
    desc: "Ubah seluruh isi PDF jadi abu-abu, hemat tinta pas dicetak.",
    cat: "atur",
    icon: Contrast,
    accept: ".pdf",
    exts: ["pdf"],
    fileLabel: "PDF",
    maxSizeMB: 95,
    cancellable: true,
    cta: "Jadiin abu-abu",
    opts: [
      QUALITY_OPT,
      {
        key: "dpi",
        label: "Ketajaman render",
        type: "select",
        def: "108",
        options: [
          { value: "72", label: "Ringan (72 DPI)" },
          { value: "108", label: "Normal (108 DPI)" },
          { value: "144", label: "Tajam (144 DPI)" },
        ],
        hint: "Tinggi = lebih tajam tapi file lebih gede.",
      },
    ],
    run: async (files, opts, onProgress, signal) => {
      const { grayscalePdf, parseDpiScale } = await import("@/lib/convert");
      return grayscalePdf(
        files[0]!,
        Number(opts.quality ?? 85),
        parseDpiScale(opts.dpi),
        onProgress,
        signal
      );
    },
  },

  {
    id: "heic-ke-pdf",
    name: "HEIC ke PDF",
    desc: "Foto HEIC dari iPhone langsung jadi PDF rapi, satu foto satu halaman.",
    cat: "ke",
    icon: Smartphone,
    accept: ".heic,.heif",
    exts: ["heic", "heif"],
    fileLabel: "foto HEIC",
    multiple: true,
    maxFiles: 40,
    maxSizeMB: 60,
    cancellable: true,
    cta: "Jadikan PDF",
    opts: [PAGE_SIZE_OPT, MARGIN_OPT],
    run: async (files, opts, onProgress, signal) => {
      const { imagesToPdfEx, parsePageSize, parseMarginPt } = await import("@/lib/convert");
      const outName =
        files.length === 1
          ? `${files[0]!.name.replace(/\.[^.]+$/, "")}-heic.pdf`
          : "heic-ilikepdf.pdf";
      return imagesToPdfEx(
        files,
        { pageSize: parsePageSize(opts.page), margin: parseMarginPt(opts.margin), quality: 92 },
        outName,
        onProgress,
        signal
      );
    },
  },

  {
    id: "svg-ke-pdf",
    name: "SVG ke PDF",
    desc: "Vector SVG jadi PDF, hasilnya tetap tajam waktu di-zoom atau dicetak.",
    cat: "ke",
    icon: FileImage,
    accept: ".svg",
    exts: ["svg"],
    fileLabel: "file SVG",
    multiple: true,
    maxFiles: 20,
    maxSizeMB: 30,
    cancellable: true,
    cta: "Jadikan PDF",
    opts: [
      {
        key: "width",
        label: "Lebar halaman (px)",
        type: "number",
        def: "0",
        min: 0,
        max: 8000,
        hint: "0 = ikut ukuran asli SVG.",
      },
      {
        key: "height",
        label: "Tinggi halaman (px)",
        type: "number",
        def: "0",
        min: 0,
        max: 8000,
        hint: "0 = ikut rasio asli (dihitung dari lebar).",
      },
    ],
    run: async (files, opts, onProgress, signal) => {
      const { svgToPdf } = await import("@/lib/convert");
      return svgToPdf(
        files,
        { width: Number(opts.width) || 0, height: Number(opts.height) || 0 },
        onProgress,
        signal
      );
    },
  },

  {
    id: "avif-ke-jpg",
    name: "AVIF ke JPG",
    desc: "Gambar AVIF yang belum didukung semua aplikasi, diubah jadi JPG serbaguna.",
    cat: "gambar",
    icon: Image,
    accept: ".avif",
    exts: ["avif"],
    fileLabel: "gambar AVIF",
    multiple: true,
    maxSizeMB: 60,
    cancellable: true,
    cta: "Ubah ke JPG",
    opts: [QUALITY_OPT],
    run: async (files, opts, onProgress, signal) => {
      const { otherToRaster } = await import("@/lib/image");
      return otherToRaster(files, { ...opts, format: "jpg" }, onProgress, signal);
    },
  },

  {
    id: "avif-ke-png",
    name: "AVIF ke PNG",
    desc: "AVIF jadi PNG tanpa kualitas hilang, cocok buat desain dan screenshot.",
    cat: "gambar",
    icon: Layers,
    accept: ".avif",
    exts: ["avif"],
    fileLabel: "gambar AVIF",
    multiple: true,
    maxSizeMB: 60,
    cancellable: true,
    cta: "Ubah ke PNG",
    run: async (files, opts, onProgress, signal) => {
      const { otherToRaster } = await import("@/lib/image");
      return otherToRaster(files, { ...opts, format: "png" }, onProgress, signal);
    },
  },

  {
    id: "semua-ke-pdf",
    name: "Semua ke PDF",
    desc: "PDF, foto, Word, Markdown, HTML, Excel — semua digabung jadi satu PDF.",
    cat: "ke",
    icon: Sparkles,
    accept:
      ".pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.tif,.tiff,.ico,.avif,.heic,.heif,.svg,.docx,.md,.markdown,.html,.htm,.txt,.csv,.json,.xlsx,.xls",
    exts: [
      "pdf", "jpg", "jpeg", "png", "webp", "gif", "bmp", "tif", "tiff", "ico",
      "avif", "heic", "heif", "svg", "docx", "md", "markdown", "html", "htm",
      "txt", "csv", "json", "xlsx", "xls",
    ],
    fileLabel: "file apa pun",
    multiple: true,
    maxFiles: 25,
    maxSizeMB: 95,
    cancellable: true,
    cta: "Gabung jadi satu PDF",
    opts: [PAGE_SIZE_OPT, MARGIN_OPT],
    run: async (files, opts, onProgress, signal) => {
      const { everythingToPdf, parsePageSize, parseMarginPt } = await import("@/lib/convert");
      return everythingToPdf(
        files,
        { pageSize: parsePageSize(opts.page), margin: parseMarginPt(opts.margin), quality: 92 },
        onProgress,
        signal
      );
    },
  },
];