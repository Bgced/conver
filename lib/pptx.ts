// language: TypeScript, file: lib/pptx.ts, runtime: browser.
// PPTX (Open XML, ZIP) -> PDF. Tanpa server: unzip di browser (fflate),
// tiap slide di-parse (DOMParser) lalu digambar ke <canvas>, canvas di-embed
// jadi halaman PDF (pdf-lib).
// * Yang dirender: teks (ukuran/warna/bold/italic/align/bullet/wrap), gambar
//   (dengan crop srcRect), isian shape, tabel dasar, garis connector, warna
//   latar slide/layout, posisi placeholder yang mewarisi dari layout.
// * Yang disederhanakan: rotasi shape diabaikan; SmartArt/animasi/gradient
//   diflatten ke warna solid. File .ppt (OLE lama) belum didukung — harus
//   disave ulang jadi .pptx.
// * Dipanggil dari tool: pptxToPdf(file, onProgress, signal). Progress per slide.

import type { OutFile, ProgressFn } from "./convert";
import { unzipSync, type Unzipped } from "fflate";
import { PDFDocument } from "pdf-lib";

const EMU_PX = 9525; // 96dpi: 1 inch = 96px = 914400 EMU
const EMU_PT = 12700;
const SS = 2; // supersample biar teks tajam di PDF

type M = { a: number; b: number; c: number; d: number; e: number; f: number };
const IDENT: M = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
function compose(p: M, ch: M): M {
  return {
    a: p.a * ch.a + p.c * ch.b,
    b: p.b * ch.a + p.d * ch.b,
    c: p.a * ch.c + p.c * ch.d,
    d: p.b * ch.c + p.d * ch.d,
    e: p.a * ch.e + p.c * ch.f + p.e,
    f: p.b * ch.e + p.d * ch.f + p.f,
  };
}
const tfX = (m: M, x: number, y: number) => m.a * x + m.c * y + m.e;
const tfY = (m: M, x: number, y: number) => m.b * x + m.d * y + m.f;

function parseXml(text: string): Document | null {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  return doc.getElementsByTagName("parsererror").length ? null : doc;
}

const dec = (b: Uint8Array) => new TextDecoder().decode(b);

/** Path relatif folder XML → path di dalam zip (normalize "../"). */
function resolvePath(base: string, target: string): string {
  const out: string[] = [];
  for (const seg of (base + target).split("/")) {
    if (seg === "." || seg === "") continue;
    if (seg === "..") out.pop();
    else out.push(seg);
  }
  return out.join("/");
}

/** _rels/<file>.rels → map rId → path zip (relative ke folder XML itu). */
function loadRels(z: Unzipped, relsPath: string): Map<string, string> {
  const map = new Map<string, string>();
  const raw = z[relsPath];
  if (!raw) return map;
  const doc = parseXml(dec(raw));
  if (!doc) return map;
  const dir = relsPath.replace(/_rels\/[^/]+$/, "");
  for (const rel of Array.from(doc.getElementsByTagName("Relationship"))) {
    const id = rel.getAttribute("Id");
    const target = rel.getAttribute("Target");
    if (id && target && !rel.getAttribute("TargetMode")) map.set(id, resolvePath(dir, target));
  }
  return map;
}

/** a:xfrm pertama yang punya off+ext → box EMU. */
function xfrmBox(root: Element, xfrmTag = "a:xfrm"): { x: number; y: number; w: number; h: number } | null {
  const xfs = root.getElementsByTagName(xfrmTag);
  for (const xf of Array.from(xfs)) {
    const off = xf.getElementsByTagName("a:off")[0];
    const ext = xf.getElementsByTagName("a:ext")[0];
    if (off && ext) {
      return {
        x: Number(off.getAttribute("x") ?? 0),
        y: Number(off.getAttribute("y") ?? 0),
        w: Number(ext.getAttribute("cx") ?? 0),
        h: Number(ext.getAttribute("cy") ?? 0),
      };
    }
  }
  return null;
}

/** solidFill srgbClr/schemeClr pertama (yang bukan di dalam a:ln) → css | "none" | null. */
function solidFillOf(root: Element): string | null {
  for (const f of Array.from(root.getElementsByTagName("a:solidFill"))) {
    if (f.parentElement?.tagName === "a:ln") continue;
    const c = f.getElementsByTagName("a:srgbClr")[0];
    if (c) return `#${c.getAttribute("val") ?? "000000"}`;
    const sc = f.getElementsByTagName("a:schemeClr")[0];
    if (sc) return schemeColor(sc.getAttribute("val") ?? "tx1");
  }
  const noFill = Array.from(root.getElementsByTagName("a:noFill")).find(
    (n) => n.parentElement?.tagName !== "a:ln"
  );
  if (noFill) return "none";
  return null;
}

