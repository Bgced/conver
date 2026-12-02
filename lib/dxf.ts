// language: TypeScript, file: lib/dxf.ts, runtime: browser.
// DXF AutoCAD -> PNG. Parser: dxf-parser (murni JS, jalan di browser).
// * DXF (teks) didukung; DWG biner TIDAK — harus disave ulang jadi DXF dulu.
// * Kita render entity gambar umum: LINE, LWPOLYLINE, POLYLINE, CIRCLE, ARC,
//   SPLINE, ELLIPSE, SOLID, POINT, TEXT/MTEXT + INSERT (block ditelusuri
//   dengan transform affin translate+rotate+scale, maks nesting 6).
// * Warna: warna entity (ACI) → layer → hitam. Kanvas putih, garis 1.6px.
// * Koordinat DXF Y ke atas, kanvas Y ke bawah — mapping manual (bukan
//   ctx.scale negatif) biar teks nggak terbalik.

import type { OutFile } from "./convert";

type P = { x: number; y: number };
// matriks affin standar: x' = a*x + c*y + e ; y' = b*x + d*y + f
type M = { a: number; b: number; c: number; d: number; e: number; f: number };

const IDENT: M = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

function apply(m: M, p: P): P {
  return { x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f };
}

/** compose: parent ∘ child (child dipakai dulu, baru dibungkus parent). */
function compose(parent: M, child: M): M {
  return {
    a: parent.a * child.a + parent.c * child.b,
    b: parent.b * child.a + parent.d * child.b,
    c: parent.a * child.c + parent.c * child.d,
    d: parent.b * child.c + parent.d * child.d,
    e: parent.a * child.e + parent.c * child.f + parent.e,
    f: parent.b * child.e + parent.d * child.f + parent.f,
  };
}

/** Transform INSERT: translate(ox,oy) ∘ rotate(rot derajat) ∘ scale(sx,sy). */
function insertMatrix(ox: number, oy: number, rotDeg: number, sx: number, sy: number): M {
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { a: sx * cos, b: sx * sin, c: -sy * sin, d: sy * cos, e: ox, f: oy };
}

type Prim =
  | { k: "poly"; pts: P[]; closed: boolean; col: string }
  | { k: "circle"; c: P; r: number; col: string }
  | { k: "solid"; pts: P[]; col: string }
  | { k: "text"; p: P; h: number; rot: number; str: string; col: string }
  | { k: "dot"; p: P; col: string };

/** RGB number (dari dxf-parser getAcadColor) → css. Warna putih dipaksa hitam biar kelihatan di kanvas putih. */
function rgbCss(v: number | undefined, fallback = "#111111"): string {
  if (typeof v !== "number" || !isFinite(v)) return fallback;
  const r = (v >> 16) & 0xff;
  const g = (v >> 8) & 0xff;
  const b = v & 0xff;
  if (r > 235 && g > 235 && b > 235) return "#111111";
  return `rgb(${r},${g},${b})`;
}

function entColor(ent: { color?: number; layer?: string }, layers: Record<string, { color?: number }> | undefined): string {
  if (typeof ent.color === "number") return rgbCss(ent.color);
  const lay = ent.layer ? layers?.[ent.layer] : undefined;
  if (lay && typeof lay.color === "number") return rgbCss(lay.color);
  return "#111111";
}

/** Buang kode format MTEXT/TEXT (\P, \f, {} dll) biar jadi teks polos. */
function plainText(s: string): string {
  return (s ?? "")
    .replace(/\\[fF][^;]*;/g, "")
    .replace(/\\[HWQATCc][^;]*;/g, "")
    .replace(/\\P/g, "\n")
    .replace(/[{}]/g, "")
    .replace(/\\\\/g, "\\");
}

function arcPts(c: P, r: number, a0: number, a1: number): P[] {
  // a0/a1 radian (dxf-parser sudah konversi derajat→radian)
  let span = a1 - a0;
  if (span <= 0) span += Math.PI * 2;
  const steps = Math.max(6, Math.ceil((span / (Math.PI * 2)) * 64));
  const pts: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = a0 + (span * i) / steps;
    pts.push({ x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) });
  }
  return pts;
}

