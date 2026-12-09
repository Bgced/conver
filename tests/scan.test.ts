// language: TypeScript, file: tests/scan.test.ts, runtime: vitest (node).
// Tes fungsi murni scanner dokumen: Otsu, persentil, deteksi quad (sintetis),
// pemetaan bilinear, dan kurva putih. Tanpa canvas — ImageData dipalsukan.
import { describe, it, expect } from "vitest";
import {
  otsu,
  percentile,
  detectQuad,
  quadPoint,
  whitePoint,
  histogram,
  applyScanCurve,
  expandQuad,
  whiteOutQuad,
  whiteboardCurve,
  type Quad,
} from "@/lib/scan";
import { loadEntry, allSlugs } from "@/lib/registry";
import { SEO } from "@/lib/registry/seo-texts";

/** Bikin RGBA sintetis: latar `bg`, persegi `fg` di [x0,x1)x[y0,y1). */
function synthetic(w: number, h: number, bg: number, rect: [number, number, number, number] | null) {
  const data = new Uint8ClampedArray(w * h * 4);
  const [x0, y0, x1, y1] = rect ?? [0, 0, 0, 0];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = rect && x >= x0 && x < x1 && y >= y0 && y < y1 ? fg(bg + 170) : bg;
      const i = (y * w + x) * 4;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  return data;
}
const fg = (v: number) => Math.min(255, v);

describe("otsu + percentile", () => {
  it("memisah dua puncak histogram", () => {
    const hist = new Uint32Array(256);
    for (let i = 40; i <= 60; i++) hist[i] = 500; // meja gelap
    for (let i = 200; i <= 220; i++) hist[i] = 500; // kertas terang
    const t = otsu(hist, 500 * 42);
    expect(t).toBeGreaterThanOrEqual(60);
    expect(t).toBeLessThan(200);
  });

  it("persentil ambil nilai distribusi yang benar", () => {
    const hist = new Uint32Array(256);
    hist[30] = 50;
    hist[215] = 950;
    expect(percentile(hist, 1000, 0.02)).toBe(30);
    expect(percentile(hist, 1000, 0.97)).toBe(215);
    expect(percentile(hist, 1000, 0.99)).toBe(215);
  });
});

describe("detectQuad", () => {
  it("nangkep persegi kertas terang di latar gelap", () => {
    const w = 400;
    const h = 300;
    const rect: [number, number, number, number] = [40, 40, 360, 260];
    const quad = detectQuad(synthetic(w, h, 60, rect), w, h);
    expect(quad).not.toBeNull();
    const [tl, tr, br, bl] = quad!;
    // toleransi 12px (downsample ke 192 lebar + blur radius 2)
    expect(Math.abs(tl.x - 40)).toBeLessThan(12);
    expect(Math.abs(tl.y - 40)).toBeLessThan(12);
    expect(Math.abs(br.x - 359)).toBeLessThan(12);
    expect(Math.abs(br.y - 259)).toBeLessThan(12);
    expect(Math.abs(tr.x - 359)).toBeLessThan(12);
    expect(Math.abs(bl.y - 259)).toBeLessThan(12);
  });

  it("frame seragam terang -> null (nggak ada kertas yang bisa dicrop)", () => {
    const w = 300;
    const h = 200;
    expect(detectQuad(synthetic(w, h, 230, null), w, h)).toBeNull();
  });

  it("frame seragam gelap -> null", () => {
    const w = 300;
    const h = 200;
    expect(detectQuad(synthetic(w, h, 50, null), w, h)).toBeNull();
  });
});

describe("quadPoint (warp bilinear)", () => {
  const q = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 50 },
    { x: 0, y: 50 },
  ] as const;

  it("sudut unit square jatuh persis di sudut quad", () => {
    expect(quadPoint(q as never, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(quadPoint(q as never, 1, 0)).toEqual({ x: 100, y: 0 });
    expect(quadPoint(q as never, 1, 1)).toEqual({ x: 100, y: 50 });
    expect(quadPoint(q as never, 0, 1)).toEqual({ x: 0, y: 50 });
  });

  it("titik tengah jatuh di tengah quad", () => {
    const p = quadPoint(q as never, 0.5, 0.5);
    expect(p.x).toBeCloseTo(50);
    expect(p.y).toBeCloseTo(25);
  });
});

