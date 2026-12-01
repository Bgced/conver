// language: TypeScript, file: tests/ico.test.ts, runtime: Node (vitest, fungsi murni)
import { describe, expect, it } from "vitest";
import { buildIco, firstIcoPng, parseIcoEntries, parseIcoSizes } from "@/lib/image/ico";

/** Payload "PNG" palsu: magic yang benar, isinya acak (cukup buat tes layout). */
function fakePng(size: number, seed: number): Uint8Array {
  const buf = new Uint8Array(8 + size);
  buf[0] = 0x89; buf[1] = 0x50; buf[2] = 0x4e; buf[3] = 0x47;
  buf[4] = 0x0d; buf[5] = 0x0a; buf[6] = 0x1a; buf[7] = 0x0a;
  for (let i = 8; i < buf.length; i++) buf[i] = (seed * 31 + i) % 256;
  return buf;
}

function le4(v: number, buf: Uint8Array, at: number): void {
  buf[at] = v & 0xff;
  buf[at + 1] = (v >> 8) & 0xff;
  buf[at + 2] = (v >> 16) & 0xff;
  buf[at + 3] = (v >>> 24) & 0xff;
}

describe("buildIco: layout byte", () => {
  it("header ICONDIR 6 byte + 1 entry (ukuran 32)", () => {
    const png = fakePng(50, 1);
    const ico = buildIco([{ size: 32, png }]);

    const expectedLen = 6 + 16 + png.length;
    expect(ico.length).toBe(expectedLen);

    // ICONDIR: reserved 0, type 1 (ICO), count 1
    expect(ico[0]).toBe(0);
    expect(ico[1]).toBe(0);
    expect(ico[2]).toBe(1);
    expect(ico[3]).toBe(0);
    expect((ico[4] ?? 0) | ((ico[5] ?? 0) << 8)).toBe(1);

    // ICONDIRENTRY (base 6): w, h, colors, reserved | planes LE16 | bpp LE16 | size LE32 | offset LE32
    expect(ico[6]).toBe(32);  // lebar
    expect(ico[7]).toBe(32);  // tinggi
    expect(ico[8]).toBe(0);   // color count
    expect(ico[9]).toBe(0);   // reserved
    expect(readLe16(ico, 10)).toBe(0);   // color planes
    expect(readLe16(ico, 12)).toBe(32);  // bits per pixel

    // ukuran data + offset payload
    expect(readLe32(ico, 14)).toBe(png.length);
    expect(readLe32(ico, 18)).toBe(22); // 6 + 16
    expect(Array.from(ico.slice(22))).toEqual(Array.from(png));
  });

  it("multi entry: offset numpuk benar, urutan dipertahankan", () => {
    const png16 = fakePng(100, 1);
    const png32 = fakePng(200, 2);
    const png256 = fakePng(400, 3);
    const ico = buildIco([
      { size: 16, png: png16 },
      { size: 32, png: png32 },
      { size: 256, png: png256 },
    ]);

    const base0 = 6;
    const base1 = 6 + 16;
    const base2 = 6 + 32;
    const off0 = 6 + 48;
    const off1 = off0 + png16.length;
    const off2 = off1 + png32.length;

    expect(readLe32(ico, base0 + 8)).toBe(png16.length);
    expect(readLe32(ico, base0 + 12)).toBe(off0);
    expect(readLe32(ico, base1 + 8)).toBe(png32.length);
    expect(readLe32(ico, base1 + 12)).toBe(off1);
    expect(readLe32(ico, base2 + 8)).toBe(png256.length);
    expect(readLe32(ico, base2 + 12)).toBe(off2);
    expect(ico.length).toBe(off2 + png256.length);

    // 256 px -> byte lebar/tinggi wajib 0 (konvensi ikon)
    expect(ico[base2]).toBe(0);
    expect(ico[base2 + 1]).toBe(0);
    expect(ico[base0]).toBe(16);
    expect(ico[base1]).toBe(32);

    expect(Array.from(ico.subarray(off1, off1 + png32.length))).toEqual(Array.from(png32));
  });

  it("byte lebar/tinggi 0 dipakai buat 256", () => {
    const png = fakePng(64, 9);
    const ico = buildIco([{ size: 256, png }]);
    expect(ico[6]).toBe(0);
    expect(ico[7]).toBe(0);
  });
});

