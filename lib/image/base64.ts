// language: TypeScript, file: lib/image/base64.ts, runtime: pure (server + browser, unit-tested)
// Parser base64 KETAT: whitespace dibuang, prefix data URI dipotong, charset divalidasi,
// padding ditoleransi. Encoder juga murni (tanpa atob/btoa) biar testable di Node.

import { detectImageKind, kindMime } from "./magic";

/** Charset base64 standar. "=" cuma boleh di akhir. */
const BODY_RE = /^[A-Za-z0-9+/]*$/;

export interface ParsedBase64 {
  /** Body tanpa prefix & whitespace. */
  body: string;
  /** MIME dari prefix data URI, kalau ada. */
  mime: string | null;
}

/** Buang semua whitespace (spasi, tab, newline, CR). */
export function stripWhitespace(text: string): string {
  return text.replace(/\s+/g, "");
}

/** Potong prefix `data:image/...;base64,` kalau ada. Balikin body + mime-nya. */
export function parseDataUri(raw: string): ParsedBase64 {
  const text = raw.trim();
  const m = /^data:([^;,]*)((?:;[^;,]*)*),([\s\S]*)$/.exec(text);
  if (!m) return { body: text, mime: null };
  const mime = (m[1] ?? "").trim().toLowerCase() || null;
  const params = m[2] ?? "";
  const body = m[3] ?? "";
  if (!/;base64/i.test(params)) {
    throw new Error("Prefix data URI-nya bukan base64. Pastikan ada ;base64, ya.");
  }
  return { body, mime };
}

/** Validasi charset + panjang, lalu balikin body yang siap di-decode.
 *  Melempar Error berbahasa Indonesia kalau rusak. */
export function normalizeBase64(raw: string): string {
  const { body: rawBody } = parseDataUri(raw);
  const clean = stripWhitespace(rawBody);
  if (!clean) {
    throw new Error("Teks base64-nya kosong. Tempel datanya dulu ya.");
  }

  // Izinkan "=" padding yang hilang (tolerate padding), tapi "=" di tengah tetap nolak.
  const paddingIdx = clean.indexOf("=");
  const body = paddingIdx === -1 ? clean : clean.slice(0, paddingIdx);
  if (paddingIdx !== -1 && !/^={1,2}$/.test(clean.slice(paddingIdx))) {
    throw new Error("Teks base64-nya rusak, ada \"=\" di tempat yang salah. Coba tempel ulang ya.");
  }
  if (!BODY_RE.test(body)) {
    const bad = body.split("").find((c) => !/[A-Za-z0-9+/]/.test(c));
    throw new Error(`Teks base64-nya rusak, ada karakter aneh ("${bad ?? "?"}"). Coba tempel ulang ya.`);
  }

  const rem = body.length % 4;
  if (rem === 1) {
    throw new Error("Teks base64-nya rusak, panjangnya nggak genap. Coba tempel ulang ya.");
  }
  return body + (rem === 2 ? "==" : rem === 3 ? "=" : "");
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Decode string base64 (sudah dinormalisasi atau belum) jadi byte. */
export function decodeBase64(raw: string): Uint8Array<ArrayBuffer> {
  const body = normalizeBase64(raw);
  const clean = body.replace(/=+$/, "");
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let acc = 0;
  let bits = 0;
  let o = 0;
  for (let i = 0; i < clean.length; i++) {
    const v = ALPHABET.indexOf(clean[i]);
    if (v < 0) {
      throw new Error(`Teks base64-nya rusak, ada karakter aneh ("${clean[i]}"). Coba tempel ulang ya.`);
    }
    acc = (acc << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (acc >> bits) & 0xff;
    }
  }
  return out.subarray(0, o);
}

/** Encode byte jadi base64 murni (tanpa atob/btoa). */
export function encodeBase64(bytes: Uint8Array): string {
  let out = "";
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      ALPHABET[(n >> 18) & 63] + ALPHABET[(n >> 12) & 63] +
      ALPHABET[(n >> 6) & 63] + ALPHABET[n & 63];
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i] << 16;
    out += ALPHABET[(n >> 18) & 63] + ALPHABET[(n >> 12) & 63] + "==";
  } else if (rest === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += ALPHABET[(n >> 18) & 63] + ALPHABET[(n >> 12) & 63] + ALPHABET[(n >> 6) & 63] + "=";
  }
  return out;
}

/** Pecah base64 jadi potongan per baris (width <= 0 = satu baris utuh). */
export function wrapBase64(b64: string, width: number): string {
  if (!Number.isFinite(width) || width <= 0) return b64;
  const chunks: string[] = [];
  for (let i = 0; i < b64.length; i += width) {
    chunks.push(b64.slice(i, i + width));
  }
  return chunks.join("\n");
}

/** Tebak MIME gambar dari byte hasil decode base64. */
export function guessMime(bytes: Uint8Array): string | null {
  const kind = detectImageKind(bytes);
  return kind ? kindMime(kind) : null;
}