function schemeColor(name: string): string {
  const map: Record<string, string> = {
    tx1: "#111111", tx2: "#444444", bg1: "#ffffff", bg2: "#e8e8e8",
    dk1: "#111111", dk2: "#444444", lt1: "#ffffff", lt2: "#e8e8e8",
    accent1: "#4472c4", accent2: "#ed7d31", accent3: "#a5a5a5",
    accent4: "#ffc000", accent5: "#5b9bd5", accent6: "#70ad47",
    hlink: "#0563c1", folHlink: "#954f72",
  };
  return map[name] ?? "#111111";
}

interface RunStyle {
  sz: number; // pt
  color: string;
  bold: boolean;
  italic: boolean;
}
interface Line {
  text: string;
  style: RunStyle;
  align: "l" | "ctr" | "r";
}
interface Para {
  lines: Line[];
  bullet: boolean;
  marL: number; // px
}

function defaultStyle(phType: string | null): RunStyle {
  const sz =
    phType === "title" || phType === "ctrTitle" ? 40 :
    phType === "subTitle" ? 24 : 18;
  return {
    sz,
    color: "#111111",
    bold: phType === "title" || phType === "ctrTitle",
    italic: false,
  };
}

/** Gaya default dari txBody placeholder (endParaRPr / run pertama). */
function txStyle(txBody: Element, phType: string | null): RunStyle {
  const st = defaultStyle(phType);
  const src =
    txBody.getElementsByTagName("a:endParaRPr")[0] ??
    txBody.getElementsByTagName("a:rPr")[0];
  if (src) {
    const sz = src.getAttribute("sz");
    if (sz) st.sz = Number(sz) / 100;
    if (src.getAttribute("b") === "1") st.bold = true;
    if (src.getAttribute("i") === "1") st.italic = true;
    const c = src.getElementsByTagName("a:srgbClr")[0];
    if (c) st.color = `#${c.getAttribute("val") ?? "111111"}`;
    else {
      const sc = src.getElementsByTagName("a:schemeClr")[0];
      if (sc) st.color = schemeColor(sc.getAttribute("val") ?? "tx1");
    }
  }
  return st;
}

function parseParagraphs(txBody: Element, base: RunStyle): Para[] {
  const out: Para[] = [];
  for (const p of Array.from(txBody.getElementsByTagName("a:p"))) {
    const pStyle: RunStyle = { ...base };
    const end = p.getElementsByTagName("a:endParaRPr")[0];
    if (end) {
      const sz = end.getAttribute("sz");
      if (sz) pStyle.sz = Number(sz) / 100;
      const c = end.getElementsByTagName("a:srgbClr")[0];
      if (c) pStyle.color = `#${c.getAttribute("val") ?? "111111"}`;
      if (end.getAttribute("b") === "1") pStyle.bold = true;
      if (end.getAttribute("i") === "1") pStyle.italic = true;
    }
    const pPr = Array.from(p.children).find((c) => c.tagName === "a:pPr");
    const algnAttr = pPr?.getAttribute("algn");
    const align: Line["align"] = algnAttr === "ctr" ? "ctr" : algnAttr === "r" ? "r" : "l";
    const marL = pPr ? Number(pPr.getAttribute("marL") ?? 0) / EMU_PX : 0;
    const lvl = pPr ? Number(pPr.getAttribute("lvl") ?? 0) : 0;
    const bullet =
      !!pPr?.getElementsByTagName("a:buChar").length ||
      !!pPr?.getElementsByTagName("a:buAutoNum").length;

    const lines: Line[] = [];
    let cur = "";
    let style: RunStyle | null = null;
    const flush = () => {
      lines.push({ text: cur, style: style ?? { ...pStyle }, align });
      cur = "";
    };
    for (const child of Array.from(p.children)) {
      if (child.tagName === "a:r" || child.tagName === "a:fld") {
        const rPr = child.getElementsByTagName("a:rPr")[0];
        const st: RunStyle = { ...pStyle };
        if (rPr) {
          const sz = rPr.getAttribute("sz");
          if (sz) st.sz = Number(sz) / 100;
          if (rPr.getAttribute("b") === "1") st.bold = true;
          if (rPr.getAttribute("i") === "1") st.italic = true;
          const c = rPr.getElementsByTagName("a:srgbClr")[0];
          if (c) st.color = `#${c.getAttribute("val") ?? "111111"}`;
          else {
            const sc = rPr.getElementsByTagName("a:schemeClr")[0];
            if (sc) st.color = schemeColor(sc.getAttribute("val") ?? "tx1");
          }
        }
        style = st;
        const t = child.getElementsByTagName("a:t")[0];
        cur += t?.textContent ?? "";
      } else if (child.tagName === "a:br") {
        flush();
        style = null;
      }
    }
    flush();
    if (lines.length === 1 && lines[0]!.text === "") continue;
    out.push({ lines, bullet, marL: marL + lvl * 24 });
  }
  return out;
}

