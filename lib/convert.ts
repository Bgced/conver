// language: TypeScript, file: lib/convert.ts, runtime: browser (client-side only)
// deps: pdfjs-dist@6.5.438 (worker /pdf.worker.min.mjs), pdf-lib@1.17.1,
//       xlsx@0.18.5 (SheetJS), docx@9.x, mammoth@1.x (browser build via "browser" field), marked, html2canvas@1.4.1
//
// Gotcha pdfjs-dist: wajib set GlobalWorkerOptions.workerSrc sebelum getDocument.
// Gotcha pdfjs-dist v6: render() WAJIB nerima {canvas, canvasContext, viewport} (canvas bukan opsional),
//                       dan PDFDocumentProxy ga punya destroy() -> destroy lewat loading task.
// Gotcha pdfjs-dist: tanpa standardFontDataUrl, PDF ber-font standar fetch font nggak ada. File: /standard_fonts/.
// Gotcha pdf-lib: embedJpg/embedPng baca signature byte; teks pake StandardFonts cuma WinAnsi (Latin-1),
//                 karakter di luar itu bikin throw -> di-winAnsi() diganti "?".
// Gotcha html2canvas: elemen di luar viewport (left:-12000px) tetap ke-render karena dia nge-clone DOM.
//                     Naikin scale=2 biar teks PDF hasil slice ga blur.
// Gotcha mammoth: pakai convertToHtml({arrayBuffer}) di browser (build browser aktif lewat field "browser" di package.json).
// Gotcha xlsx/SheetJS: read type "string" buat CSV, type "arraybuffer" buat XLSX file.

import * as pdfjs from "pdfjs-dist";
import {
  PDFDocument as LibPDFDocument,
  StandardFonts,
  degrees,
  rgb,
} from "pdf-lib";
import type { PDFDocument } from "pdf-lib";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph } from "docx";
import mammoth from "mammoth";
import { marked } from "marked";
import html2canvas from "html2canvas";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

const PDFJS_OPTIONS = { standardFontDataUrl: "/standard_fonts/" } as const;

export type ImageFormat = "jpg" | "png" | "webp";
export type ProgressFn = (done: number, total: number) => void;

export interface OutFile {
  name: string;
  blob: Blob;
  /** Opsional: gambar preview (JPEG per halaman) buat ditampilkan sebelum
   *  download, dipakai scan dokumen ala CamScanner. */
  previews?: Blob[];
}

export const fail: (msg: string) => never = (msg) => {
  throw new Error(msg);
};

export function baseName(name: string): string {
  return name.replace(/\.[^.]+$/, "") || "file";
}

function ext(name: string): string {
  const m = name.match(/\.([^.]+)$/);
  return m ? m[1].toLowerCase() : "";
}

/** Validasi ekstensi ketat (MIME browser suka kosong, jadi jangan ngandelin MIME). */
export function validateExt(file: File, exts: string[], label: string): string | null {
  return exts.includes(ext(file.name))
    ? null
    : `"${file.name}" bukan file ${label}.`;
}

const toBlob = (u8: Uint8Array, type: string): Blob =>
  new Blob([u8 as unknown as BlobPart], { type });

const blobFrom = (canvas: HTMLCanvasElement, mime: string, q?: number): Promise<Blob> =>
  new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal nge-encode gambar."))),
      mime,
      q
    )
  );

const MIME: Record<ImageFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** Karakter di luar Latin-1 bikin font standar pdf-lib throw; ganti "?" (aman buat nomor/watermark). */
const winAnsi = (s: string): string => s.replace(/[^\x00-\xff]/g, "?");

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ────────────────────────────── pdfjs (baca PDF) ──────────────────────────────

async function loadDoc(file: File) {
  const data = new Uint8Array(await file.arrayBuffer());
  try {
    const task = pdfjs.getDocument({ data, ...PDFJS_OPTIONS });
    return { doc: await task.promise, task };
  } catch {
    return fail(`"${file.name}" kemungkinan rusak atau bukan PDF yang valid.`);
  }
}

/** PDF -> gambar per halaman (jpg/png/webp), scale bebas. */
export async function pdfToImages(
  file: File,
  format: ImageFormat,
  scale: number,
  onProgress?: ProgressFn
): Promise<OutFile[]> {
  const { doc, task } = await loadDoc(file);
  const out: OutFile[] = [];
  const base = baseName(file.name);
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) fail("Browser ini nggak nyediain canvas 2d buat render.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const blob = await blobFrom(canvas, MIME[format], format === "jpg" ? 0.92 : undefined);
      out.push({ name: `${base}-hal-${i}.${format}`, blob });
      page.cleanup();
      onProgress?.(i, doc.numPages);
    }
  } finally {
    await task.destroy();
  }
  return out;
}

/** PDF -> teks polos per halaman. */
export async function pdfToText(file: File): Promise<OutFile> {
  const pages = await pdfPageLines(file);
  const text = pages
    .map((lines, i) => `--- Halaman ${i + 1} ---\n${lines.join("\n")}`)
    .join("\n\n");
  if (!text.replace(/--- Halaman \d+ ---\n/g, "").trim())
    fail("PDF ini nggak punya teks yang bisa diambil (isinya gambar semua).");
  return { name: `${baseName(file.name)}-teks.txt`, blob: new Blob([text], { type: "text/plain;charset=utf-8" }) };
}