describe("buildIco: validasi input", () => {
  it("entri kosong -> Error", () => {
    expect(() => buildIco([])).toThrow(/Nggak ada ukuran/);
  });

  it("ukuran diluar 1-256 -> Error", () => {
    expect(() => buildIco([{ size: 0, png: fakePng(1, 1) }])).toThrow(/nggak valid/);
    expect(() => buildIco([{ size: 512, png: fakePng(1, 1) }])).toThrow(/nggak valid/);
    expect(() => buildIco([{ size: 10.5, png: fakePng(1, 1) }])).toThrow(/nggak valid/);
  });
});

describe("parseIcoSizes / parseIcoEntries: roundtrip + validasi", () => {
  it("roundtrip sizes", () => {
    const entries = [
      { size: 16, png: fakePng(10, 1) },
      { size: 32, png: fakePng(20, 2) },
      { size: 256, png: fakePng(40, 3) },
    ];
    expect(parseIcoSizes(buildIco(entries))).toEqual([16, 32, 256]);
    expect(parseIcoEntries(buildIco(entries)).map((e) => e.size)).toEqual([16, 32, 256]);
  });

  it("buffer pendek -> Error", () => {
    expect(() => parseIcoSizes(new Uint8Array([0, 0, 1, 0, 1, 0]))).toThrow(/rusak|nggak valid|ikon/);
  });

  it("header bukan ICO -> Error", () => {
    const bad = new Uint8Array([1, 0, 1, 0, 1, 0, ...new Array(16).fill(0)]);
    expect(() => parseIcoSizes(bad)).toThrow(/nggak valid/);
  });

  it("count 0 -> Error", () => {
    const zero = new Uint8Array([0, 0, 1, 0, 0, 0]);
    expect(() => parseIcoSizes(zero)).toThrow(/nggak punya gambar/);
  });

  it("offset payload keluar dari buffer -> Error", () => {
    const ok = new Uint8Array([0, 0, 1, 0, 1, 0]);
    const e = new Uint8Array(ok.length + 16 + 10);
    e.set(ok);
    e[10] = 16; e[11] = 16;            // lebar/tinggi
    le4(10, e, 14);                    // ukuran data
    le4(9999, e, 18);                  // offset absurd
    expect(() => parseIcoEntries(e)).toThrow(/hilang|rusak/);
  });

  it("firstIcoPng ambil entry PNG terbesar; null kalau bukan PNG", () => {
    const small = fakePng(10, 1);
    const big = fakePng(30, 2);
    const entries = [
      { size: 16, png: small },
      { size: 32, png: big },
    ];
    const ico = buildIco(entries);
    expect(Array.from(firstIcoPng(ico) ?? [])).toEqual(Array.from(big));

    // Header valid (type 1, count 1) tapi payload bukan PNG -> harus null.
    const notPng = new Uint8Array([0, 0, 1, 0, 1, 0]);
    const e2 = new Uint8Array(notPng.length + 16 + 8);
    e2.set(notPng);
    e2[10] = 16; e2[11] = 16;
    le4(8, e2, 14);
    le4(22, e2, 18);
    e2.set([1, 2, 3, 4, 5, 6, 7, 8], 22);
    expect(firstIcoPng(e2)).toBeNull();
  });
});

/* ------------------------------- helpers ------------------------------- */
function readLe16(buf: Uint8Array, at: number): number {
  return (buf[at] ?? 0) | ((buf[at + 1] ?? 0) << 8);
}

function readLe32(buf: Uint8Array, at: number): number {
  return (buf[at] ?? 0) | ((buf[at + 1] ?? 0) << 8) | ((buf[at + 2] ?? 0) << 16) | ((buf[at + 3] ?? 0) << 24);
}