describe("kurva putih scan", () => {
  it("whitePoint: kertas p97 + tinta p2, kontras lemah -> default", () => {
    const strong = new Uint32Array(256);
    strong[30] = 50;
    strong[215] = 950;
    expect(whitePoint(strong, 1000)).toEqual({ black: 30, white: 215 });

    const flat = new Uint32Array(256);
    for (let i = 100; i <= 120; i++) flat[i] = 48;
    expect(whitePoint(flat, 1000)).toEqual({ black: 0, white: 255 });
  });

  it("applyScanCurve: kertas naik ke putih, tinta turun ke hitam", () => {
    const img = {
      data: new Uint8ClampedArray([30, 30, 30, 255, 120, 120, 120, 255, 215, 215, 215, 255]),
      width: 3,
      height: 1,
    } as unknown as ImageData;
    applyScanCurve(img, 30, 215);
    const d = img.data;
    expect(d[0]).toBe(0); // tinta -> hitam
    expect(d[8]).toBe(255); // kertas -> putih
    expect(d[4]).toBeGreaterThan(90);
    expect(d[4]).toBeLessThan(160); // midtone dijaga di tengah
  });

  it("histogram RGBA ambil max channel (kertas kekuningan tetap kebaca terang)", () => {
    const data = new Uint8ClampedArray([200, 190, 150, 255]);
    const hist = histogram(data);
    expect(hist[200]).toBe(1);
  });
});

describe("putih total di luar kertas (ala CamScanner)", () => {
  it("expandQuad melebarkan sudut tapi tetap di dalam frame", () => {
    const q: Quad = [
      { x: 10, y: 10 },
      { x: 90, y: 10 },
      { x: 90, y: 90 },
      { x: 10, y: 90 },
    ];
    const out = expandQuad(q, 100, 100, 0.02);
    expect(out[0]!.x).toBeLessThan(10);
    expect(out[0]!.y).toBeLessThan(10);
    expect(out[0]!.x).toBeGreaterThanOrEqual(0);
    expect(out[2]!.x).toBeLessThanOrEqual(99);
  });

  it("whiteOutQuad memutihkan luar kertas, isi kertas tidak disentuh", () => {
    const w = 10;
    const h = 10;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 100;
      data[i + 1] = 100;
      data[i + 2] = 100;
      data[i + 3] = 255;
    }
    const img = { data, width: w, height: h } as unknown as ImageData;
    const q: Quad = [
      { x: 3, y: 3 },
      { x: 7, y: 3 },
      { x: 7, y: 7 },
      { x: 3, y: 7 },
    ];
    whiteOutQuad(img, q);
    const px = (x: number, y: number) => data[(y * w + x) * 4];
    expect(px(0, 0)).toBe(255);
    expect(px(9, 9)).toBe(255);
    expect(px(0, 5)).toBe(255);
    expect(px(5, 5)).toBe(100);
  });
  it("whiteboardCurve: papan terang jadi putih penuh, tulisan spidol tetap gelap", () => {
    const w = 4;
    const h = 2;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      const board = i < (w * h * 4) / 2;
      const v = board ? 212 : 70;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    const img = { data, width: w, height: h } as unknown as ImageData;
    whiteboardCurve(img);
    const px = (x: number, y: number) => data[(y * w + x) * 4];
    expect(px(0, 0)).toBe(255); // papan -> putih bersih
    expect(px(3, 0)).toBe(255); // papan
    expect(px(2, 1)).toBeLessThan(80); // tulisan tetap gelap
  });
});

describe("registry scan-dokumen", () => {
  it("entry ada, camera flag nyala, SEO lengkap", async () => {
    expect(await allSlugs()).toContain("scan-dokumen");
    const entry = (await loadEntry("scan-dokumen")) as unknown as { source: string; camera?: boolean; exts: string[] };
    expect(entry.exts).toContain("heic");
    expect(entry.camera).toBe(true);
    const seo = SEO["scan-dokumen"];
    expect(seo.h1).toBe("Scan Dokumen");
    expect(seo.faq.length).toBeGreaterThanOrEqual(3);
    expect(seo.title.length).toBeLessThanOrEqual(60);
  });
});