/** Ambil teks tiap halaman sebagai array baris (dipakai pdf->txt/docx/xlsx). */
async function pdfPageLines(file: File): Promise<string[][]> {
  const { doc, task } = await loadDoc(file);
  const pages: string[][] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let line = "";
      for (const item of content.items) {
        if ("str" in item) {
          line += item.str;
          if (item.hasEOL) {
            lines.push(line);
            line = "";
          }
        }
      }
      if (line) lines.push(line);
      pages.push(lines);
      page.cleanup();
    }
  } finally {
    await task.destroy();
  }
  return pages;
}

/** PDF -> HTML: tiap halaman jadi section, teks diposisikan pakai koordinat asli. */
export async function pdfToHtml(file: File): Promise<OutFile> {
  const { doc, task } = await loadDoc(file);
  const parts: string[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      let body = "";
      for (const item of content.items) {
        if (!("str" in item) || !item.str) continue;
        const t = item.transform;
        const fs = Math.max(4, Math.abs(t[3]));
        const left = t[4];
        const top = vp.height - t[5] - fs;
        body += `<span style="position:absolute;left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;font-size:${fs.toFixed(1)}px;white-space:pre">${esc(item.str)}</span>`;
      }
      parts.push(
        `<section class="hal" style="width:${vp.width.toFixed(0)}px;height:${vp.height.toFixed(0)}px">${body}</section>`
      );
      page.cleanup();
    }
  } finally {
    await task.destroy();
  }
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(baseName(file.name))}</title>
<style>body{font-family:Arial,Helvetica,sans-serif;margin:0;background:#f1f5f9}
.hal{position:relative;background:#fff;margin:16px auto;box-shadow:0 1px 4px rgba(0,0,0,.15);overflow:hidden}
.hal span{position:absolute;color:#111}</style></head><body>${parts.join("\n")}</body></html>`;
  return { name: `${baseName(file.name)}.html`, blob: new Blob([html], { type: "text/html;charset=utf-8" }) };
}

/** PDF -> DOCX (pakai docx lib, teks per baris). */
export async function pdfToDocx(file: File): Promise<OutFile> {
  const pages = await pdfPageLines(file);
  const children: Paragraph[] = [];
  pages.forEach((lines, i) => {
    if (i > 0) children.push(new Paragraph({ children: [] }));
    for (const l of lines) children.push(new Paragraph({ text: l }));
  });
  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  return { name: `${baseName(file.name)}.docx`, blob };
}

/** PDF -> XLSX: 1 sheet per halaman, token jadi kolom. */
export async function pdfToXlsx(file: File): Promise<OutFile> {
  const pages = await pdfPageLines(file);
  const wb = XLSX.utils.book_new();
  pages.forEach((lines, i) => {
    const rows = lines.map((l) => l.trim().split(/\s+/).filter(Boolean));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), `Hal ${i + 1}`.slice(0, 31));
  });
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return {
    name: `${baseName(file.name)}.xlsx`,
    blob: new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
  };
}

// ────────────────────────────── pdf-lib (tulis/ubah PDF) ──────────────────────────────

async function loadLib(file: File, what: string): Promise<PDFDocument> {
  try {
    return await LibPDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  } catch {
    return fail(`"${file.name}" gagal dibuka saat ${what}. File rusak atau password-nya bukan cuma kunci editing.`);
  }
}

const saveOut = async (pdf: PDFDocument, name: string): Promise<OutFile> => ({
  name,
  blob: toBlob(await pdf.save(), "application/pdf"),
});

/** Parse spek halaman "1-3,5,7-9" -> array grup index 0-based. */
function parseRanges(spec: string, total: number): number[][] {
  const groups: number[][] = [];
  for (const part of spec.split(",")) {
    const s = part.trim();
    if (!s) continue;
    const m = s.match(/^(\d+)\s*-\s*(\d+)$/);
    let a: number, b: number;
    if (m) {
      a = +m[1];
      b = +m[2];
    } else if (/^\d+$/.test(s)) {
      a = b = +s;
    } else {
      fail(`Format halaman "${s}" salah. Contoh: 1-3,5,7-9`);
    }
    if (a < 1 || b > total || a > b)
      fail(`Halaman "${s}" di luar jumlah halaman file ini (${total}).`);
    const idx: number[] = [];
    for (let i = a; i <= b; i++) idx.push(i - 1);
    groups.push(idx);
  }
  if (groups.length === 0) fail("Belum ada halaman yang ditulis di kolom halaman.");
  return groups;
}

export async function mergePdfs(files: File[]): Promise<OutFile> {
  if (files.length < 2) fail("Gabung PDF butuh minimal 2 file.");
  const out = await LibPDFDocument.create();
  for (const f of files) {
    const src = await loadLib(f, "digabung");
    const pages = await out.copyPages(src, src.getPageIndices());
    for (const p of pages) out.addPage(p);
  }
  return saveOut(out, "gabungan-ilikepdf.pdf");
}

export async function splitPdf(file: File, spec: string): Promise<OutFile[]> {
  const src = await loadLib(file, "dipotong");
  const groups = parseRanges(spec, src.getPageCount());
  const out: OutFile[] = [];
  for (const [gi, idx] of groups.entries()) {
    const doc = await LibPDFDocument.create();
    const pages = await doc.copyPages(src, idx);
    for (const p of pages) doc.addPage(p);
    out.push(await saveOut(doc, `${baseName(file.name)}-bagian-${gi + 1}.pdf`));
  }
  return out;
}

