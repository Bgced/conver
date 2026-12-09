// language: TypeScript, file: lib/scan.ts, runtime: browser (canvas), fungsi murni di-export buat tes.
// Scanner dokumen ala CamScanner, 100% client-side: deteksi kertas -> latar di
// luar kertas diputihkan (meja/bayangan hilang) -> kurva putih (whiteboard pakai
// kurva khusus + buang glare) -> JPEG kompres -> PDF multi-halaman atau JPG.
// UKURAN & RASIO FILE YANG DIDROP TIDAK DIUBAH: nggak ada crop/warp, frame asli.
// Preview per halaman ikut dikirim (blob JPEG) buat tampil sebelum download.

import type { OutFile, ProgressFn } from "./convert";

export type Pt = { x: number; y: number };
export type Quad = [Pt, Pt, Pt, Pt]; // TL, TR, BR, BL

export const lum = (r: number, g: number, b: number) => (r * 77 + g * 150 + b * 29) >> 8;

/** Threshold Otsu klasik dari histogram luminance (0..255). */
export function otsu(hist: Uint32Array, total: number): number {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i]!;
  let sumB = 0;
  let wB = 0;
  let best = 0;
  let thr = 127;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]!;
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t]!;
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > best) {
      best = between;
      thr = t;
    }
  }
  return thr;
}

/** Persentil ke-`p` (0..1) dari histogram luminance. */
export function percentile(hist: Uint32Array, total: number, p: number): number {
  const target = total * p;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i]!;
    if (acc >= target) return i;
  }
  return 255;
}

/** Titik (u,v) di [0,1]^2 dipetakan ke dalam quad (bilinear). Murni, dipakai tes warp tanpa canvas. */
export function quadPoint(q: Quad, u: number, v: number): Pt {
  const [tl, tr, br, bl] = q;
  const a = (1 - u) * (1 - v);
  const b = u * (1 - v);
  const c = (1 - u) * v;
  const d = u * v;
  return {
    x: a * tl.x + b * tr.x + c * bl.x + d * br.x,
    y: a * tl.y + b * tr.y + c * bl.y + d * br.y,
  };
}

/** Histogram luminance dari RGBA (step 4 byte; luminance diambil dari saluran karena
 *  kertas warna boleh rata: pakai max(r,g,b) biar kuningan/kertas nggak gelap). */
export function histogram(data: Uint8ClampedArray): Uint32Array {
  const hist = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) {
    const l = data[i]! > data[i + 1]! ? data[i]! : data[i + 1]!;
    const m = l > data[i + 2]! ? l : data[i + 2]!;
    hist[m]!++;
  }
  return hist;
}

function downLum(data: Uint8ClampedArray, w: number, h: number, maxW: number): {
  lum: Float32Array;
  w: number;
  h: number;
} {
  const scale = w > maxW ? maxW / w : 1;
  const w2 = Math.max(8, Math.round(w * scale));
  const h2 = Math.max(8, Math.round(h * scale));
  const out = new Float32Array(w2 * h2);
  for (let y = 0; y < h2; y++) {
    const sy = Math.min(h - 1, Math.floor((y * h) / h2));
    for (let x = 0; x < w2; x++) {
      const sx = Math.min(w - 1, Math.floor((x * w) / w2));
      const i = (sy * w + sx) * 4;
      const l = data[i]! > data[i + 1]! ? data[i]! : data[i + 1]!;
      out[y * w2 + x] = l > data[i + 2]! ? l : data[i + 2]!;
    }
  }
  return { lum: out, w: w2, h: h2 };
}

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))]!;
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / n;
      acc -= src[y * w + Math.min(w - 1, Math.max(0, x - r))]!;
      acc += src[y * w + Math.min(w - 1, Math.max(0, x + r + 1))]!;
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]!;
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / n;
      acc -= tmp[Math.min(h - 1, Math.max(0, y - r)) * w + x]!;
      acc += tmp[Math.min(h - 1, Math.max(0, y + r + 1)) * w + x]!;
    }
  }
  return out;
}

/** Deteksi quad dokumen dari RGBA penuh. Balik null kalau area kertas nggak meyakinkan
 *  (foto gelap / kertas hampir seukuran frame) -> pemanggil pakai full-frame. */
