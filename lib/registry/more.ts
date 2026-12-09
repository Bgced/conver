// language: TypeScript, file: lib/registry/more.ts, runtime: server + browser (metadata saja)
// 10 tool BARU: 4 format yang dulu cuma "segera hadir" (PPT ke PDF, PSD ke JPG,
// RAW ke JPG, CAD ke PNG) + 6 konversi tambahan (JPG/PNG/WebP + Excel/JSON).
// Aturan registry yang sama: run() WAJIB dynamic-import modul beratnya.
// Catatan jujur soal cakupan:
// * PPT ke PDF = render .pptx (teks/gambar/shape/tabel/latar) → file .ppt OLE lama
//   harus disave ulang jadi .pptx.
// * PSD ke JPG = komposit/flattened layer pertama (ag-psd); kalau PSD disimpan
//   tanpa komposit, error jujur.
// * RAW ke JPG = ekstrak JPEG preview tertanam (CR2/NEF/ARW/DNG/PEF/ORF/SRW);
//   CR3/RW2 belum didukung.
// * CAD ke PNG = DXF (dxf-parser + renderer lokal); DWG biner belum didukung.

import { Presentation, Layers, Camera, DraftingCompass, Image, FileSpreadsheet, SquareFunction, FileScan } from "lucide-react";

import type { OptField, ToolEntry } from "./types";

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

const baseName = (n: string) => n.replace(/\.[^.]+$/, "");

/** Konversi gambar umum ke target tertentu (jpg/png/webp), kualitas dari opt. */
const imageRun =
  (target: "jpg" | "png" | "webp") =>
  async (files: File[], opts: Record<string, string>) => {
    const { convertImage } = await import("@/lib/convert");
    return convertImage(files, target, Number(opts.quality ?? 85));
  };