export async function removePages(file: File, spec: string): Promise<OutFile> {
  const src = await loadLib(file, "dihapus halamannya");
  const total = src.getPageCount();
  const hapus = new Set(parseRanges(spec, total).flat());
  const sisa = [...Array(total).keys()].filter((i) => !hapus.has(i));
  if (sisa.length === 0) fail("Semua halaman kena hapus, sisanya nggak ada.");
  const doc = await LibPDFDocument.create();
  const pages = await doc.copyPages(src, sisa);
  for (const p of pages) doc.addPage(p);
  return saveOut(doc, `${baseName(file.name)}-tanpa-halaman.pdf`);
}

export async function extractPages(file: File, spec: string): Promise<OutFile> {
  const src = await loadLib(file, "diekstrak");
  const idx = parseRanges(spec, src.getPageCount()).flat();
  const doc = await LibPDFDocument.create();
  const pages = await doc.copyPages(src, idx);
  for (const p of pages) doc.addPage(p);
  return saveOut(doc, `${baseName(file.name)}-ekstrak.pdf`);
}

export async function reorderPdf(file: File, spec: string): Promise<OutFile> {
  const src = await loadLib(file, "diurutin ulang");
  const total = src.getPageCount();
  const order = spec.split(",").map((s) => parseInt(s.trim(), 10));
  if (order.some((n) => isNaN(n) || n < 1 || n > total))
    fail(`Urutan harus angka 1-${total}, dipisah koma.`);
  if (new Set(order).size !== order.length) fail("Ada nomor halaman yang dobel di urutan.");
  const doc = await LibPDFDocument.create();
  const pages = await doc.copyPages(src, order.map((n) => n - 1));
  for (const p of pages) doc.addPage(p);
  return saveOut(doc, `${baseName(file.name)}-terurut.pdf`);
}

export async function rotatePdf(file: File, deg: number): Promise<OutFile> {
  const doc = await loadLib(file, "diputar");
  for (const p of doc.getPages()) {
    const cur = p.getRotation().angle;
    p.setRotation(degrees((cur + deg) % 360));
  }
  return saveOut(doc, `${baseName(file.name)}-putar-${deg}.pdf`);
}

export async function cropPdf(
  file: File,
  o: { left: number; top: number; right: number; bottom: number }
): Promise<OutFile> {
  const doc = await loadLib(file, "dicrop");
  for (const p of doc.getPages()) {
    const { width: pw, height: ph } = p.getSize();
    const x = (pw * o.left) / 100;
    const y = (ph * o.bottom) / 100;
    const w = pw * (1 - (o.left + o.right) / 100);
    const h = ph * (1 - (o.top + o.bottom) / 100);
    if (w < 40 || h < 40) fail("Sisa area kecil banget, kurangi nilai crop-nya.");
    p.setCropBox(x, y, w, h);
  }
  return saveOut(doc, `${baseName(file.name)}-crop.pdf`);
}

export async function addPageNumbers(file: File, start: number, template: string): Promise<OutFile> {
  const doc = await loadLib(file, "dikasih nomor");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const label = winAnsi(template.replace("{n}", String(start + i)));
    const w = font.widthOfTextAtSize(label, 10);
    p.drawText(label, { x: (p.getSize().width - w) / 2, y: 22, size: 10, font, color: rgb(0.2, 0.2, 0.2) });
  });
  return saveOut(doc, `${baseName(file.name)}-bernomor.pdf`);
}

export async function watermarkPdf(
  file: File,
  text: string,
  angle: number,
  opacity: number
): Promise<OutFile> {
  if (!text.trim()) fail("Teks watermark kosong.");
  const doc = await loadLib(file, "dikasih watermark");
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const plain = winAnsi(text);
  for (const p of doc.getPages()) {
    const { width: pw, height: ph } = p.getSize();
    const at10 = font.widthOfTextAtSize(plain, 10);
    const size = Math.min(72, Math.max(12, (pw * 0.75) / (at10 / 10)));
    const w = font.widthOfTextAtSize(plain, size);
    p.drawText(plain, {
      x: pw / 2 - w / 2,
      y: ph / 2 - size / 2,
      size,
      font,
      color: rgb(0.35, 0.35, 0.35),
      opacity: opacity / 100,
      rotate: degrees(angle),
    });
  }
  return saveOut(doc, `${baseName(file.name)}-watermark.pdf`);
}

export async function setPdfMetadata(
  file: File,
  o: { title: string; author: string; subject: string; keywords: string }
): Promise<OutFile> {
  const doc = await loadLib(file, "metadata-nya diganti");
  if (o.title) doc.setTitle(o.title);
  if (o.author) doc.setAuthor(o.author);
  if (o.subject) doc.setSubject(o.subject);
  if (o.keywords) doc.setKeywords(o.keywords.split(",").map((k) => k.trim()).filter(Boolean));
  doc.setProducer("iLikePDF");
  doc.setModificationDate(new Date());
  return saveOut(doc, `${baseName(file.name)}-metadata.pdf`);
}

