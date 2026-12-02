// language: TypeScript, file: lib/raw.ts, runtime: browser.
// RAW kamera (CR2/NEF/ARW/DNG/PEF/ORF/SRW) -> JPG: ekstrak foto preview JPEG
// yang TERTANAM di dalam file. RAW berbasis TIFF (II/MM + magic 42) menyimpan
// JPEG preview di tag 0x0201 (JPEGInterchangeFormat) + 0x0202 (panjangnya),
// biasanya di IFD1 (next-IFD dari IFD0) atau SubIFDs. Kita kumpulin semua
// kandidat (offset + panjang) terus pilih yang paling gede — di CR2/NEF/ARW
// itu biasanya preview beresolusi penuh. Demosaic mentah butuh LibRaw/WASM,
// sengaja nggak diambil; hasilnya jujur: JPEG tertanam dari kamera itu sendiri.

import type { OutFile } from "./convert";

interface JpegHit {
  off: number;
  len: number;
}

function reader(buf: Uint8Array) {
  // TIFF: "II" = little-endian, "MM" = big-endian.
  const le = buf[0] === 0x49 && buf[1] === 0x49;
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  return {
    u16: (o: number) => dv.getUint16(o, le),
    u32: (o: number) => dv.getUint32(o, le),
  };
}

/** Semua kandidat JPEG (offset, panjang) dari satu IFD: tag 0x0201/0x0202, strip JPEG, SubIFDs. */
function ifdJpegs(buf: Uint8Array, r: ReturnType<typeof reader>, ifd: number): JpegHit[] {
  const out: JpegHit[] = [];
  if (ifd <= 0 || ifd + 2 > buf.length) return out;
  const n = r.u16(ifd);
  let jpegOff = -1;
  let jpegLen = 0;
  let stripOff = -1;
  let stripLen = 0;
  let compression = -1;
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > buf.length) break;
    const tag = r.u16(e);
    const type = r.u16(e + 2);
    const count = r.u32(e + 4);
    // nilai inline kalau muat di 4 byte, dilempar ke offset kalau nggak
    const val = type === 3 && count === 1 ? r.u16(e + 8) : r.u32(e + 8);
    if (tag === 0x0201) jpegOff = val;
    else if (tag === 0x0202) jpegLen = val;
    else if (tag === 0x0111) stripOff = val;
    else if (tag === 0x0117) stripLen = val;
    else if (tag === 0x0103) compression = val;
    else if (tag === 0x014a && type === 4 && count > 0) {
      // SubIFDs: offset LONG tunggal atau array offset
      const subs: number[] = [];
      if (count === 1) subs.push(val);
      else for (let k = 0; k < Math.min(count, 8); k++) subs.push(r.u32(val + k * 4));
      for (const sub of subs) out.push(...ifdJpegs(buf, r, sub));
    }
  }
  if (jpegOff > 0) out.push({ off: jpegOff, len: jpegLen > 0 ? jpegLen : 0 });
  // strip JPEG (compression 6/7) juga kumpulin — beberapa DNG simpan preview di sini
  if ((compression === 6 || compression === 7) && stripOff > 0) {
    out.push({ off: stripOff, len: stripLen > 0 ? stripLen : 0 });
  }
  return out;
}

/** Semua kandidat JPEG tertanam dari file TIFF/RAW mentah. */
export function findEmbeddedJpegs(buf: Uint8Array): JpegHit[] {
  if (buf.length < 8) return [];
  const okLE = buf[0] === 0x49 && buf[1] === 0x49 && buf[2] === 0x2a && buf[3] === 0x00;
  const okBE = buf[0] === 0x4d && buf[1] === 0x4d && buf[2] === 0x00 && buf[3] === 0x2a;
  if (!okLE && !okBE) return [];
  const r = reader(buf);
  const ifd0 = r.u32(4);
  const hits = ifdJpegs(buf, r, ifd0);
  // IFD1 = next-IFD pointer di akhir entri IFD0
  if (ifd0 > 0 && ifd0 + 2 <= buf.length) {
    const nextPos = ifd0 + 2 + r.u16(ifd0) * 12;
    if (nextPos + 4 <= buf.length) {
      const ifd1 = r.u32(nextPos);
      if (ifd1 > 0) hits.push(...ifdJpegs(buf, r, ifd1));
    }
  }
  // validasi: tiap kandidat harus beneran mulai dari SOI JPEG (FF D8)
  return hits.filter(
    (h) => h.off > 0 && h.off + 4 <= buf.length && buf[h.off] === 0xff && buf[h.off + 1] === 0xd8
  );
}

export async function rawToJpg(file: File): Promise<OutFile> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const hits = findEmbeddedJpegs(buf);
  if (hits.length === 0) {
    throw new Error(
      `Foto preview JPEG nggak ketemu di "${file.name}". Struktur RAW ini belum didukung (mis. CR3/RW2) — coba simpan ulang jadi DNG dulu ya.`
    );
  }
  // panjang eksak dari tag 0x0202 kalau ada; kalau 0 (nggak diketahui) batasin
  // sampai kandidat offset berikutnya biar nggak nyaplok data lain.
  const uniq = [...new Set(hits.map((h) => h.off))].sort((a, b) => a - b);
  let bestOff = hits[0]!.off;
  let bestSize = -1;
  for (const h of hits) {
    const idx = uniq.indexOf(h.off);
    const nextOff = uniq[idx + 1] ?? buf.length;
    const end = h.len > 0 ? Math.min(h.off + h.len, buf.length) : nextOff;
    const size = end - h.off;
    if (size > bestSize) {
      bestSize = size;
      bestOff = h.off;
    }
  }
  const blob = new Blob([buf.subarray(bestOff, bestOff + bestSize)], { type: "image/jpeg" });

  // pastikan browser bisa decode (kadang preview CMYK/ganjil)
  try {
    const bmp = await createImageBitmap(blob);
    bmp.close();
  } catch {
    throw new Error(
      `Preview JPEG di "${file.name}" nggak bisa dibaca browser ini. Coba file RAW lain ya.`
    );
  }
  return { name: `${file.name.replace(/\.[^.]+$/, "")}.jpg`, blob };
}