export function detectQuad(data: Uint8ClampedArray, w: number, h: number): Quad | null {
  const { lum: lm, w: w2, h: h2 } = downLum(data, w, h, 192);
  const sm = boxBlur(lm, w2, h2, 2);
  const hist = new Uint32Array(256);
  const total = sm.length;
  for (let i = 0; i < total; i++) hist[Math.min(255, Math.max(0, Math.round(sm[i]!)))]!++;
  const thr = otsu(hist, total);
  // Harus ada kontras minimal antara kertas dan meja, kalau nggak Otsu noise.
  const above = hist.slice(thr).reduce((a, b) => a + b, 0);
  if (above / total < 0.12 || above / total > 0.95) return null;

  const visited = new Uint8Array(total);
  const stack = new Int32Array(total);
  let bestArea = 0;
  let tl = null as Pt | null;
  let tr = null as Pt | null;
  let br = null as Pt | null;
  let bl = null as Pt | null;

  for (let s = 0; s < total; s++) {
    if (visited[s] || sm[s]! <= thr) continue;
    let sp = 0;
    stack[sp++] = s;
    visited[s] = 1;
    let area = 0;
    let minXY = Infinity;
    let maxXY = -Infinity;
    let minDy = Infinity;
    let maxDy = -Infinity;
    let pTL: Pt | null = null;
    let pTR: Pt | null = null;
    let pBR: Pt | null = null;
    let pBL: Pt | null = null;
    while (sp > 0) {
      const idx = stack[--sp]!;
      const x = idx % w2;
      const y = (idx / w2) | 0;
      area++;
      const xy = x + y;
      const dy = x - y;
      if (xy < minXY) { minXY = xy; pTL = { x, y }; }
      if (xy > maxXY) { maxXY = xy; pBR = { x, y }; }
      // x-y terkecil = kiri-bawah, terbesar = kanan-atas
      if (dy < minDy) { minDy = dy; pBL = { x, y }; }
      if (dy > maxDy) { maxDy = dy; pTR = { x, y }; }
      if (x > 0 && !visited[idx - 1] && sm[idx - 1]! > thr) { visited[idx - 1] = 1; stack[sp++] = idx - 1; }
      if (x < w2 - 1 && !visited[idx + 1] && sm[idx + 1]! > thr) { visited[idx + 1] = 1; stack[sp++] = idx + 1; }
      if (y > 0 && !visited[idx - w2] && sm[idx - w2]! > thr) { visited[idx - w2] = 1; stack[sp++] = idx - w2; }
      if (y < h2 - 1 && !visited[idx + w2] && sm[idx + w2]! > thr) { visited[idx + w2] = 1; stack[sp++] = idx + w2; }
    }
    if (area > bestArea) {
      bestArea = area;
      tl = pTL; tr = pTR; br = pBR; bl = pBL;
    }
  }

  const frac = bestArea / total;
  if (!tl || !tr || !br || !bl || frac < 0.15 || frac > 0.95) return null;

  const kx = w / w2;
  const ky = h / h2;
  const order: Quad = [
    { x: tl.x * kx, y: tl.y * ky },
    { x: tr.x * kx, y: tr.y * ky },
    { x: br.x * kx, y: br.y * ky },
    { x: bl.x * kx, y: bl.y * ky },
  ];
  const edges = [
    Math.hypot(order[0]!.x - order[1]!.x, order[0]!.y - order[1]!.y),
    Math.hypot(order[1]!.x - order[2]!.x, order[1]!.y - order[2]!.y),
    Math.hypot(order[3]!.x - order[2]!.x, order[3]!.y - order[2]!.y),
    Math.hypot(order[0]!.x - order[3]!.x, order[0]!.y - order[3]!.y),
  ];
  const minSide = Math.min(w, h) * 0.2;
  if (edges.some((e) => e < minSide)) return null;
  return order;
}