export async function flattenPdf(file: File): Promise<OutFile> {
  const doc = await loadLib(file, "diflatten");
  try {
    doc.getForm().flatten();
  } catch {
    fail("PDF ini punya form yang gagal diflatten.");
  }
  return saveOut(doc, `${baseName(file.name)}-flatten.pdf`);
}

/** Kompres: re-save pakai object stream + buang incremental garbage. Jujur: hasil tergantung isi file. */
export async function optimizePdf(file: File): Promise<OutFile> {
  const doc = await loadLib(file, "dikompres");
  const bytes = await doc.save({ useObjectStreams: true });
  return { name: `${baseName(file.name)}-kompres.pdf`, blob: toBlob(bytes, "application/pdf") };
}

/** Buka kunci: PDF yang dikunci kumulatif (owner password) bisa di-save ulang tanpa restriksi. */
export async function unlockPdf(file: File): Promise<OutFile> {
  const doc = await loadLib(file, "dibuka kuncinya");
  return saveOut(doc, `${baseName(file.name)}-terbuka.pdf`);
}

/** Gambar (JPG/PNG/WebP) -> PDF: ukuran halaman ngikutin ukuran gambar. */
export async function imagesToPdf(files: File[]): Promise<OutFile> {
  if (files.length === 0) fail("Belum ada gambar yang dipilih.");
  const pdf = await LibPDFDocument.create();
  for (const f of files) {
    const e = ext(f.name);
    let bytes: Uint8Array;
    if (e === "jpg" || e === "jpeg" || e === "png") {
      bytes = new Uint8Array(await f.arrayBuffer());
    } else if (e === "webp") {
      let bmp: ImageBitmap;
      try {
        bmp = await createImageBitmap(f);
      } catch {
        return fail(`"${f.name}" nggak bisa dibaca browser ini sebagai gambar.`);
      }
      const png = await drawToBlob(bmp, bmp.width, bmp.height, "png");
      bmp.close();
      bytes = new Uint8Array(await png.arrayBuffer());
    } else {
      return fail(`"${f.name}" bukan gambar JPG/PNG/WebP.`);
    }
    try {
      const img = e === "jpg" || e === "jpeg" ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes);
      const page = pdf.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    } catch {
      return fail(`"${f.name}" bukan gambar JPG/PNG yang valid (bytenya rusak).`);
    }
  }
  return saveOut(pdf, "gambar-ilikepdf.pdf");
}

// ────────────────────────────── html2canvas (teks/konten -> PDF) ──────────────────────────────

/* Styling halaman PDF output: kertas hangat (bukan putih polos), judul gold + garis gold,
   tabel netral, blokquote gold. Hex solid semua karena html2canvas nggak render color-mix/gradient.
   Merah/ungu/pink sengaja nggak dipakai lagi: output PDF ikut identitas kuningan. */
const RENDER_CSS = `
h1{font-size:26px;margin:0 0 14px;color:#a16207;border-bottom:3px solid #ca8a04;padding-bottom:8px}
h2{font-size:20px;margin:22px 0 8px;color:#9a6a10}
h3{font-size:16px;margin:18px 0 6px;color:#166534}
p{margin:0 0 10px}
a{color:#a16207;text-decoration:underline}
ul,ol{margin:0 0 10px;padding-left:22px}
li{margin:0 0 4px}
pre{background:#faf6ec;border:1px solid #e3d9bf;padding:12px;border-radius:8px;white-space:pre-wrap;word-break:break-word;font-family:Consolas,Menlo,monospace;font-size:12px}
code{font-family:Consolas,Menlo,monospace;background:#faf6ec;color:#7c5a06;padding:1px 4px;border-radius:4px;font-size:12px}
table{border-collapse:collapse;width:100%;margin:0 0 12px;font-size:12px}
th,td{border:1px solid #dcd0b6;padding:6px 8px;text-align:left}
th{background:#f3ecd9;color:#5c4a12}
blockquote{border-left:4px solid #ca8a04;background:#faf6ec;margin:0 0 10px;padding:6px 0 6px 12px;color:#6b5d2a}
hr{border:none;border-top:2px solid #e3d9bf;margin:16px 0}
`;

/** Render HTML apa pun jadi PDF A4 (potong kanvas per halaman). Ini pipeline buat txt/md/html/csv/json/xlsx/docx. */
export async function htmlToPdf(outName: string, inner: string): Promise<OutFile> {
  const wrap = document.createElement("div");
  wrap.setAttribute("data-conver", "render");
  wrap.style.cssText =
    "position:absolute;left:-12000px;top:0;width:794px;box-sizing:border-box;padding:56px 64px;background:#fff7ed;border-left:7px solid #a16207;color:#111;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.65";
  // pita gold full-lebar di atas halaman pertama (margin negatif tembus padding)
  wrap.innerHTML =
    `<style>${RENDER_CSS}</style>` +
    `<div style="margin:-56px -64px 24px -64px;height:16px;background:#a16207"></div>` +
    `<div style="margin:0;font-size:11px;font-weight:bold;color:#7c5a06;letter-spacing:2px;text-transform:uppercase">iLikePDF</div>` +
    inner;
  document.body.appendChild(wrap);
  try {
    const canvas: HTMLCanvasElement = await html2canvas(wrap, { scale: 2, backgroundColor: "#fff7ed", logging: false });
    return await canvasToPdf(canvas, outName);
  } catch {
    return fail("Gagal nge-render konten jadi gambar buat PDF.");
  } finally {
    wrap.remove();
  }
}