interface DxfLike {
  entities?: unknown[];
  blocks?: Record<string, { entities?: unknown[] }>;
  layers?: Record<string, { color?: number }>;
}
type Ent = Record<string, unknown> & {
  type?: string;
  layer?: string;
  color?: number;
  start?: P;
  end?: P;
  center?: P;
  radius?: number;
  vertices?: P[];
  shape?: boolean;
  position?: P;
  height?: number;
  rotation?: number;
  text?: string;
  corners?: P[];
  controlPoints?: P[];
  fitPoints?: P[];
  majorAxisEndPoint?: P;
  axisRatio?: number;
  startAngle?: number;
  endAngle?: number;
  name?: string;
  scale?: { x?: number; y?: number };
};

export async function dxfToPng(file: File, signal?: AbortSignal): Promise<OutFile> {
  const { DxfParser } = await import("dxf-parser");
  signal?.throwIfAborted();
  const dxf = new DxfParser().parseSync(await file.text()) as DxfLike | null;
  if (!dxf) throw new Error(`File "${file.name}" bukan DXF valid atau rusak.`);

  const prims: Prim[] = [];

  const pushEntities = (list: Ent[] | undefined, m: M, depth: number): void => {
    if (!list || depth > 6) return;
    for (const ent of list) {
      const t = (ent.type ?? "").toUpperCase();
      const col = entColor(ent, dxf.layers);
      const tf = (p: P) => apply(m, p);
      switch (t) {
        case "LINE":
          if (ent.start && ent.end) prims.push({ k: "poly", pts: [tf(ent.start), tf(ent.end)], closed: false, col });
          break;
        case "LWPOLYLINE":
        case "POLYLINE":
          if (ent.vertices && ent.vertices.length > 1) {
            prims.push({ k: "poly", pts: ent.vertices.map(tf), closed: !!ent.shape, col });
          }
          break;
        case "CIRCLE":
          if (ent.center && ent.radius) {
            // radius kena scale → pakai rata-rata skala matriks
            const sc = (Math.abs(m.a) + Math.abs(m.d)) / 2 || 1;
            prims.push({ k: "circle", c: tf(ent.center), r: ent.radius * sc, col });
          }
          break;
        case "ARC":
          if (ent.center && ent.radius && ent.startAngle != null && ent.endAngle != null) {
            const sc = (Math.abs(m.a) + Math.abs(m.d)) / 2 || 1;
            const pts = arcPts(ent.center, ent.radius, ent.startAngle, ent.endAngle).map(tf);
            prims.push({ k: "poly", pts, closed: false, col });
          }
          break;
        case "ELLIPSE": {
          if (ent.center && ent.majorAxisEndPoint && ent.axisRatio) {
            const a0 = ent.startAngle ?? 0;
            const a1 = ent.endAngle ?? Math.PI * 2;
            let span = a1 - a0;
            if (span <= 0) span += Math.PI * 2;
            const steps = 48;
            const pts: P[] = [];
            const mx = ent.majorAxisEndPoint.x;
            const my = ent.majorAxisEndPoint.y;
            const aLen = Math.hypot(mx, my);
            const bLen = aLen * ent.axisRatio;
            const phi = Math.atan2(my, mx);
            for (let i = 0; i <= steps; i++) {
              const t = a0 + (span * i) / steps;
              const px = aLen * Math.cos(t);
              const py = bLen * Math.sin(t);
              pts.push({
                x: ent.center.x + px * Math.cos(phi) - py * Math.sin(phi),
                y: ent.center.y + px * Math.sin(phi) + py * Math.cos(phi),
              });
            }
            prims.push({ k: "poly", pts: pts.map(tf), closed: false, col });
          }
          break;
        }
        case "SPLINE": {
          const pts = (ent.fitPoints && ent.fitPoints.length > 1 ? ent.fitPoints : ent.controlPoints) ?? [];
          if (pts.length > 1) prims.push({ k: "poly", pts: pts.map(tf), closed: false, col });
          break;
        }
        case "SOLID":
          if (ent.corners && ent.corners.length >= 3) prims.push({ k: "solid", pts: ent.corners.map(tf), col });
          break;
        case "POINT":
          if (ent.position) prims.push({ k: "dot", p: tf(ent.position), col });
          break;
        case "TEXT":
        case "MTEXT": {
          const str = plainText(ent.text ?? "");
          if (str && ent.position) {
            // skala/rotasi dari blok induk ikut kena (INSERT biasanya nge-scale teks)
            const sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
            const extraRot = (Math.atan2(m.b, m.a) * 180) / Math.PI;
            prims.push({
              k: "text",
              p: tf(ent.position),
              h: (ent.height || 2.5) * sc,
              rot: (ent.rotation ?? 0) + extraRot,
              str,
              col,
            });
          }
          break;
        }
        case "INSERT": {
          if (ent.name && dxf.blocks?.[ent.name] && depth <= 6) {
            const sc = ent.scale ?? {};
            const im = insertMatrix(
              ent.position?.x ?? 0,
              ent.position?.y ?? 0,
              ent.rotation ?? 0,
              sc.x ?? 1,
              sc.y ?? 1
            );
            pushEntities(dxf.blocks[ent.name]?.entities as Ent[] | undefined, compose(m, im), depth + 1);
          }
          break;
        }
        default:
          // DIMENSION/3DFACE/HATCH dll dilewati — ngarang hasilnya lebih buruk daripada skip.
          break;
      }
    }
  };

  pushEntities((dxf.entities ?? []) as Ent[], IDENT, 0);

  if (prims.length === 0) {
    throw new Error(
      `Nggak ada objek gambar yang bisa dirender di "${file.name}". Kalau isinya blok/teks doang atau file DWG, coba save ulang jadi DXF dari AutoCAD dulu.`
    );
  }

  // --- bounds ---
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const acc = (p: P) => {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  };
  for (const pr of prims) {
    if (pr.k === "circle") {
      acc({ x: pr.c.x - pr.r, y: pr.c.y - pr.r });
      acc({ x: pr.c.x + pr.r, y: pr.c.y + pr.r });
    } else if (pr.k === "text") {
      // perkiraan lebar teks
      const lines = pr.str.split("\n");
      const w = Math.max(...lines.map((l) => l.length)) * pr.h * 0.6;
      acc(pr.p);
      acc({ x: pr.p.x + w, y: pr.p.y + pr.h * lines.length });
    } else if (pr.k === "dot") acc(pr.p);
    else for (const p of pr.pts) acc(p);
  }
  if (!isFinite(minX) || maxX <= minX || maxY <= minY) {
    // ruang nol → pakai kotak default
    minX = 0; minY = 0; maxX = 100; maxY = 100;
  }

  const PAD = 32;
  const MAXPX = 2200;
  const s = Math.min((MAXPX - PAD * 2) / (maxX - minX), (MAXPX - PAD * 2) / (maxY - minY));
  const W = Math.max(64, Math.ceil((maxX - minX) * s) + PAD * 2);
  const H = Math.max(64, Math.ceil((maxY - minY) * s) + PAD * 2);
  const X = (x: number) => (x - minX) * s + PAD;
  const Y = (y: number) => (maxY - y) * s + PAD; // DXF Y ke atas

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1.6;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  for (const pr of prims) {
    ctx.strokeStyle = pr.col;
    ctx.fillStyle = pr.col;
    if (pr.k === "poly") {
      ctx.beginPath();
      pr.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(X(p.x), Y(p.y)) : ctx.lineTo(X(p.x), Y(p.y))));
      if (pr.closed) ctx.closePath();
      ctx.stroke();
    } else if (pr.k === "circle") {
      ctx.beginPath();
      ctx.arc(X(pr.c.x), Y(pr.c.y), Math.max(0.75, pr.r * s), 0, Math.PI * 2);
      ctx.stroke();
    } else if (pr.k === "solid") {
      ctx.beginPath();
      pr.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(X(p.x), Y(p.y)) : ctx.lineTo(X(p.x), Y(p.y))));
      ctx.closePath();
      ctx.fill();
    } else if (pr.k === "dot") {
      ctx.fillRect(X(pr.p.x) - 1.5, Y(pr.p.y) - 1.5, 3, 3);
    } else if (pr.k === "text") {
      const lines = pr.str.split("\n");
      const fontPx = Math.max(6, pr.h * s);
      ctx.save();
      ctx.translate(X(pr.p.x), Y(pr.p.y));
      ctx.rotate((-pr.rot * Math.PI) / 180);
      ctx.font = `${fontPx}px system-ui, sans-serif`;
      ctx.textBaseline = "alphabetic";
      lines.forEach((line, i) => ctx.fillText(line, 0, i * fontPx * 1.25 + fontPx * 0.85));
      ctx.restore();
    }
  }

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("Kanvas PNG gagal dibuat browser ini.");
  return { name: `${file.name.replace(/\.[^.]+$/, "")}.png`, blob };
}