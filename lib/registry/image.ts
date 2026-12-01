// language: TypeScript, file: lib/registry/image.ts, runtime: client + server (ringan).
// 10 tool gambar Fase 1. run() SEMUA dynamic import "@/lib/image" biar worker/WASM
// (heic-decode, utif2, jsquash-avif, tesseract.js) cuma ke-load pas tool dibuka.

import type { ToolEntry, OptField } from "./types";
import {
  Braces, FileImage, Image as ImageIcon, Images, Info, Minimize2, ScanText, Smartphone,
} from "lucide-react";

const QUALITY_OPT: OptField = {
  key: "quality", label: "Kualitas", type: "range", def: "85", min: 10, max: 100, step: 1,
  hint: "Makin tinggi, makin bagus dan makin besar filenya.",
};

const imgAccept = ".jpg,.jpeg,.png,.webp,.avif,.bmp,.gif,.tiff,.tif,.ico";

/** seo diisi merger registry dari seo-texts pas loadEntry. */
export const IMAGE_ENTRIES: Omit<ToolEntry, "seo">[] = [
  {
    id: "heic-ke-jpg",
    name: "HEIC ke JPG/PNG/WebP",
    desc: "Foto iPhone (.heic) jadi JPG, PNG, atau WebP. Boleh banyak file sekaligus, orientasi EXIF tetap kejaga.",
    cat: "gambar",
    icon: Smartphone,
    accept: ".heic,.heif",
    exts: ["heic", "heif"],
    fileLabel: "gambar HEIC/HEIF",
    multiple: true,
    maxSizeMB: 80,
    cta: "Konversi HEIC",
    cancellable: true,
    opts: [{
      key: "format", label: "Format hasil", type: "select", def: "jpg",
      options: [
        { value: "jpg", label: "JPG (kecil, cocok buat web)" },
        { value: "png", label: "PNG (tanpa kompresi)" },
        { value: "webp", label: "WebP (modern, transparan)" },
      ],
    }],

    run: async (f, o, p, s) => (await import("@/lib/image")).heicConvert(f, o, p, s),
  },
  {
    id: "gambar-lain-ke-jpg",
    name: "Gambar lain ke JPG/PNG",
    desc: "AVIF, WebP, BMP, GIF (frame pertama), TIFF, dan ICO jadi JPG atau PNG.",
    cat: "gambar",
    icon: Images,
    accept: ".avif,.webp,.bmp,.gif,.tiff,.tif,.ico",
    exts: ["avif", "webp", "bmp", "gif", "tiff", "tif", "ico"],
    fileLabel: "gambar AVIF/WebP/BMP/GIF/TIFF/ICO",
    multiple: true,
    maxSizeMB: 80,
    cta: "Konversi gambar",
    cancellable: true,
    opts: [{
      key: "format", label: "Format hasil", type: "select", def: "jpg",
      options: [
        { value: "jpg", label: "JPG" },
        { value: "png", label: "PNG (transparan aman)" },
      ],
    }],

    run: async (f, o, p, s) => (await import("@/lib/image")).otherToRaster(f, o, p, s),
  },
  {
    id: "jpg-png-ke-webp",
    name: "JPG/PNG ke WebP",
    desc: "Ubah JPG atau PNG jadi WebP, biasanya lebih kecil dengan kualitas yang tetap enak dilihat.",
    cat: "gambar",
    icon: FileImage,
    accept: ".jpg,.jpeg,.png",
    exts: ["jpg", "jpeg", "png"],
    fileLabel: "gambar JPG/PNG",
    multiple: true,
    maxSizeMB: 80,
    cta: "Ubah ke WebP",
    cancellable: true,
    opts: [QUALITY_OPT],

    run: async (f, o, p, s) => (await import("@/lib/image")).toWebp(f, o, p, s),
  },
  {
    id: "jpg-png-ke-avif",
    name: "JPG/PNG ke AVIF",
    desc: "Kompres JPG atau PNG jadi AVIF, format paling ramping buat web jaman sekarang.",
    cat: "gambar",
    icon: Minimize2,
    accept: ".jpg,.jpeg,.png",
    exts: ["jpg", "jpeg", "png"],
    fileLabel: "gambar JPG/PNG",
    multiple: true,
    maxSizeMB: 80,
    cta: "Ubah ke AVIF",
    cancellable: true,
    opts: [QUALITY_OPT],

    run: async (f, o, p, s) => (await import("@/lib/image")).toAvif(f, o, p, s),
  },
  {
    id: "ico-ke-png",
    name: "ICO ke PNG",
    desc: "File ikon Windows (.ico) jadi PNG transparan siap pakai.",
    cat: "gambar",
    icon: ImageIcon,
    accept: ".ico",
    exts: ["ico"],
    fileLabel: "ikon ICO",
    multiple: true,
    maxSizeMB: 30,
    cta: "Jadikan PNG",
    cancellable: true,

    run: async (f, o, p, s) => (await import("@/lib/image")).icoToPng(f, o, p, s),
  },
  {
    id: "png-ke-ico",
    name: "PNG ke ICO",
    desc: "Bikin ikon Windows dari PNG. Pilih ukuran yang mau, hasilnya masuk satu file ICO.",
    cat: "gambar",
    icon: FileImage,
    accept: ".png",
    exts: ["png"],
    fileLabel: "gambar PNG",
    multiple: true,
    maxSizeMB: 30,
    cta: "Bikin ICO",
    cancellable: true,
    opts: [{
      key: "sizes", label: "Ukuran ikon (px)", type: "text", def: "16,32,48,64,128,256",
      hint: "Pisahkan pakai koma. Boleh pilih beberapa sekaligus, mis. 16,32,48.",
    }],

    run: async (f, o, p, s) => (await import("@/lib/image")).pngToIco(f, o, p, s),
  },
  {
    id: "gambar-ke-base64",
    name: "Gambar ke Base64",
    desc: "Ubah gambar jadi teks base64 buat ditempel langsung ke HTML, CSS, atau kode.",
    cat: "gambar",
    icon: Braces,
    accept: imgAccept,
    exts: ["jpg", "jpeg", "png", "webp", "avif", "bmp", "gif", "tiff", "tif", "ico"],
    fileLabel: "gambar",
    multiple: true,
    maxSizeMB: 40,
    cta: "Ambil base64",
    opts: [
      { key: "dataUri", label: "Format output", type: "select", def: "1",
        options: [
          { value: "1", label: "Data URI (data:image/...;base64,)" },
          { value: "0", label: "Teks base64 polos" },
        ] },
      { key: "lineWidth", label: "Lebar baris (karakter)", type: "number", def: "76",
        min: 0, max: 4096, hint: "0 = satu baris panjang tanpa jeda." },
    ],

    run: async (f, o, p, s) => (await import("@/lib/image")).imageToBase64(f, o, p, s),
  },
  {
    id: "base64-ke-gambar",
    name: "Base64 ke Gambar",
    desc: "Tempel teks base64 di sini, format gambarnya kebaca sendiri dari isi teksnya.",
    cat: "gambar",
    icon: ImageIcon,
    accept: ".txt",
    exts: ["txt"],
    fileLabel: "teks base64",
    inputMode: "text",
    textHint: "Tempel teks base64 di sini (boleh termasuk awalan data:image/...;base64,)",
    maxSizeMB: 60,
    cta: "Jadikan gambar",
    cancellable: true,

    run: async (f, o, p, s) => (await import("@/lib/image")).base64ToImage(f, o, p, s),
  },
  {
    id: "hapus-exif",
    name: "Hapus metadata EXIF",
    desc: "Buang lokasi, kamera, dan tanggal dari foto biar lebih privat. Foto tetap sama, datanya yang hilang.",
    cat: "gambar",
    icon: Info,
    accept: ".jpg,.jpeg,.png,.webp",
    exts: ["jpg", "jpeg", "png", "webp"],
    fileLabel: "foto JPG/PNG/WebP",
    multiple: true,
    maxSizeMB: 80,
    cta: "Hapus metadata",
    cancellable: true,
    opts: [{
      key: "format", label: "Format hasil", type: "select", def: "sama",
      options: [
        { value: "sama", label: "Sama kayak aslinya" },
        { value: "jpg", label: "JPG" },
        { value: "png", label: "PNG" },
        { value: "webp", label: "WebP" },
      ],
    }],

    run: async (f, o, p, s) => (await import("@/lib/image")).stripExif(f, o, p, s),
  },
  {
    id: "ocr-gambar",
    name: "OCR gambar ke teks",
    desc: "Baca tulisan yang ada di foto atau screenshot, hasilnya jadi teks yang bisa kamu edit.",
    cat: "gambar",
    icon: ScanText,
    accept: ".png,.jpg,.jpeg,.webp,.bmp,.gif,.tiff,.tif",
    exts: ["png", "jpg", "jpeg", "webp", "bmp", "gif", "tiff", "tif"],
    fileLabel: "gambar berisi tulisan",
    multiple: true,
    maxSizeMB: 40,
    cta: "Baca tulisannya",
    cancellable: true,
    opts: [{
      key: "langs", label: "Bahasa tulisan", type: "select", def: "ind+eng",
      options: [
        { value: "ind+eng", label: "Indonesia + Inggris" },
        { value: "ind", label: "Indonesia aja" },
        { value: "eng", label: "Inggris aja" },
      ],
    }],

    run: async (f, o, p, s) => (await import("@/lib/image")).ocrImage(f, o, p, s),
  },
];