async function canvasToPdf(canvas: HTMLCanvasElement, name: string): Promise<OutFile> {
  const pdf = await LibPDFDocument.create();
  const PW = 595.28;
  const PH = 841.89;
  const pageH = Math.round((canvas.width * PH) / PW);
  for (let y = 0; y < canvas.height; y += pageH) {
    const h = Math.min(pageH, canvas.height - y);
    const pc = document.createElement("canvas");
    pc.width = canvas.width;
    pc.height = pageH;
    const ctx = pc.getContext("2d");
    if (!ctx) fail("Browser ini nggak nyediain canvas 2d.");
    ctx.fillStyle = "#fff7ed";
    ctx.fillRect(0, 0, pc.width, pc.height);
    ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
    const blob = await blobFrom(pc, "image/jpeg", 0.92);
    const jpg = await pdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    const page = pdf.addPage([PW, PH]);
    page.drawImage(jpg, { x: 0, y: 0, width: PW, height: PH });
  }
  return { name, blob: toBlob(await pdf.save(), "application/pdf") };
}

async function fileText(f: File): Promise<string> {
  return await f.text();
}

const stripBody = (html: string): string => {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return m ? m[1] : html;
};

export async function txtToPdf(file: File): Promise<OutFile> {
  const t = await fileText(file);
  return htmlToPdf(`${baseName(file.name)}.pdf`, `<h1>${esc(baseName(file.name))}</h1><pre>${esc(t)}</pre>`);
}

export async function mdToPdf(file: File): Promise<OutFile> {
  const md = await fileText(file);
  const html = await marked.parse(md);
  return htmlToPdf(`${baseName(file.name)}.pdf`, html);
}

export async function htmlFileToPdf(file: File): Promise<OutFile> {
  const html = await fileText(file);
  return htmlToPdf(`${baseName(file.name)}.pdf`, stripBody(html));
}