/** Perluas quad sedikit ke luar (default 2%) biar margin kertas nggak ikut putih. */
export function expandQuad(q: Quad, w: number, h: number, ratio = 0.02): Quad {
  const cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4;
  const cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
  const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
  return q.map((p) => ({
    x: clamp(p.x + (p.x - cx) * ratio, w - 1),
    y: clamp(p.y + (p.y - cy) * ratio, h - 1),
  })) as Quad;
}

/** Putihkan semua piksel DI LUAR quad kertas (scanline fill), ala CamScanner:
 *  meja/latar hilang jadi putih, tapi UKURAN & RASIO FILE YANG DIDROP TIDAK
 *  BERUBAH — nggak ada crop/warp. */
export function whiteOutQuad(img: ImageData, q: Quad): void {
  const w = img.width;
  const h = img.height;
  const d = img.data;
  const edges: [Pt, Pt][] = [
    [q[0], q[1]],
    [q[1], q[2]],
    [q[2], q[3]],
    [q[3], q[0]],
  ];
  for (let y = 0; y < h; y++) {
    const yc = y + 0.5;
    let minX = Infinity;
    let maxX = -Infinity;
    for (const [a, b] of edges) {
      if ((a.y <= yc && b.y > yc) || (b.y <= yc && a.y > yc)) {
        const t = (yc - a.y) / (b.y - a.y);
        const x = a.x + t * (b.x - a.x);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    if (minX === Infinity) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = 255;
      }
      continue;
    }
    const x0 = Math.max(0, Math.floor(minX));
    const x1 = Math.min(w, Math.ceil(maxX));
    for (let x = 0; x < w; x++) {
      if (x >= x0 && x < x1) continue;
      const i = (y * w + x) * 4;
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = 255;
    }
  }
}

/** Warp quad dokumen ke persegi: iterasi grid (u,v) langsung, sampling bilinear dari sumber. */
export function warpQuad(src: ImageData, q: Quad): ImageData {
  const [tl, tr, br, bl] = q;
  const outW = Math.max(32, Math.min(4000, Math.round((Math.hypot(tr.x - tl.x, tr.y - tl.y) + Math.hypot(br.x - bl.x, br.y - bl.y)) / 2)));
  const outH = Math.max(32, Math.min(4000, Math.round((Math.hypot(bl.x - tl.x, bl.y - tl.y) + Math.hypot(br.x - tr.x, br.y - tr.y)) / 2)));
  const dst = new Uint8ClampedArray(outW * outH * 4);
  const sw = src.width;
  const sh = src.height;
  const s = src.data;
  for (let j = 0; j < outH; j++) {
    const v = (j + 0.5) / outH;
    for (let i = 0; i < outW; i++) {
      const u = (i + 0.5) / outW;
      const p = quadPoint(q, u, v);
      const x0 = Math.max(0, Math.min(sw - 1, Math.floor(p.x)));
      const y0 = Math.max(0, Math.min(sh - 1, Math.floor(p.y)));
      const x1 = Math.min(sw - 1, x0 + 1);
      const y1 = Math.min(sh - 1, y0 + 1);
      const fx = Math.max(0, Math.min(1, p.x - x0));
      const fy = Math.max(0, Math.min(1, p.y - y0));
      const di = (j * outW + i) * 4;
      for (let ch = 0; ch < 4; ch++) {
        const a = s[(y0 * sw + x0) * 4 + ch]!;
        const b = s[(y0 * sw + x1) * 4 + ch]!;
        const c = s[(y1 * sw + x0) * 4 + ch]!;
        const d = s[(y1 * sw + x1) * 4 + ch]!;
        dst[di + ch] = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
      }
    }
  }
  return new ImageData(dst, outW, outH);
}

/** Titik putih/hitam kurva scan: p2 = tinta, p97 = kertas. Balik default kalau kontras lemah. */
export function whitePoint(hist: Uint32Array, total: number): { black: number; white: number } {
  const black = percentile(hist, total, 0.02);
  const white = percentile(hist, total, 0.97);
  if (white - black < 40) return { black: 0, white: 255 };
  return { black, white };
}

