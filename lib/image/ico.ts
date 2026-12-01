// language: TypeScript, file: lib/image/ico.ts, runtime: pure (server + browser, unit-tested)
// Builder & parser format ikon Windows (.ico) murni dari byte.
// Layout: ICONDIR (6 byte) + ICONDIRENTRY (16 byte per entry) + payload (PNG).

export interface IcoEntryInput {
  /** Ukuran sisi ikon dalam px (16, 32, ... 256). */
  size: number;
  /** Payload PNG mentah buat entry ini. */
  png: Uint8Array;
}

export interface IcoEntryInfo {
  size: number;
  offset: number;
  length: number;
}

const HEADER_SIZE = 6;
const ENTRY_SIZE = 16;

/** Susun buffer .ico dari beberapa payload PNG.
 *  ICONDIR: 00 00 (reserved) | 01 00 (type ICO) | count LE16
 *  ICONDIRENTRY: w, h, colors, reserved, planes LE16, bpp LE16, size LE32, offset LE32 */
export function buildIco(entries: IcoEntryInput[]): Uint8Array<ArrayBuffer> {
  if (entries.length === 0) {
    throw new Error("Nggak ada ukuran ikon yang dipilih. Pilih minimal satu ukuran ya.");
  }
  if (entries.length > 0xffff) {
    throw new Error("Jumlah ukuran ikon kebanyakan, maksimal 65535 ya.");
  }

  let total = HEADER_SIZE + entries.length * ENTRY_SIZE;
  for (const e of entries) {
    if (!Number.isInteger(e.size) || e.size <= 0 || e.size > 256) {
      throw new Error(`Ukuran ikon "${e.size}" nggak valid. Rentangnya 1 sampai 256 px ya.`);
    }
    total += e.png.length;
  }

  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);

  // ICONDIR
  dv.setUint16(0, 0, true);       // reserved
  dv.setUint16(2, 1, true);       // type = ICO (bukan CUR)
  dv.setUint16(4, entries.length, true);

  let offset = HEADER_SIZE + entries.length * ENTRY_SIZE;
  entries.forEach((e, i) => {
    const at = HEADER_SIZE + i * ENTRY_SIZE;
    out[at] = e.size >= 256 ? 0 : e.size;       // 0 = 256 (byte 0 berarti 256 di spesifikasi)
    out[at + 1] = e.size >= 256 ? 0 : e.size;   // tinggi
    out[at + 2] = 0;                            // color count (0 = >= 256 warna / palet kosong)
    out[at + 3] = 0;                            // reserved
    dv.setUint16(at + 4, 0, true);              // color planes (0 sesuai spesifikasi tugas)
    dv.setUint16(at + 6, 32, true);             // bits per pixel
    dv.setUint32(at + 8, e.png.length, true);   // ukuran data
    dv.setUint32(at + 12, offset, true);        // offset payload
    out.set(e.png, offset);
    offset += e.png.length;
  });

  return out;
}

/** Baca semua entry dari buffer .ico. Melempar Error berbahasa Indonesia kalau rusak. */
export function parseIcoEntries(bytes: Uint8Array): IcoEntryInfo[] {
  if (bytes.length < HEADER_SIZE) {
    throw new Error("File ICO-nya keliatan rusak, kependekan buat jadi ikon.");
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const reserved = dv.getUint16(0, true);
  const type = dv.getUint16(2, true);
  const count = dv.getUint16(4, true);
  if (reserved !== 0 || (type !== 1 && type !== 2)) {
    throw new Error("File ICO-nya nggak valid, header-nya bukan ikon Windows.");
  }
  if (count === 0) {
    throw new Error("File ICO-nya nggak punya gambar satupun.");
  }
  if (bytes.length < HEADER_SIZE + count * ENTRY_SIZE) {
    throw new Error("File ICO-nya rusak, daftar ukurannya ketimpa.");
  }

  const entries: IcoEntryInfo[] = [];
  for (let i = 0; i < count; i++) {
    const at = HEADER_SIZE + i * ENTRY_SIZE;
    const w = bytes[at] ?? 0;
    const h = bytes[at + 1] ?? 0;
    const length = dv.getUint32(at + 8, true);
    const offset = dv.getUint32(at + 12, true);
    if (offset < HEADER_SIZE || length === 0 || offset + length > bytes.length) {
      throw new Error("File ICO-nya rusak, ada data gambar yang hilang.");
    }
    entries.push({ size: w === 0 ? 256 : w, offset, length });
    if (h !== w) { /* tinggi beda lebar jarang; ukuran tetap pakai sisi */ }
  }
  return entries;
}

/** Daftar ukuran px di dalam .ico (buat validasi/preview). */
export function parseIcoSizes(bytes: Uint8Array): number[] {
  return parseIcoEntries(bytes).map((e) => e.size);
}

/** Ambil payload PNG pertama dari .ico (entry terbesar diprioritaskan).
 *  Balikin null kalau entry-nya bukan PNG (mis. BMP lama). */
export function firstIcoPng(bytes: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> | null {
  const entries = parseIcoEntries(bytes).sort((a, b) => b.size - a.size);
  for (const e of entries) {
    const payload = bytes.subarray(e.offset, e.offset + e.length);
    if (
      payload.length >= 8 &&
      payload[0] === 0x89 && payload[1] === 0x50 && payload[2] === 0x4e && payload[3] === 0x47
    ) {
      return payload;
    }
  }
  return null;
}