export const MORE_ENTRIES: Omit<ToolEntry, "seo">[] = [
  // ---- 4 format yang dulu "segera hadir" ----
  {
    id: "ppt-ke-pdf",
    name: "PPT ke PDF",
    desc: "Deck PowerPoint .pptx dirender slide per slide jadi PDF.",
    cat: "dokumen",
    icon: Presentation,
    accept: ".ppt,.pptx",
    exts: ["ppt", "pptx"],
    fileLabel: "file PowerPoint",
    maxSizeMB: 80,
    cancellable: true,
    cta: "Konversi ke PDF",
    run: async (files, _opts, onProgress, signal) => {
      const { pptxToPdf } = await import("@/lib/pptx");
      return pptxToPdf(files[0]!, onProgress, signal);
    },
  },
  {
    id: "psd-ke-jpg",
    name: "PSD ke JPG",
    desc: "Photoshop .psd (komposit layer pertama) di-flatten jadi JPG.",
    cat: "gambar",
    icon: Layers,
    accept: ".psd",
    exts: ["psd"],
    fileLabel: "file PSD",
    maxSizeMB: 150,
    opts: [QUALITY_OPT],
    cta: "Konversi ke JPG",
    run: async (files, opts) => {
      const { readPsd } = await import("ag-psd");
      const psd = readPsd(await files[0]!.arrayBuffer(), {
        useImageData: false,
        skipLayerImageData: true,
      });
      const canvas = psd.canvas;
      if (!canvas) {
        throw new Error(
          "Komposit gambar nggak ada di PSD ini (biasanya disimpan tanpa opsi Maximize Compatibility). Buka di Photoshop lalu simpan ulang dengan centang Maximize Compatibility ya."
        );
      }
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, "image/jpeg", Number(opts.quality ?? 85) / 100)
      );
      if (!blob) throw new Error("Browser gagal bikin JPG dari PSD ini.");
      return { name: `${baseName(files[0]!.name)}.jpg`, blob };
    },
  },
  {
    id: "raw-ke-jpg",
    name: "RAW ke JPG",
    desc: "Ambil foto JPEG preview yang tertanam di file kamera RAW.",
    cat: "gambar",
    icon: Camera,
    accept: ".cr2,.nef,.arw,.dng,.pef,.orf,.srw,.raw",
    exts: ["cr2", "nef", "arw", "dng", "pef", "orf", "srw", "raw"],
    fileLabel: "file RAW kamera",
    maxSizeMB: 60,
    cta: "Konversi ke JPG",
    run: async (files) => {
      const { rawToJpg } = await import("@/lib/raw");
      return rawToJpg(files[0]!);
    },
  },
  {
    id: "cad-ke-png",
    name: "CAD ke PNG",
    desc: "Gambar teknis DXF AutoCAD di-render jadi PNG tajam.",
    cat: "gambar",
    icon: DraftingCompass,
    accept: ".dxf",
    exts: ["dxf"],
    fileLabel: "file DXF",
    maxSizeMB: 30,
    cancellable: true,
    cta: "Render ke PNG",
    run: async (files, _opts, _onProgress, signal) => {
      const { dxfToPng } = await import("@/lib/dxf");
      return dxfToPng(files[0]!, signal);
    },
  },

  // ---- konversi gambar tambahan ----
  {
    id: "jpg-ke-webp",
    name: "JPG ke WebP",
    desc: "Re-encode JPG jadi WebP (biasanya lebih kecil, kualitas mirip).",
    cat: "gambar",
    icon: Image,
    accept: ".jpg,.jpeg",
    exts: ["jpg", "jpeg"],
    fileLabel: "gambar JPG",
    multiple: true,
    opts: [QUALITY_OPT],
    cta: "Konversi",
    run: imageRun("webp"),
  },
  {
    id: "png-ke-webp",
    name: "PNG ke WebP",
    desc: "PNG jadi WebP, transparansi tetap dipertahankan.",
    cat: "gambar",
    icon: Image,
    accept: ".png",
    exts: ["png"],
    fileLabel: "gambar PNG",
    multiple: true,
    opts: [QUALITY_OPT],
    cta: "Konversi",
    run: imageRun("webp"),
  },
  {
    id: "webp-ke-jpg",
    name: "WebP ke JPG",
    desc: "WebP jadi JPG (background transparan otomatis jadi putih).",
    cat: "gambar",
    icon: Image,
    accept: ".webp",
    exts: ["webp"],
    fileLabel: "gambar WebP",
    multiple: true,
    opts: [QUALITY_OPT],
    cta: "Konversi",
    run: imageRun("jpg"),
  },
  {
    id: "webp-ke-png",
    name: "WebP ke PNG",
    desc: "WebP jadi PNG lossless, transparansi tetap dipertahankan.",
    cat: "gambar",
    icon: Image,
    accept: ".webp",
    exts: ["webp"],
    fileLabel: "gambar WebP",
    multiple: true,
    cta: "Konversi",
    run: imageRun("png"),
  },

  // ---- Excel / data ----
  {
    id: "xlsx-ke-json",
    name: "Excel ke JSON",
    desc: "Tiap sheet .xlsx keluar jadi objek JSON (nama sheet → baris).",
    cat: "excel",
    icon: FileSpreadsheet,
    accept: ".xls,.xlsx",
    exts: ["xls", "xlsx"],
    fileLabel: "file Excel",
    cta: "Konversi ke JSON",
    run: async (files) => {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await files[0]!.arrayBuffer(), { type: "array" });
      const out: Record<string, unknown> = {};
      for (const name of wb.SheetNames) {
        out[name] = XLSX.utils.sheet_to_json(wb.Sheets[name]!, { defval: null });
      }
      return {
        name: `${baseName(files[0]!.name)}.json`,
        blob: new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }),
      };
    },
  },
  {
    id: "json-ke-xlsx",
    name: "JSON ke Excel",
    desc: "Array objek JSON jadi workbook .xlsx beneran (multi-sheet kalau per key).",
    cat: "excel",
    icon: SquareFunction,
    accept: ".json",
    exts: ["json"],
    fileLabel: "file JSON",
    cta: "Konversi ke XLSX",
    run: async (files) => {
      const XLSX = await import("xlsx");
      let data: unknown;
      try {
        data = JSON.parse(await files[0]!.text());
      } catch {
        throw new Error(`"${files[0]!.name}" bukan JSON valid — cek filenya dulu ya.`);
      }
      const wb = XLSX.utils.book_new();
      const addSheet = (name: string, rows: unknown[]) => {
        const ws = XLSX.utils.json_to_sheet(Array.isArray(rows) ? rows : [rows]);
        XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
      };
      if (Array.isArray(data)) {
        addSheet("Data", data);
      } else if (data && typeof data === "object") {
        const entries = Object.entries(data as Record<string, unknown>);
        const allArrays = entries.length > 0 && entries.every(([, v]) => Array.isArray(v));
        if (allArrays) {
          for (const [k, v] of entries) addSheet(k, v as unknown[]);
        } else {
          addSheet("Data", [data]);
        }
      } else {
        throw new Error("Isi JSON-nya bukan array atau objek — nggak bisa jadi tabel.");
      }
      const bytes = XLSX.write(wb, { type: "array", bookType: "xlsx" });
      return {
        name: `${baseName(files[0]!.name)}.xlsx`,
        blob: new Blob([bytes as unknown as BlobPart], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
      };
    },
  },

  // ---- scan dokumen (ala CamScanner) ----
  {
    id: "scan-dokumen",
    name: "Scan Dokumen",
    desc: "Foto dokumen atau papan tulis: ukuran & rasio foto tetap (nggak dipotong), latar di luar kertas diputihkan, glare dibuang, preview dulu sebelum download.",
    cat: "gambar",
    icon: FileScan,
    accept: ".jpg,.jpeg,.png,.webp,.heic",
    exts: ["jpg", "jpeg", "png", "webp", "heic"],
    fileLabel: "foto dokumen",
    multiple: true,
    camera: true,
    maxSizeMB: 40,
    cancellable: true,
    opts: [
      {
        key: "format",
        label: "Hasil",
        type: "select",
        def: "pdf",
        options: [
          { value: "pdf", label: "PDF (multi-halaman)" },
          { value: "jpg", label: "JPG per foto" },
        ],
        hint: "PDF kumpulin semua foto jadi satu dokumen.",
      },
      {
        key: "quality",
        label: "Kualitas JPEG",
        type: "range",
        def: "80",
        min: 50,
        max: 95,
        step: 5,
        hint: "Default 80 tajam; turunkan cuma kalau butuh file lebih kecil.",
      },
    ],
    cta: "Scan jadi dokumen",
    run: async (files, opts, onProgress, signal) => {
      const { scanFiles } = await import("@/lib/scan");
      return scanFiles(files, opts, onProgress, signal);
    },
  },
];