/** Terapkan kurva scan in-place: stretch p2..p97 -> 0..255, lalu kontras ringan 1.12. */
export function applyScanCurve(img: ImageData, black: number, white: number): void {
  const d = img.data;
  const span = white - black;
  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) {
    let x = ((v - black) * 255) / span;
    x = 128 + (x - 128) * 1.12; // kontras ringan biar tulisan tegas
    lut[v] = x < 0 ? 0 : x > 255 ? 255 : x;
  }
  for (let i = 0; i < d.length; i += 4) {
    d[i] = lut[d[i]!]!;
    d[i + 1] = lut[d[i + 1]!]!;
    d[i + 2] = lut[d[i + 2]!]!;
  }
}

/** Mode papan tulis (whiteboard): papan + tulisan spidol jadi putih bersih seperti
 *  kertas, refleksi lampu di papan dibuang (highlight di-clamp ke putih). */
export function whiteboardCurve(img: ImageData): void {
  const d = img.data;
  const total = d.length / 4;
  const hist = histogram(d);
  const black = percentile(hist, total, 0.03);
  const white = Math.max(black + 30, percentile(hist, total, 0.9));
  const span = white - black;
  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) {
    let x = ((v - black) * 255) / span;
    x = 128 + (x - 128) * 1.25; // kontras tegas tapi nggak bikin tepi tulisan kasar
    lut[v] = x < 0 ? 0 : x > 255 ? 255 : x;
  }
  // Refleksi/glare papan: cuma puncak yang benar-benar putih yang di-clamp,
  // biar gradasi tepi tulisan tetap halus (nggak burik).
  for (let v = 246; v < 256; v++) lut[v] = 255;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = lut[d[i]!]!;
    d[i + 1] = lut[d[i + 1]!]!;
    d[i + 2] = lut[d[i + 2]!]!;
  }
}

/** Rata-rata luminance dari histogram (buat nebak foto papan tulis yang terang). */
export function meanLum(hist: Uint32Array, total: number): number {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i]!;
  return total > 0 ? sum / total : 0;
}

const MAX_SIDE = 4096; // batas aman memori; di bawah ini dimensi file TIDAK diubah sama sekali
const SRC_CAP = 4096; // batas canvas kerja buat foto super besar (48MP+), tetap proporsional

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Fallback: <img> (browser modern udah hormati EXIF orientation sendiri)
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function sizeOf(src: ImageBitmap | HTMLImageElement): { w: number; h: number } {
  return src instanceof ImageBitmap
    ? { w: src.width, h: src.height }
    : { w: src.naturalWidth, h: src.naturalHeight };
}

function drawToCanvas(src: ImageBitmap | HTMLImageElement, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas browser kamu nggak dukung (coba browser lain).");
  ctx.drawImage(src, 0, 0, w, h);
  return c;
}

