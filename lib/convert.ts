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
  return saveOut(out, "gabungan-conver.pdf");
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
  doc.setProducer("Conver");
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
  return saveOut(pdf, "gambar-conver.pdf");
}

// ────────────────────────────── html2canvas (teks/konten -> PDF) ──────────────────────────────

/* Styling halaman PDF output: warm tint (bukan putih polos), judul pink+garis orange,
   tabel rose, blokquote violet. Hex solid semua karena html2canvas nggak render color-mix/gradient. */
const RENDER_CSS = `
h1{font-size:26px;margin:0 0 14px;color:#db2777;border-bottom:3px solid #ea580c;padding-bottom:8px}
h2{font-size:20px;margin:22px 0 8px;color:#7c3aed}
h3{font-size:16px;margin:18px 0 6px;color:#059669}
p{margin:0 0 10px}
a{color:#db2777;text-decoration:underline}
ul,ol{margin:0 0 10px;padding-left:22px}
li{margin:0 0 4px}
pre{background:#fdf2f8;border:1px solid #fbcfe8;padding:12px;border-radius:8px;white-space:pre-wrap;word-break:break-word;font-family:Consolas,Menlo,monospace;font-size:12px}
code{font-family:Consolas,Menlo,monospace;background:#fdf2f8;color:#9d174d;padding:1px 4px;border-radius:4px;font-size:12px}
table{border-collapse:collapse;width:100%;margin:0 0 12px;font-size:12px}
th,td{border:1px solid #fda4af;padding:6px 8px;text-align:left}
th{background:#ffe4e6;color:#9f1239}
blockquote{border-left:4px solid #7c3aed;background:#f5f3ff;margin:0 0 10px;padding:6px 0 6px 12px;color:#5b21b6}
hr{border:none;border-top:2px solid #fdba74;margin:16px 0}
`;

/** Render HTML apa pun jadi PDF A4 (potong kanvas per halaman). Ini pipeline buat txt/md/html/csv/json/xlsx/docx. */
export async function htmlToPdf(outName: string, inner: string): Promise<OutFile> {
  const wrap = document.createElement("div");
  wrap.setAttribute("data-conver", "render");
  wrap.style.cssText =
    "position:absolute;left:-12000px;top:0;width:794px;box-sizing:border-box;padding:56px 64px;background:#fff7ed;border-left:7px solid #7c3aed;color:#111;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.65";
  // pita pink full-lebar di atas halaman pertama (margin negatif tembus padding)
  wrap.innerHTML =
    `<style>${RENDER_CSS}</style>` +
    `<div style="margin:-56px -64px 24px -64px;height:16px;background:#db2777"></div>` +
    `<div style="margin:0;font-size:11px;font-weight:bold;color:#9d174d;letter-spacing:2px;text-transform:uppercase">Conver</div>` +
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