export async function csvToPdf(file: File): Promise<OutFile> {
  const str = await fileText(file);
  const wb = XLSX.read(str, { type: "string" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const table = XLSX.utils.sheet_to_html(ws);
  return htmlToPdf(`${baseName(file.name)}.pdf`, `<h1>${esc(baseName(file.name))}</h1>${table}`);
}

export async function jsonToPdf(file: File): Promise<OutFile> {
  let pretty: string;
  try {
    pretty = JSON.stringify(JSON.parse(await fileText(file)), null, 2);
  } catch {
    return fail(`"${file.name}" bukan JSON yang valid.`);
  }
  return htmlToPdf(`${baseName(file.name)}.pdf`, `<h1>${esc(baseName(file.name))}</h1><pre>${esc(pretty)}</pre>`);
}

export async function xlsxToPdf(file: File): Promise<OutFile> {
  const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
  const sections = wb.SheetNames.map(
    (n) => `<h2>${esc(n)}</h2>${XLSX.utils.sheet_to_html(wb.Sheets[n])}`
  );
  return htmlToPdf(`${baseName(file.name)}.pdf`, `<h1>${esc(baseName(file.name))}</h1>${sections.join("\n")}`);
}

export async function wordToPdf(file: File): Promise<OutFile> {
  let html: string;
  try {
    const res = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    html = res.value;
  } catch {
    return fail(`"${file.name}" gagal dibaca. Format .doc lama belum didukung, pakai .docx.`);
  }
  return htmlToPdf(`${baseName(file.name)}.pdf`, html);
}

// ────────────────────────────── SheetJS (csv/xlsx/json) ──────────────────────────────

export async function csvToJson(file: File): Promise<OutFile> {
  const wb = XLSX.read(await fileText(file), { type: "string" });
  const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
  return { name: `${baseName(file.name)}.json`, blob: new Blob([JSON.stringify(json, null, 2)], { type: "application/json" }) };
}

export async function jsonToCsv(file: File): Promise<OutFile> {
  let data: unknown;
  try {
    data = JSON.parse(await fileText(file));
  } catch {
    return fail(`"${file.name}" bukan JSON yang valid.`);
  }
  const rows = Array.isArray(data) ? data : [data];
  if (typeof rows[0] !== "object" || rows[0] === null)
    fail("JSON-nya bukan objek/baris, jadi buat CSV nggak bisa.");
  const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(rows as Record<string, unknown>[]));
  return { name: `${baseName(file.name)}.csv`, blob: new Blob([csv], { type: "text/csv;charset=utf-8" }) };
}

export async function csvToXlsx(file: File): Promise<OutFile> {
  const wb = XLSX.read(await fileText(file), { type: "string" });
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return {
    name: `${baseName(file.name)}.xlsx`,
    blob: new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
  };
}

export async function xlsxToCsv(file: File): Promise<OutFile[]> {
  const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
  return wb.SheetNames.map((n) => {
    const csv = XLSX.utils.sheet_to_csv(wb.Sheets[n]);
    const suffix = wb.SheetNames.length > 1 ? `-${n}` : "";
    return { name: `${baseName(file.name)}${suffix}.csv`, blob: new Blob([csv], { type: "text/csv;charset=utf-8" }) };
  });
}

// ────────────────────────────── gambar (canvas) ──────────────────────────────

async function drawToBlob(
  src: CanvasImageSource,
  w: number,
  h: number,
  target: ImageFormat,
  quality?: number
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) fail("Browser ini nggak nyediain canvas 2d.");
  if (target === "jpg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(src, 0, 0, w, h);
  return blobFrom(canvas, MIME[target], quality);
}

/** Konversi format gambar (jpg/png/webp) lewat canvas decode+re-encode. */
export async function convertImage(files: File[], target: ImageFormat, quality: number): Promise<OutFile[]> {
  const out: OutFile[] = [];
  for (const f of files) {
    let bmp: ImageBitmap;
    try {
      bmp = await createImageBitmap(f);
    } catch {
      return fail(`"${f.name}" nggak bisa dibaca browser ini sebagai gambar.`);
    }
    const blob = await drawToBlob(bmp, bmp.width, bmp.height, target, quality);
    bmp.close();
    out.push({ name: `${baseName(f.name)}.${target}`, blob });
  }
  return out;
}

export async function compressImage(files: File[], quality: number): Promise<OutFile[]> {
  const out: OutFile[] = [];
  for (const f of files) {
    const e = ext(f.name);
    const target: ImageFormat = e === "png" ? "png" : e === "webp" ? "webp" : "jpg";
    let bmp: ImageBitmap;
    try {
      bmp = await createImageBitmap(f);
    } catch {
      return fail(`"${f.name}" nggak bisa dibaca browser ini sebagai gambar.`);
    }
    const blob = await drawToBlob(bmp, bmp.width, bmp.height, target, quality / 100);
    bmp.close();
    out.push({ name: `${baseName(f.name)}-kecil.${target}`, blob });
  }
  return out;
}

export async function resizeImage(files: File[], width: number): Promise<OutFile[]> {
  if (width < 16 || width > 8000) fail("Lebar harus antara 16 sampai 8000 px.");
  const out: OutFile[] = [];
  for (const f of files) {
    const e = ext(f.name);
    const target: ImageFormat = e === "png" ? "png" : e === "webp" ? "webp" : "jpg";
    let bmp: ImageBitmap;
    try {
      bmp = await createImageBitmap(f);
    } catch {
      return fail(`"${f.name}" nggak bisa dibaca browser ini sebagai gambar.`);
    }
    const h = Math.max(1, Math.round((bmp.height * width) / bmp.width));
    const blob = await drawToBlob(bmp, width, h, target, target === "jpg" ? 0.92 : undefined);
    bmp.close();
    out.push({ name: `${baseName(f.name)}-${width}px.${target}`, blob });
  }
  return out;
}

/** SVG -> raster: SVG di-load sebagai Image dari object URL, lalu digambar ke canvas. */
export async function svgToRaster(files: File[], target: ImageFormat): Promise<OutFile[]> {
  const out: OutFile[] = [];
  for (const f of files) {
    const url = URL.createObjectURL(new Blob([await f.text()], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const w = img.naturalWidth || 1200;
      const h = img.naturalHeight || 1200;
      const blob = await drawToBlob(img, w, h, target, 0.95);
      out.push({ name: `${baseName(f.name)}.${target}`, blob });
    } catch {
      return fail(`"${f.name}" SVG-nya gagal di-render (format rusak?).`);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return out;
}

// ────────────────────────────── tool tambahan (paritas fitur) ──────────────────────────────
// Lindungi PDF (AES-256), grayscale PDF, gambar/HEIC -> PDF, SVG -> PDF, dan
// "Semua ke PDF" (PDF + gambar + dokumen dijadikan satu PDF).
// Semua pakai helper di atas (loadDoc/loadLib/blobFrom/drawToBlob/saveOut) biar
// pesan error & pola nama hasil sama dengan tool lain.

export type PageSizeKey = "original" | "a4" | "letter";

/** Ukuran halaman tetap dalam poin PDF (1pt = 1/72 inci). */
const PAGE_PT: Record<"a4" | "letter", [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

/** "a4" | "letter" -> ukuran tetap; selain itu = ukuran asli gambar. */
export function parsePageSize(raw: string | undefined): PageSizeKey {
  return raw === "a4" || raw === "letter" ? raw : "original";
}

/** Margin (px) -> poin PDF, dibatasi 0..120 biar nggak makan seluruh halaman. */
export function parseMarginPt(raw: string | undefined): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 120 ? n : 0;
}

/** Opsi DPI (72/108/144) -> faktor skala render pdfjs. */
export function parseDpiScale(raw: string | undefined): number {
  const n = Number(raw);
  return n === 108 ? 1.5 : n === 144 ? 2 : 1;
}

export interface PageOpts {
  pageSize: PageSizeKey;
  /** margin dalam poin */
  margin: number;
  /** kualitas JPEG 1..100 */
  quality: number;
}

/* --- 1. Lindungi PDF (password, AES-256) --- */
export async function protectPdf(
  file: File,
  o: { open: string; owner: string; perm: string },
  signal?: AbortSignal,
): Promise<OutFile> {
  const open = (o.open ?? "").trim();
  const owner = (o.owner ?? "").trim();
  if (!open && !owner)
    fail("Isi minimal satu password ya: password buka atau password pemilik.");
  if (open && open.length < 4)
    fail("Password buka kependekan, minimal 4 karakter.");
  if (signal?.aborted) fail("Dibatalin deh. Hasil yang udah jadi gak disimpen.");

  let mod: typeof import("@cantoo/pdf-lib");
  try {
    mod = await import("@cantoo/pdf-lib");
  } catch {
    return fail("Library kunci PDF gagal dimuat. Coba refresh halaman ya.");
  }

  const ketat = o.perm === "ketat";
  const tanpaSalin = o.perm !== "penuh";
  const permissions = {
    printing: ketat ? (false as const) : ("highResolution" as const),
    modifying: !ketat,
    copying: !tanpaSalin,
    annotating: !ketat,
    fillingForms: !ketat,
    contentAccessibility: true,
    documentAssembly: !ketat,
  };

  let doc: import("@cantoo/pdf-lib").PDFDocument;
  try {
    doc = await mod.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  } catch {
    return fail(`"${file.name}" gagal dibuka. File kemungkinan rusak atau bukan PDF valid.`);
  }

  doc.encrypt({
    userPassword: open || undefined,
    ownerPassword: owner || open || undefined,
    permissions,
  });
  const bytes = await doc.save();
  return { name: `${baseName(file.name)}-terkunci.pdf`, blob: toBlob(bytes, "application/pdf") };
}

/* --- 2. Grayscale PDF (render tiap halaman jadi JPEG abu-abu) --- */
export async function grayscalePdf(
  file: File,
  quality: number,
  scale: number,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile> {
  const { doc, task } = await loadDoc(file);
  const pdf = await LibPDFDocument.create();
  const q = Math.min(100, Math.max(1, quality));
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      if (signal?.aborted) fail("Dibatalin deh. Hasil yang udah jadi gak disimpen.");
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) fail("Browser ini nggak nyediain canvas 2d buat render.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;

      // Abu-abu: luminance (0.299 R + 0.587 G + 0.114 B), loop per pixel.
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = img.data;
      for (let p = 0; p < d.length; p += 4) {
        const g = (0.299 * d[p]! + 0.587 * d[p + 1]! + 0.114 * d[p + 2]!) | 0;
        d[p] = g;
        d[p + 1] = g;
        d[p + 2] = g;
      }
      ctx.putImageData(img, 0, 0);

      const blob = await blobFrom(canvas, "image/jpeg", q / 100);
      const jpg = await pdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const vp1 = page.getViewport({ scale: 1 });
      const out = pdf.addPage([vp1.width, vp1.height]);
      out.drawImage(jpg, { x: 0, y: 0, width: vp1.width, height: vp1.height });
      page.cleanup();
      onProgress?.(i, doc.numPages);
    }
  } finally {
    await task.destroy();
  }
  return saveOut(pdf, `${baseName(file.name)}-grayscale.pdf`);
}

/* --- 3. Gambar apa pun -> halaman PDF --- */

/** Byte gambar siap di-embed: jpg/png dipakai apa adanya, sisanya di-render ke JPEG. */
async function rasterForPdf(f: File, quality: number): Promise<{ bytes: Uint8Array; kind: "jpg" | "png" }> {
  const e = ext(f.name);
  const raw = new Uint8Array(await f.arrayBuffer());
  if (e === "jpg" || e === "jpeg") return { bytes: raw, kind: "jpg" };
  if (e === "png") return { bytes: raw, kind: "png" };

  const q = Math.min(100, Math.max(1, quality)) / 100;
  if (e === "svg") {
    const url = URL.createObjectURL(new Blob([await f.text()], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const w = img.naturalWidth || 1200;
      const h = img.naturalHeight || 1200;
      const blob = await drawToBlob(img, w, h, "jpg", q);
      return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: "jpg" };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // HEIC / AVIF / WebP / TIFF / ICO / BMP / GIF: decode lewat modul gambar (lazy).
  const [{ detectImageKind }, { decodeToBitmap, closeBitmap }] = await Promise.all([
    import("./image/magic"),
    import("./image/decode"),
  ]);
  const kind = detectImageKind(raw);
  if (!kind) throw new Error("bukan gambar yang valid");
  const bmp = await decodeToBitmap({ bytes: raw, kind, source: f, name: f.name });
  try {
    const blob = await drawToBlob(bmp, bmp.width, bmp.height, "jpg", q);
    return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: "jpg" };
  } finally {
    closeBitmap(bmp);
  }
}

/** Satu file gambar jadi satu halaman PDF (ukuran asli atau A4/Letter + margin). */
async function addImagePage(pdf: PDFDocument, f: File, o: PageOpts): Promise<void> {
  let r: { bytes: Uint8Array; kind: "jpg" | "png" };
  try {
    r = await rasterForPdf(f, o.quality);
  } catch (err) {
    const why = err instanceof Error ? err.message : String(err);
    return fail(`"${f.name}" gagal dibaca sebagai gambar (${why}).`);
  }
  const img = r.kind === "jpg" ? await pdf.embedJpg(r.bytes) : await pdf.embedPng(r.bytes);
  const iw = img.width;
  const ih = img.height;

  if (o.pageSize === "original") {
    const page = pdf.addPage([iw, ih]);
    page.drawImage(img, { x: 0, y: 0, width: iw, height: ih });
    return;
  }

  const [bw, bh] = PAGE_PT[o.pageSize];
  // Foto lebar otomatis dapat halaman landscape (jadi "diputar" sendiri).
  const [pw, ph] = iw > ih ? [bh, bw] : [bw, bh];
  const m = Math.min(o.margin, Math.min(pw, ph) / 4);
  const scale = Math.min((pw - 2 * m) / iw, (ph - 2 * m) / ih);
  const w = iw * scale;
  const h = ih * scale;
  const page = pdf.addPage([pw, ph]);
  page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
}

/** Gambar (termasuk HEIC/AVIF/SVG) -> satu PDF, satu gambar satu halaman. */
export async function imagesToPdfEx(
  files: File[],
  o: PageOpts,
  outName: string,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile> {
  if (files.length === 0) fail("Belum ada gambar yang dipilih.");
  const pdf = await LibPDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    if (signal?.aborted) fail("Dibatalin deh. Hasil yang udah jadi gak disimpen.");
    await addImagePage(pdf, files[i]!, o);
    onProgress?.(i + 1, files.length);
  }
  return saveOut(pdf, outName);
}

/* --- 4. SVG -> PDF (raster tajam, 2x lalu digambar ke halaman) --- */
export async function svgToPdf(
  files: File[],
  o: { width: number; height: number },
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile> {
  if (files.length === 0) fail("Belum ada file SVG yang dipilih.");
  const pdf = await LibPDFDocument.create();
  const names: string[] = [];
  for (let i = 0; i < files.length; i++) {
    if (signal?.aborted) fail("Dibatalin deh. Hasil yang udah jadi gak disimpen.");
    const f = files[i]!;
    const url = URL.createObjectURL(new Blob([await f.text()], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const natW = img.naturalWidth || 1200;
      const natH = img.naturalHeight || 1200;
      const ratio = natH / natW;
      let w = o.width > 0 ? o.width : 0;
      let h = o.height > 0 ? o.height : 0;
      if (!w && !h) {
        w = natW;
        h = natH;
      } else if (!w) {
        w = Math.round(h / ratio);
      } else if (!h) {
        h = Math.round(w * ratio);
      }
      if (w < 8 || h < 8 || w > 8000 || h > 8000) {
        fail(`Ukuran SVG "${f.name}" di luar batas (8–8000 px).`);
      }
      // Render 2x biar tepinya tetap tajam waktu halaman di-zoom.
      const sc = Math.min(2, 8000 / Math.max(w, h));
      const blob = await drawToBlob(img, Math.round(w * sc), Math.round(h * sc), "png");
      const png = await pdf.embedPng(new Uint8Array(await blob.arrayBuffer()));
      const page = pdf.addPage([w, h]);
      page.drawImage(png, { x: 0, y: 0, width: w, height: h });
      names.push(`${baseName(f.name)}.pdf`);
    } catch (err) {
      if (err instanceof Error && err.message.includes("di luar batas")) throw err;
      return fail(`"${f.name}" SVG-nya gagal di-render (format rusak?).`);
    } finally {
      URL.revokeObjectURL(url);
    }
    onProgress?.(i + 1, files.length);
  }
  return saveOut(pdf, names.length === 1 ? names[0]! : "svg-ilikepdf.pdf");
}

/* --- 5. Semua ke PDF (PDF + gambar + dokumen jadi satu) --- */
const IMG_EXTS = new Set([
  "jpg", "jpeg", "png", "webp", "gif", "bmp", "tiff", "tif", "ico", "avif", "heic", "heif", "svg",
]);

async function docFileToPdf(f: File): Promise<OutFile> {
  switch (ext(f.name)) {
    case "txt":
      return txtToPdf(f);
    case "md":
    case "markdown":
      return mdToPdf(f);
    case "html":
    case "htm":
      return htmlFileToPdf(f);
    case "csv":
      return csvToPdf(f);
    case "json":
      return jsonToPdf(f);
    case "xlsx":
    case "xls":
      return xlsxToPdf(f);
    case "docx":
      return wordToPdf(f);
    default:
      return fail(
        `"${f.name}" belum didukung. Yang bisa digabung: PDF, gambar, Word (.docx), Markdown, HTML, TXT, CSV, Excel, JSON.`
      );
  }
}

export async function everythingToPdf(
  files: File[],
  o: PageOpts,
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<OutFile> {
  if (files.length === 0) fail("Belum ada file yang dipilih.");
  const pdf = await LibPDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    if (signal?.aborted) fail("Dibatalin deh. Hasil yang udah jadi gak disimpen.");
    const f = files[i]!;
    const e = ext(f.name);
    try {
      if (e === "pdf") {
        const src = await loadLib(f, "digabung");
        const pages = await pdf.copyPages(src, src.getPageIndices());
        for (const p of pages) pdf.addPage(p);
      } else if (IMG_EXTS.has(e)) {
        await addImagePage(pdf, f, o);
      } else {
        const out = await docFileToPdf(f);
        const bytes = new Uint8Array(await out.blob.arrayBuffer());
        const src = await LibPDFDocument.load(bytes);
        const pages = await pdf.copyPages(src, src.getPageIndices());
        for (const p of pages) pdf.addPage(p);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      fail(msg.includes(f.name) ? msg : `"${f.name}" gagal diproses. ${msg}`);
    }
    onProgress?.(i + 1, files.length);
  }
  return saveOut(pdf, "semua-ilikepdf.pdf");
}
