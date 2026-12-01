// language: TypeScript, file: tests/magic.test.ts, runtime: Node (vitest, fungsi murni)
import { describe, expect, it } from "vitest";
import { INVALID, detectImageKind, kindLabel, kindMime } from "@/lib/image/magic";

function bytes(...values: number[]): Uint8Array {
  return new Uint8Array(values);
}

function text(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

/** Header palsu: teks yang keliatan "seperti" format tapi byte-nya beda. */
function fakeHeader(head: string, size = 64): Uint8Array {
  const out = new Uint8Array(size);
  const t = text(head);
  out.set(t.subarray(0, Math.min(t.length, size)));
  return out;
}

function ftyp(majorBrand: string, compat: string[] = []): Uint8Array {
  const out = new Uint8Array(16 + compat.length * 4);
  const t = text(`\x00\x00\x00\x18ftyp${majorBrand}\x00\x00\x00\x00${compat.join("")}`);
  out.set(t.subarray(0, out.length));
  // tulis manual biar eksak
  out[4] = 0x66; out[5] = 0x74; out[6] = 0x79; out[7] = 0x70; // "ftyp"
  for (let i = 0; i < 4; i++) out[8 + i] = majorBrand.charCodeAt(i);
  let at = 16;
  for (const brand of compat) {
    for (let i = 0; i < 4; i++) out[at + i] = brand.charCodeAt(i);
    at += 4;
  }
  return out;
}

describe("detectImageKind: format asli", () => {
  it("JPEG", () => {
    expect(detectImageKind(bytes(0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10))).toBe("jpg");
  });

  it("PNG", () => {
    expect(detectImageKind(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00))).toBe("png");
  });

  it("WebP (RIFF + WEBP)", () => {
    const b = new Uint8Array(32);
    b.set(text("RIFF"), 0);
    b.set(text("WEBP"), 8);
    expect(detectImageKind(b)).toBe("webp");
  });

  it("GIF87a dan GIF89a", () => {
    expect(detectImageKind(text("GIF87a...."))).toBe("gif");
    expect(detectImageKind(text("GIF89a...."))).toBe("gif");
  });

  it("BMP", () => {
    expect(detectImageKind(text("BM\x40\x00...."))).toBe("bmp");
  });

  it("ICO (reserved 0, type 1)", () => {
    expect(detectImageKind(bytes(0x00, 0x00, 0x01, 0x00, 0x02, 0x00))).toBe("ico");
  });

  it("TIFF little & big endian", () => {
    expect(detectImageKind(bytes(0x49, 0x49, 0x2a, 0x00, 0x08))).toBe("tiff");
    expect(detectImageKind(bytes(0x4d, 0x4d, 0x00, 0x2a, 0x08))).toBe("tiff");
  });

  it("AVIF dari brand ftyp", () => {
    expect(detectImageKind(ftyp("avif"))).toBe("avif");
    expect(detectImageKind(ftyp("avis"))).toBe("avif");
  });

  it("HEIC dari brand ftyp", () => {
    expect(detectImageKind(ftyp("heic"))).toBe("heic");
    expect(detectImageKind(ftyp("heix"))).toBe("heic");
    // mif1 generik + brand kompatibel avif -> avif; tanpa avif -> heic
    expect(detectImageKind(ftyp("mif1", ["mif1", "avif"]))).toBe("avif");
    expect(detectImageKind(ftyp("mif1", ["mif1", "heic"]))).toBe("heic");
    expect(detectImageKind(ftyp("mif1"))).toBe("heic");
    expect(detectImageKind(ftyp("msf1"))).toBe("heic");
  });

  it("SVG dari teks 512 byte pertama", () => {
    const svg = text('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="10"></svg>');
    expect(detectImageKind(svg)).toBe("svg");
    // <svg muncul setelah 512 byte pertama -> bukan SVG
    const far = text(`${"x".repeat(600)}<svg/>`);
    expect(detectImageKind(far)).toBeNull();
  });
});

describe("detectImageKind: header palsu & bukan gambar", () => {
  it("file kosong -> null (INVALID)", () => {
    expect(detectImageKind(new Uint8Array(0))).toBeNull();
    expect(INVALID).toBeNull();
  });

  it("teks biasa / ekstensi bohong -> null", () => {
    expect(detectImageKind(text("ini bukan gambar sama sekali"))).toBeNull();
    expect(detectImageKind(text("<?php echo 'png'; ?>"))).toBeNull();
    expect(detectImageKind(text("<svg"))).not.toBeNull(); // memang svg
  });

  it("RIFF tapi bukan WEBP (mis. WAV) -> null", () => {
    const b = new Uint8Array(32);
    b.set(text("RIFF"), 0);
    b.set(text("WAVE"), 8);
    expect(detectImageKind(b)).toBeNull();
  });

  it("ftyp tapi video (bukan gambar) -> null", () => {
    expect(detectImageKind(ftyp("isom"))).toBeNull();
    expect(detectImageKind(ftyp("M4A "))).toBeNull();
  });

  it("magic JPEG ketemu di tengah tapi byte pertama teks -> null", () => {
    const b = text("sekian dulu ");
    const tail = bytes(0xff, 0xd8, 0xff, 0xe0);
    const merged = new Uint8Array(b.length + tail.length);
    merged.set(b, 0);
    merged.set(tail, b.length);
    expect(detectImageKind(merged)).toBeNull();
  });

  it("BM tapi file jauh lebih pendek dari header BMP tetap kebaca", () => {
    expect(detectImageKind(text("BM"))).toBe("bmp");
  });

  it("byte pendek nggak bikin error", () => {
    expect(detectImageKind(bytes(0x00))).toBeNull();
    expect(detectImageKind(bytes(0xff, 0xd8))).toBeNull(); // JPEG tapi kependekan
    expect(detectImageKind(text("RIFF"))).toBeNull();
  });
});

describe("kindLabel & kindMime", () => {
  it("label ramah tiap format", () => {
    expect(kindLabel("jpg")).toBe("JPG");
    expect(kindLabel("webp")).toBe("WebP");
    expect(kindLabel("unknown")).toBe("format nggak dikenal");
  });

  it("mime per format", () => {
    expect(kindMime("png")).toBe("image/png");
    expect(kindMime("svg")).toBe("image/svg+xml");
    expect(kindMime("unknown")).toBeNull();
  });
});