/** Satu foto -> JPEG byte hasil scan. Balik {bytes, w, h}. */
async function scanOne(file: File): Promise<{ bytes: Uint8Array; w: number; h: number }> {
  let input: File = file;
  // HEIC (foto iPhone): decode dulu ke JPEG lewat konverter yang udah ada.
  const { detectImageKind } = await import("./image");
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  if (detectImageKind(head) === "heic") {
    const { convertImage } = await import("./convert");
    const out = await convertImage([file], "jpg", 92);
    const first = out[0];
    if (!first?.blob) throw new Error(`Foto "${file.name}" gagal dibuka (HEIC).`);
    input = new File([first.blob], file.name.replace(/\.heic$/i, ".jpg"), { type: "image/jpeg" });
  }

  const bitmap = await loadBitmap(input);
  const nat = sizeOf(bitmap);
  const k = Math.min(1, SRC_CAP / Math.max(nat.w, nat.h));
  const cw = Math.max(1, Math.round(nat.w * k));
  const ch = Math.max(1, Math.round(nat.h * k));
  const canvas = drawToCanvas(bitmap, cw, ch);
  if ("close" in bitmap) bitmap.close();

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas browser kamu nggak dukung (coba browser lain).");
  const src = ctx.getImageData(0, 0, cw, ch);

  // 1) UKURAN FILE TIDAK DIUBAH: frame asli dipakai apa adanya (nggak ada crop
  // atau warp). Kertas cuma dideteksi buat tahu area mana yang bukan kertas.
  const quad = detectQuad(src.data, cw, ch);
  const warped = src;

  // 2) putihkan: dokumen pakai kurva scan biasa; papan tulis (foto terang tanpa
  // quad, mis. board penuh frame) pakai kurva whiteboard yang juga buang glare.
  const hist = histogram(warped.data);
  const bright = meanLum(hist, warped.data.length / 4);
  if (!quad && bright > 110) {
    whiteboardCurve(warped);
  } else {
    const { black, white } = whitePoint(hist, warped.data.length / 4);
    applyScanCurve(warped, black, white);
  }

  // 3) semua di luar kertas (meja/bayangan) jadi putih penuh; ukuran & rasio tetap.
  if (quad) whiteOutQuad(warped, expandQuad(quad, cw, ch, 0.015));

  // 4) turunkan ke MAX_SIDE + encode JPEG kompres
  const mw = warped.width;
  const mh = warped.height;
  const k2 = Math.min(1, MAX_SIDE / Math.max(mw, mh));
  const work = document.createElement("canvas");
  work.width = mw;
  work.height = mh;
  const fctx = work.getContext("2d");
  if (!fctx) throw new Error("Canvas browser kamu nggak dukung (coba browser lain).");
  fctx.putImageData(warped, 0, 0);
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(mw * k2));
  out.height = Math.max(1, Math.round(mh * k2));
  const octx = out.getContext("2d");
  if (!octx) throw new Error("Canvas browser kamu nggak dukung (coba browser lain).");
  octx.drawImage(work, 0, 0, out.width, out.height);
  const blob = await new Promise<Blob | null>((res) =>
    out.toBlob(res, "image/jpeg", Math.min(0.95, Math.max(0.3, Number(optsQuality) / 100)))
  );
  if (!blob) throw new Error("Hasil scan gagal di-encode.");
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w: out.width, h: out.height };
}

// kualitas dipasang lewat setter kecil biar scanOne bisa dipakai ulang tanpa argumen nambah
let optsQuality = "60";

/** Konversi utama: foto (kamera/galeri) -> PDF multi-halaman ATAU JPG. */
export async function scanFiles(
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal
): Promise<OutFile | OutFile[]> {
  optsQuality = opts.quality ?? "60";
  const format = opts.format === "jpg" ? "jpg" : "pdf";
  const pages: { bytes: Uint8Array; w: number; h: number }[] = [];
  for (let i = 0; i < files.length; i++) {
    if (signal?.aborted) throw new Error("Dibatalkan.");
    onProgress?.(i, files.length);
    pages.push(await scanOne(files[i]!));
  }
  onProgress?.(files.length, files.length);

  const stamp = new Date().toISOString().slice(0, 10);
  if (format === "jpg") {
    return pages.map((p, i) => {
      const blob = new Blob([p.bytes as unknown as BlobPart], { type: "image/jpeg" });
      return {
        name: `scan-${stamp}${pages.length > 1 ? `-${i + 1}` : ""}.jpg`,
        blob,
        previews: [blob], // JPG = sekaligus preview sebelum download
      };
    });
  }

  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  // Halaman PDF = A4 (portrait/landscape ngikut foto), gambar di-fit utuh dengan
  // margin tipis. Dulu halaman ngikut piksel @150dpi, jadi foto 12MP bikin page
  // raksasa (~27 inci) yang kebaca "kepotong" & burik di viewer/print.
  const A4_W = 595.28;
  const A4_H = 841.89;
  for (const p of pages) {
    const img = await doc.embedJpg(p.bytes);
    const landscape = p.w > p.h;
    const pw = landscape ? A4_H : A4_W;
    const ph = landscape ? A4_W : A4_H;
    const page = doc.addPage([pw, ph]);
    const margin = 14;
    const scale = Math.min((pw - 2 * margin) / p.w, (ph - 2 * margin) / p.h);
    const w = p.w * scale;
    const h = p.h * scale;
    page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  const bytes = await doc.save();
  return {
    name: `scan-${stamp}.pdf`,
    blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
    // Preview SEMUA halaman (1, 2, ...) tampil sebelum tombol Download.
    previews: pages.map((p) => new Blob([p.bytes as unknown as BlobPart], { type: "image/jpeg" })),
  };
}