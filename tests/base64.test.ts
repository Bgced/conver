// language: TypeScript, file: tests/base64.test.ts, runtime: Node (vitest, fungsi murni)
import { describe, expect, it } from "vitest";
import {
  decodeBase64,
  encodeBase64,
  guessMime,
  normalizeBase64,
  parseDataUri,
  stripWhitespace,
  wrapBase64,
} from "@/lib/image/base64";

function bytes(...values: number[]): Uint8Array {
  return new Uint8Array(values);
}

describe("roundtrip encode -> decode", () => {
  it("byte acak balik lagi persis", () => {
    // Input kosong sengaja DI LUAR loop: decodeBase64("") wajib melempar
    // (lihat test "kosong -> Error ramah"); file kosong ditolak di upstream.
    for (const src of [
      bytes(0x00),
      bytes(0x00, 0x01),
      bytes(0x00, 0x01, 0x02),
      bytes(0xff, 0xd8, 0xff, 0xe0, 0x11, 0x22, 0x33),
      Uint8Array.from({ length: 300 }, (_, i) => (i * 7) % 256),
    ]) {
      const decoded = decodeBase64(encodeBase64(src));
      expect(Array.from(decoded)).toEqual(Array.from(src));
    }
  });

  it("panjang kelipatan 4 + padding benar", () => {
    expect(encodeBase64(text("f"))).toMatch(/==$/);
    expect(encodeBase64(text("fo"))).toMatch(/=$/);
    expect(encodeBase64(text("foo"))).not.toMatch(/=$/);
    expect(encodeBase64(text("fooba"))).toMatch(/=$/); // 5 byte -> sisanya 1 byte
    expect(encodeBase64(text("foobar"))).not.toMatch(/=$/); // 6 byte -> pas, tanpa padding
  });
});

function text(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

describe("data URI", () => {
  it("prefix dipotong, mime kebaca", () => {
    const parsed = parseDataUri("data:image/png;base64,iVBORw0KGgo=");
    expect(parsed.mime).toBe("image/png");
    expect(parsed.body).toBe("iVBORw0KGgo=");
  });

  it("tanpa prefix balikin body apa adanya", () => {
    const parsed = parseDataUri("  iVBORw0KGgo=  ");
    expect(parsed.mime).toBeNull();
    expect(parsed.body).toBe("iVBORw0KGgo=");
  });

  it("prefix bukan base64 -> Error Indonesia", () => {
    expect(() => parseDataUri("data:image/png,plain")).toThrow(/base64/i);
  });

  it("decodeBase64 nerima data URI langsung", () => {
    const raw = text("Halo Dunia");
    const uri = `data:image/jpeg;base64,${encodeBase64(raw)}`;
    expect(Array.from(decodeBase64(uri))).toEqual(Array.from(raw));
  });
});

describe("whitespace nyelip", () => {
  it("newline/tab/spasi dibuang", () => {
    const raw = text("Halo, ini tes whitespace!");
    const b64 = encodeBase64(raw);
    const messy = `${b64.slice(0, 4)}\n  ${b64.slice(4, 10)}\t\r\n${b64.slice(10)} `;
    expect(Array.from(decodeBase64(messy))).toEqual(Array.from(raw));
    expect(stripWhitespace(messy)).toBe(b64);
  });

  it("data URI + whitespace tetap kebaca", () => {
    const raw = text("tes lagi");
    const uri = `data:image/webp;base64,\n${encodeBase64(raw)}\n`;
    expect(Array.from(decodeBase64(uri))).toEqual(Array.from(raw));
  });
});

describe("tolerate padding", () => {
  it("padding ilang ditambahin sendiri", () => {
    const raw = text("Hello"); // "SGVsbG8=" -> tanpa "=" = "SGVsbG8"
    const noPad = encodeBase64(raw).replace(/=+$/, "");
    expect(noPad).toBe("SGVsbG8");
    expect(Array.from(decodeBase64(noPad))).toEqual(Array.from(raw));
    expect(normalizeBase64(noPad)).toBe("SGVsbG8=");
  });

  it("padding dobel buat panjang 2 mod 4", () => {
    expect(normalizeBase64("QQ")).toBe("QQ==");
    expect(Array.from(decodeBase64("QQ"))).toEqual(Array.from(text("A")));
  });
});

describe("input rusak", () => {
  it("karakter di luar charset -> Error", () => {
    expect(() => decodeBase64("SGVsbG8!!")).toThrow(/rusak/);
    expect(() => decodeBase64("abc$def")).toThrow(/rusak/);
  });

  it("\"=\" di tengah -> Error", () => {
    expect(() => decodeBase64("SGV=sbG8")).toThrow(/rusak/);
    expect(() => decodeBase64("=AAAA")).toThrow(/rusak/);
  });

  it("panjang sisa 1 (mod 4 == 1) -> Error", () => {
    expect(() => decodeBase64("A")).toThrow(/rusak/);
    expect(() => decodeBase64("AAAAA")).toThrow(/rusak/);
  });

  it("kosong -> Error ramah", () => {
    expect(() => decodeBase64("")).toThrow(/kosong/);
    expect(() => decodeBase64("   \n ")).toThrow(/kosong/);
  });

  it("pesan error berbahasa Indonesia tanpa emoji", () => {
    try {
      decodeBase64("@@@");
      expect.unreachable("harus melempar");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      expect(msg).toMatch(/rusak/);
      expect(msg).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
      expect(msg).not.toMatch(/—/);
    }
  });
});

describe("wrapBase64", () => {
  const sample = encodeBase64(text("0123456789abcdef"));

  it("width <= 0 = satu baris utuh", () => {
    expect(wrapBase64(sample, 0)).toBe(sample);
    expect(wrapBase64(sample, -5)).toBe(sample);
  });

  it("width > 0 = potongan rapi", () => {
    const wrapped = wrapBase64(sample, 4);
    const lines = wrapped.split("\n");
    expect(lines.every((l) => l.length <= 4)).toBe(true);
    expect(lines.join("")).toBe(sample);
  });
});

describe("guessMime dari byte hasil decode", () => {
  it("png magic -> image/png", () => {
    expect(guessMime(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
  });

  it("jpeg magic -> image/jpeg", () => {
    expect(guessMime(bytes(0xff, 0xd8, 0xff, 0xe1))).toBe("image/jpeg");
  });

  it("bukan gambar -> null", () => {
    expect(guessMime(text("bukan gambar"))).toBeNull();
  });
});