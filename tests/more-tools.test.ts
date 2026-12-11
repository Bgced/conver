// language: TypeScript, file: tests/more-tools.test.ts, runtime: Node (vitest, fungsi murni).
// Gate 10 tool baru (more.ts): slug masuk registry, SEO lengkap, loadEntry benar,
// plus parser JPEG-preview RAW (findEmbeddedJpegs) pada TIFF sintetis.
import { describe, expect, it } from "vitest";
import { MORE_ENTRIES } from "@/lib/registry/more";
import { SEO } from "@/lib/registry/seo-texts";
import { findEmbeddedJpegs } from "@/lib/raw";

const NEW_IDS = [
  "ppt-ke-pdf",
  "psd-ke-jpg",
  "raw-ke-jpg",
  "cad-ke-png",
  "jpg-ke-webp",
  "png-ke-webp",
  "webp-ke-jpg",
  "webp-ke-png",
  "xlsx-ke-json",
  "json-ke-xlsx",
  "scan-dokumen",
];

describe("MORE_ENTRIES: 11 entry (10 format/konversi + scan dokumen)", () => {
  it("id persis sesuai spec", () => {
    expect(MORE_ENTRIES.map((e) => e.id).sort()).toEqual([...NEW_IDS].sort());
  });

  it("tiap tool punya field wajib + SEO lengkap", () => {
    for (const e of MORE_ENTRIES) {
      expect(e.name, e.id).toBeTruthy();
      expect(e.desc, e.id).toBeTruthy();
      expect(e.icon, e.id).toBeTruthy();
      expect(e.accept, e.id).toBeTruthy();
      expect(e.run, e.id).toBeTypeOf("function");

      const s = SEO[e.id];
      expect(s, `SEO hilang untuk ${e.id}`).toBeTruthy();
      expect(s!.title.length, `${e.id} title > 60`).toBeLessThanOrEqual(60);
      expect(s!.h1, e.id).toBe(e.name);
      expect(s!.body.length, e.id).toBeGreaterThanOrEqual(3);
      expect(s!.faq.length, e.id).toBeGreaterThanOrEqual(4);
      expect(s!.description.length, `${e.id} desc`).toBeGreaterThan(80);
    }
  });

  it("konversi gambar punya slider kualitas, tool tanpa opsi nggak ngarang", () => {
    for (const e of MORE_ENTRIES) {
      const q = e.opts?.find((o) => o.key === "quality");
      if (["jpg-ke-webp", "png-ke-webp", "webp-ke-jpg", "psd-ke-jpg", "scan-dokumen"].includes(e.id)) {
        expect(q, `${e.id} harus punya opt quality`).toBeTruthy();
      } else {
        expect(q, `${e.id} seharusnya tanpa opt quality`).toBeUndefined();
      }
    }
  });
});

describe("registry: allSlugs + loadEntry ngenalin tool baru", () => {
  // Import registry = 68 tool + dynamic imports berat; di mesin sibuk bisa lebih
  // dari 5s (default vitest) padahal test-nya sehat, jadi timeout-nya naik.
  it("semua slug baru masuk allSlugs (sitemap/generateStaticParams ikut)", async () => {
    const { allSlugs } = await import("@/lib/registry");
    const slugs = await allSlugs();
    for (const id of NEW_IDS) expect(slugs, id).toContain(id);
    expect(slugs.length).toBe(68);
  }, 60000);

  it("loadEntry balikin source 'extra' + seo dari seo-texts", async () => {
    const { loadEntry } = await import("@/lib/registry");
    const e = (await loadEntry("raw-ke-jpg")) as unknown as { source: string; cat: string; seo: { h1: string; faq: unknown[] } };
    expect(e.source).toBe("extra");
    expect(e.cat).toBe("gambar");
    expect(e.seo.h1).toBe("RAW ke JPG");
    expect(e.seo.faq.length).toBeGreaterThanOrEqual(4);
  });
});

/** TIFF LE sintetis: IFD0 (1 entri) + IFD1 berisi tag 0x0201/0x0202 ke JPEG palsu. */
function syntheticRaw(jpeg: Uint8Array): Uint8Array {
  // layout: [0..7] header | [8..9] n=0 (dummy IFD0 biar next-IFD dites) ...
  // IFD0 di 8: n=0 entri, next-IFD -> 10+... dipakai buat naro IFD1 di 16.
  const buf = new Uint8Array(16 + 2 + 2 * 12 + 4 + jpeg.length);
  buf.set([0x49, 0x49, 0x2a, 0x00]); // II + magic 42
  const dv = new DataView(buf.buffer);
  dv.setUint32(4, 8, true); // IFD0 offset
  dv.setUint16(8, 0, true); // IFD0 tanpa entri
  dv.setUint32(10, 16, true); // next-IFD = IFD1
  dv.setUint16(16, 2, true); // IFD1: 2 entri
  const jpegOff = 16 + 2 + 2 * 12 + 4;
  // tag 0x0201 JPEGInterchangeFormat (LONG, count 1, value = offset)
  dv.setUint16(18, 0x0201, true);
  dv.setUint16(20, 4, true);
  dv.setUint32(22, 1, true);
  dv.setUint32(26, jpegOff, true);
  // tag 0x0202 JPEGInterchangeFormatLength (LONG, count 1)
  dv.setUint16(30, 0x0202, true);
  dv.setUint16(32, 4, true);
  dv.setUint32(34, 1, true);
  dv.setUint32(38, jpeg.length, true);
  dv.setUint32(40, 0, true); // tanpa IFD2
  buf.set(jpeg, jpegOff);
  return buf;
}

describe("findEmbeddedJpegs: ekstrak preview dari RAW", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 0xff, 0xd9]);

  it("nemuin JPEG preview di IFD1 dari TIFF sintetis", () => {
    const hits = findEmbeddedJpegs(syntheticRaw(jpeg));
    expect(hits.length).toBe(1);
    expect(hits[0]!.len).toBe(jpeg.length);
    expect(hits[0]!.off).toBe(16 + 2 + 2 * 12 + 4);
  });

  it("bukan TIFF / bukan JPEG valid → kosong, bukan throw", () => {
    expect(findEmbeddedJpegs(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]))).toEqual([]);
    const notJpeg = syntheticRaw(new Uint8Array([0x00, 0x11, 0x22]));
    expect(findEmbeddedJpegs(notJpeg)).toEqual([]); // nggak mulai dari FF D8
  });
});