interface SlideCtx {
  z: Unzipped;
  rels: Map<string, string>;
  slideW: number; // EMU
  slideH: number;
  layoutPh: Map<string, { box: { x: number; y: number; w: number; h: number }; style: RunStyle }>;
  ctx: CanvasRenderingContext2D;
}

function phKey(el: Element): string | null {
  const ph = el.getElementsByTagName("p:ph")[0];
  if (!ph) return null;
  return `${ph.getAttribute("type") ?? "body"}:${ph.getAttribute("idx") ?? "0"}`;
}

async function imageBitmapOf(z: Unzipped, path: string): Promise<ImageBitmap | null> {
  const raw = z[path];
  if (!raw) return null;
  const mime =
    path.endsWith(".png") ? "image/png"
    : path.endsWith(".gif") ? "image/gif"
    : path.endsWith(".bmp") ? "image/bmp"
    : path.endsWith(".tif") || path.endsWith(".tiff") ? "image/tiff"
    : "image/jpeg";
  try {
    return await createImageBitmap(new Blob([raw.slice()], { type: mime }));
  } catch {
    return null;
  }
}

/** Gambar blok paragraf ke box logis-px: wrap, align, bullet, anchor. */
function drawParagraphs(
  ctx: CanvasRenderingContext2D,
  paras: Para[],
  box: { x: number; y: number; w: number; h: number },
  anchor: "t" | "ctr" | "b"
): void {
  const pad = 4;
  const innerW = Math.max(10, box.w - pad * 2);
  interface Measured {
    lines: { text: string; w: number; style: RunStyle; align: Line["align"] }[];
    marL: number;
    style: RunStyle;
  }
  const measured: Measured[] = [];
  let totalH = 0;
  for (const para of paras) {
    const mLines: Measured["lines"] = [];
    let paraH = 0;
    let first = true;
    for (const ln of para.lines) {
      const fontPx = ln.style.sz * (96 / 72);
      const font = `${ln.style.italic ? "italic " : ""}${ln.style.bold ? "600 " : ""}${fontPx}px system-ui, sans-serif`;
      ctx.font = font;
      const words = ln.text.split(/\s+/).filter(Boolean);
      const prefix = first && para.bullet ? "• " : "";
      first = false;
      const pushLine = (t: string) => {
        const full = prefix + t;
        mLines.push({ text: full, w: ctx.measureText(full).width, style: ln.style, align: ln.align });
        paraH += fontPx * 1.22;
      };
      if (!words.length) {
        pushLine("");
        continue;
      }
      let line = "";
      for (const w of words) {
        const cand = line ? `${line} ${w}` : w;
        if (!line || ctx.measureText(cand).width <= innerW - para.marL) line = cand;
        else {
          pushLine(line);
          line = w;
        }
      }
      pushLine(line);
    }
    paraH += (para.lines[0]?.style.sz ?? 18) * (96 / 72) * 0.28;
    measured.push({ lines: mLines, marL: para.marL, style: para.lines[0]!.style });
    totalH += paraH;
  }

  let y = box.y + pad;
  if (anchor === "ctr") y = box.y + (box.h - totalH) / 2;
  else if (anchor === "b") y = box.y + box.h - totalH - pad;

  for (const para of measured) {
    const gap = para.style.sz * (96 / 72) * 0.28;
    for (const ln of para.lines) {
      const fontPx = ln.style.sz * (96 / 72);
      const font = `${ln.style.italic ? "italic " : ""}${ln.style.bold ? "600 " : ""}${fontPx}px system-ui, sans-serif`;
      ctx.font = font;
      ctx.fillStyle = ln.style.color;
      const x0 = box.x + pad + para.marL;
      let tx = x0;
      if (ln.align === "ctr") tx = x0 + (innerW - ln.w) / 2;
      else if (ln.align === "r") tx = x0 + innerW - ln.w;
      ctx.fillText(ln.text, tx, y + fontPx);
      y += fontPx * 1.22;
    }
    y += gap;
  }
}

/** Box EMU → box logis-px setelah transform m. */
function boxPx(m: M, b: { x: number; y: number; w: number; h: number }) {
  const x0 = tfX(m, b.x, b.y) / EMU_PX;
  const y0 = tfY(m, b.x, b.y) / EMU_PX;
  const x1 = tfX(m, b.x + b.w, b.y) / EMU_PX;
  const y1 = tfY(m, b.x, b.y + b.h) / EMU_PX;
  return {
    x: Math.min(x0, x1),
    y: Math.min(y0, y1),
    w: Math.abs(x1 - x0),
    h: Math.abs(y1 - y0),
  };
}

/** Render satu node slide (p:sp / p:pic / p:grpSp / p:graphicFrame / p:cxnSp). */
async function renderNode(el: Element, m: M, s: SlideCtx): Promise<void> {
  const tag = el.tagName;
  const ctx = s.ctx;

  if (tag === "p:grpSp") {
    const grpSpPr = Array.from(el.children).find((c) => c.tagName === "p:grpSpPr");
    const xf = grpSpPr?.getElementsByTagName("a:xfrm")[0];
    let next = m;
    if (xf) {
      const off = xf.getElementsByTagName("a:off")[0];
      const ext = xf.getElementsByTagName("a:ext")[0];
      const chOff = xf.getElementsByTagName("a:chOff")[0];
      const chExt = xf.getElementsByTagName("a:chExt")[0];
      if (off && ext && chOff && chExt) {
        const ox = Number(off.getAttribute("x") ?? 0), oy = Number(off.getAttribute("y") ?? 0);
        const ew = Number(ext.getAttribute("cx") ?? 0), eh = Number(ext.getAttribute("cy") ?? 0);
        const cx = Number(chOff.getAttribute("x") ?? 0), cy = Number(chOff.getAttribute("y") ?? 0);
        const cw = Number(chExt.getAttribute("cx") ?? 0) || ew;
        const ch = Number(chExt.getAttribute("cy") ?? 0) || eh;
        const sx = ew / cw, sy = eh / ch;
        next = compose(m, { a: sx, b: 0, c: 0, d: sy, e: ox - cx * sx, f: oy - cy * sy });
      }
    }
    for (const child of Array.from(el.children)) {
      if (/^(p:sp|p:pic|p:grpSp|p:graphicFrame|p:cxnSp)$/.test(child.tagName)) {
        await renderNode(child, next, s);
      }
    }
    return;
  }

  if (tag === "p:sp" || tag === "p:cxnSp") {
    const spPr = Array.from(el.children).find((c) => c.tagName === "p:spPr");
    const box = spPr ? xfrmBox(spPr) : null;
    const ph = phKey(el);
    const inh = ph ? s.layoutPh.get(ph) : undefined;
    const eff = box ?? inh?.box ?? (ph ? defaultPhBox(ph.split(":")[0]!, s.slideW, s.slideH) : null);

    if (eff && spPr) {
      const p = boxPx(m, eff);
      const fill = solidFillOf(spPr);
      const ln = spPr.getElementsByTagName("a:ln")[0];
      const stroke = ln ? solidFillOf(ln) : null;
      const strokeW = ln ? Math.max(0.5, Number(ln.getAttribute("w") ?? 9525) / EMU_PX) : 0;
      if (tag === "p:cxnSp") {
        // connector: gambar diagonal kotak (line) / poligon sederhana
        ctx.strokeStyle = stroke && stroke !== "none" ? stroke : (fill && fill !== "none" ? fill : "#111111");
        ctx.lineWidth = stroke && stroke !== "none" ? strokeW : 1;
        const prst = spPr.getElementsByTagName("a:prstGeom")[0]?.getAttribute("prst") ?? "line";
        ctx.beginPath();
        if (prst.includes("elbow") || prst.includes("bent")) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.w / 2, p.y);
          ctx.lineTo(p.x + p.w / 2, p.y + p.h);
          ctx.lineTo(p.x + p.w, p.y + p.h);
        } else if (prst.includes("curved")) {
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(p.x + p.w, p.y, p.x + p.w, p.y + p.h);
        } else {
          ctx.moveTo(p.x, p.y + p.h);
          ctx.lineTo(p.x + p.w, p.y);
        }
        ctx.stroke();
      } else if (fill && fill !== "none") {
        ctx.fillStyle = fill;
        ctx.beginPath();
        const prst = spPr.getElementsByTagName("a:prstGeom")[0]?.getAttribute("prst") ?? "rect";
        if ((prst === "roundRect" || prst === "round1Rect") && "roundRect" in ctx) {
          (ctx as CanvasRenderingContext2D & { roundRect: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect(
            p.x, p.y, p.w, p.h, Math.min(12, p.h / 6)
          );
        } else {
          ctx.rect(p.x, p.y, p.w, p.h);
        }
        ctx.fill();
        if (stroke && stroke !== "none") {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = strokeW;
          ctx.stroke();
        }
      } else if (stroke && stroke !== "none") {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = strokeW;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    // teks
    const txBody = Array.from(el.children).find((c) => c.tagName === "p:txBody");
    if (txBody && eff) {
      const style = inh && !spTxOverride(el) ? inh.style : txStyle(txBody, ph);
      const paras = parseParagraphs(txBody, style);
      if (paras.length) {
        const bodyPr = txBody.getElementsByTagName("p:bodyPr")[0];
        const anchorAttr = bodyPr?.getAttribute("anchor") ?? "t";
        drawParagraphs(ctx, paras, boxPx(m, eff), anchorAttr === "ctr" ? "ctr" : anchorAttr === "b" ? "b" : "t");
      }
    }
    return;
  }

  if (tag === "p:pic") {
    const spPr = Array.from(el.children).find((c) => c.tagName === "p:spPr");
    const box = spPr ? xfrmBox(spPr) : null;
    if (!box) return;
    const blip = el.getElementsByTagName("a:blip")[0];
    const rid = blip?.getAttribute("r:embed");
    const path = rid ? s.rels.get(rid) : undefined;
    if (!path) return;
    const bmp = await imageBitmapOf(s.z, path);
    if (!bmp) return;
    const srcRect = el.getElementsByTagName("a:srcRect")[0];
    const sw = bmp.width, sh = bmp.height;
    const sl = Number(srcRect?.getAttribute("l") ?? 0) / 100000;
    const st = Number(srcRect?.getAttribute("t") ?? 0) / 100000;
    const sr = Number(srcRect?.getAttribute("r") ?? 0) / 100000;
    const sb = Number(srcRect?.getAttribute("b") ?? 0) / 100000;
    const p = boxPx(m, box);
    ctx.drawImage(
      bmp,
      sl * sw, st * sh, Math.max(1, (1 - sl - sr) * sw), Math.max(1, (1 - st - sb) * sh),
      p.x, p.y, p.w, p.h
    );
    bmp.close();
    return;
  }

  if (tag === "p:graphicFrame") {
    // tabel: p:xfrm (bukan a:xfrm) → a:graphic/a:graphicData/a:tbl
    const gfX = el.getElementsByTagName("p:xfrm")[0];
    const off = gfX?.getElementsByTagName("a:off")[0];
    const ext = gfX?.getElementsByTagName("a:ext")[0];
    const tbl = el.getElementsByTagName("a:tbl")[0];
    if (!off || !ext || !tbl) return; // chart/ole — dilewati
    const frame = {
      x: Number(off.getAttribute("x") ?? 0),
      y: Number(off.getAttribute("y") ?? 0),
      w: Number(ext.getAttribute("cx") ?? 0),
      h: Number(ext.getAttribute("cy") ?? 0),
    };
    const cols = Array.from(tbl.getElementsByTagName("a:gridCol")).map((g) =>
      Number(g.getAttribute("w") ?? 0)
    );
    const rows = Array.from(tbl.children).filter((c) => c.tagName === "a:tr");
    if (!cols.length || !rows.length) return;
    const totalW = cols.reduce((a, b) => a + b, 0) || frame.w;
    const totalH = rows.reduce((a, r) => a + Number(r.getAttribute("h") ?? 0), 0) || frame.h;
    const kx = frame.w / totalW;
    const ky = frame.h / totalH;

    // posisi sel absolut (EMU dunia, lalu transform)
    let ry = frame.y;
    for (const tr of rows) {
      const rh = Number(tr.getAttribute("h") ?? 0);
      let cx = frame.x;
      let ci = 0;
      for (const tc of Array.from(tr.children).filter((c) => c.tagName === "a:tc")) {
        const span = Math.max(1, Number(tc.getAttribute("gridSpan") ?? 1));
        let cw = 0;
        for (let k = 0; k < span && ci + k < cols.length; k++) cw += cols[ci + k]!;
        const cellBox = { x: cx, y: ry, w: cw, h: rh };
        const p = boxPx(m, cellBox);
        const tcPr = Array.from(tc.children).find((c) => c.tagName === "a:tcPr");
        const fill = tcPr ? solidFillOf(tcPr) : null;
        ctx.fillStyle = fill && fill !== "none" ? fill : "#ffffff";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "#c9c9c9";
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        const txBody = Array.from(tc.children).find((c) => c.tagName === "a:txBody");
        if (txBody) {
          const paras = parseParagraphs(txBody, defaultStyle(null));
          if (paras.length) {
            drawParagraphs(ctx, paras, { x: p.x + 2, y: p.y + 2, w: p.w - 4, h: p.h - 4 }, "t");
          }
        }
        cx += cw * kx;
        ci += span;
      }
      ry += rh;
    }
    return;
  }
}

/** Run teks di shape judul biasanya override gaya layout → cek ada a:rPr sendiri. */
function spTxOverride(el: Element): boolean {
  return !!el.getElementsByTagName("a:rPr")[0];
}

/** Posisi default placeholder kalau nggak ada xfrm di slide maupun layout (persen dari slide). */
function defaultPhBox(phType: string, slideW: number, slideH: number) {
  if (phType === "title" || phType === "ctrTitle") {
    return { x: slideW * 0.05, y: slideH * 0.06, w: slideW * 0.9, h: slideH * 0.16 };
  }
  if (phType === "subTitle") {
    return { x: slideW * 0.05, y: slideH * 0.24, w: slideW * 0.9, h: slideH * 0.1 };
  }
  return { x: slideW * 0.06, y: slideH * 0.2, w: slideW * 0.88, h: slideH * 0.7 };
}

/** Cari latar: slide bg → layout bg → putih. */
function bgColorOf(doc: Document): string | null {
  const bg = doc.getElementsByTagName("p:bg")[0];
  return bg ? solidFillOf(bg) : null;
}

/** Peta placeholder posisi+gaya dari layout (type:idx → box & style). */
function layoutPlaceholders(layoutDoc: Document): Map<string, { box: { x: number; y: number; w: number; h: number }; style: RunStyle }> {
  const map = new Map<string, { box: { x: number; y: number; w: number; h: number }; style: RunStyle }>();
  const spTree = layoutDoc.getElementsByTagName("p:spTree")[0];
  if (!spTree) return map;
  for (const sp of Array.from(spTree.getElementsByTagName("p:sp"))) {
    const key = phKey(sp);
    if (!key) continue;
    const spPr = Array.from(sp.children).find((c) => c.tagName === "p:spPr");
    const box = spPr ? xfrmBox(spPr) : null;
    if (!box) continue;
    const txBody = Array.from(sp.children).find((c) => c.tagName === "p:txBody");
    const phType = key.split(":")[0]!;
    map.set(key, { box, style: txBody ? txStyle(txBody, phType) : defaultStyle(phType) });
  }
  return map;
}

async function renderSlide(
  z: Unzipped,
  slidePath: string,
  slideW: number,
  slideH: number
): Promise<HTMLCanvasElement> {
  const raw = z[slidePath];
  if (!raw) throw new Error(`Slide ${slidePath} nggak ada di file.`);
  const doc = parseXml(dec(raw));
  if (!doc) throw new Error(`XML slide ${slidePath} rusak.`);

  const relsDir = slidePath.replace(/[^/]+$/, "");
  const rels = loadRels(z, `${relsDir}_rels/${slidePath.split("/").pop()}.rels`);

  // layout: rel yang Type-nya .../slideLayout
  let layoutDoc: Document | null = null;
  let layoutBg: string | null = null;
  let layoutPh = new Map<string, { box: { x: number; y: number; w: number; h: number }; style: RunStyle }>();
  for (const [id, path] of rels) {
    void id;
    if (path.includes("slideLayout")) {
      const lr = z[path];
      if (lr) {
        layoutDoc = parseXml(dec(lr));
        if (layoutDoc) {
          layoutBg = bgColorOf(layoutDoc);
          layoutPh = layoutPlaceholders(layoutDoc);
        }
      }
      break;
    }
  }
  void layoutDoc;

  const W = Math.round(slideW / EMU_PX);
  const H = Math.round(slideH / EMU_PX);
  const canvas = document.createElement("canvas");
  canvas.width = W * SS;
  canvas.height = H * SS;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SS, SS);
  ctx.fillStyle = bgColorOf(doc) ?? layoutBg ?? "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  const spTree = doc.getElementsByTagName("p:spTree")[0];
  if (spTree) {
    const s: SlideCtx = { z, rels, slideW, slideH, layoutPh, ctx };
    for (const child of Array.from(spTree.children)) {
      if (/^(p:sp|p:pic|p:grpSp|p:graphicFrame|p:cxnSp)$/.test(child.tagName)) {
        await renderNode(child, IDENT, s);
      }
    }
  }
  return canvas;
}

export async function pptxToPdf(
  file: File,
  onProgress?: ProgressFn,
  signal?: AbortSignal
): Promise<OutFile> {
  signal?.throwIfAborted();
  const buf = new Uint8Array(await file.arrayBuffer());
  let z: Unzipped;
  try {
    z = unzipSync(buf);
  } catch {
    throw new Error(`"${file.name}" bukan file PPTX (ZIP) yang valid. File .ppt lama harus disave ulang jadi .pptx dulu.`);
  }
  const presRaw = z["ppt/presentation.xml"];
  if (!presRaw) {
    throw new Error(`"${file.name}" kelihatannya bukan file PowerPoint (.pptx). Coba buka di PowerPoint lalu simpan ulang jadi .pptx ya.`);
  }
  const pres = parseXml(dec(presRaw));
  if (!pres) throw new Error("XML presentation rusak — file kemungkinan korup.");

  const sldSz = pres.getElementsByTagName("a:sldSz")[0];
  const slideW = Number(sldSz?.getAttribute("cx") ?? 9144000);
  const slideH = Number(sldSz?.getAttribute("cy") ?? 6858000);

  // urutan slide: p:sldIdLst → rels (fallback: urutan numerik file)
  const presRels = loadRels(z, "ppt/_rels/presentation.xml.rels");
  const slidePaths: string[] = [];
  for (const sld of Array.from(pres.getElementsByTagName("p:sldId"))) {
    const rid = sld.getAttribute("r:id");
    const p = rid ? presRels.get(rid) : undefined;
    if (p && z[p]) slidePaths.push(p);
  }
  if (!slidePaths.length) {
    for (const k of Object.keys(z)) {
      if (/^ppt\/slides\/slide\d+\.xml$/.test(k)) slidePaths.push(k);
    }
    slidePaths.sort(
      (a, b) => Number(a.match(/slide(\d+)/)![1]) - Number(b.match(/slide(\d+)/)![1])
    );
  }
  if (!slidePaths.length) throw new Error("Nggak ada slide sama sekali di file ini.");

  const pdf = await PDFDocument.create();
  for (let i = 0; i < slidePaths.length; i++) {
    signal?.throwIfAborted();
    let canvas: HTMLCanvasElement;
    try {
      canvas = await renderSlide(z, slidePaths[i]!, slideW, slideH);
    } catch (e) {
      throw new Error(`Slide ${i + 1} gagal dirender: ${e instanceof Error ? e.message : String(e)}`);
    }
    const png = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (!png) throw new Error("Browser gagal bikin PNG dari slide.");
    const img = await pdf.embedPng(new Uint8Array(await png.arrayBuffer()));
    const page = pdf.addPage([slideW / EMU_PT, slideH / EMU_PT]);
    page.drawImage(img, { x: 0, y: 0, width: slideW / EMU_PT, height: slideH / EMU_PT });
    canvas.width = canvas.height = 0; // lepas memori
    onProgress?.(i + 1, slidePaths.length);
  }
  const out = await pdf.save();
  return {
    name: `${file.name.replace(/\.[^.]+$/, "")}.pdf`,
    blob: new Blob([out as unknown as BlobPart], { type: "application/pdf" }),
  };
}