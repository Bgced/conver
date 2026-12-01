// language: TypeScript, file: lib/names.ts, runtime: server + browser (pure, unit-tested)
// Nama hasil unduhan harus rapi & aman: nama asli bisa berisi spasi, emoji,
// karakter non-latin, dobel titik, karakter larangan Windows, nama device (CON, NUL).

const FORBIDDEN = /[<>:"/\\|?*\u0000-\u001f\u007f]/g;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Bikin nama file aman buat dipakai sebagai hasil unduhan.
 *  - buang karakter kontrol + larangan Windows (<>:"/\|?*)
 *  - titik dobel dirapikan, titik di awal/akhir dibuang
 *  - nama device Windows (CON dst) dikasih imbuhan
 *  - spasi diawal/akhir dibuang, spasi ganda jadi satu (tetap termasuk "rapi")
 *  - panjang maksimal 100 karakter sebelum ekstensi (potong di batas aman)
 *  - emoji & karakter non-latin DIPERTAHANKAN (file unicode emang sah), yang dibuang
 *    cuma yang bikin file sistem error. */
export function safeBaseName(name: string): string {
  let s = name.normalize("NFC").replace(FORBIDDEN, "");
  s = s.replace(/\.{2,}/g, ".");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/^[.\s]+/, "").replace(/[.\s]+$/, "");
  if (!s) s = "file";
  if (WINDOWS_RESERVED.test(s)) s = `_${s}`;
  if (s.length > 100) {
    const dot = s.lastIndexOf(".");
    const extPart = dot > 0 && s.length - dot <= 12 ? s.slice(dot) : "";
    s = s.slice(0, 100 - extPart.length).replace(/[.\s]+$/, "") + extPart;
    if (!s.trim()) s = "file";
  }
  return s;
}

/** Nama hasil: base aman + ekstensi (tanpa titik). */
export function safeOutName(originalName: string, newExt: string): string {
  const ext = newExt.replace(/^\./, "").toLowerCase();
  elapsedSafeExt(ext);
  return `${safeBaseName(stripExt(originalName))}.${ext}`;
}

function elapsedSafeExt(ext: string): void {
  if (!/^[a-z0-9]{1,8}$/.test(ext)) {
    throw new Error(`Ekstensi hasil tidak valid: "${ext}".`);
  }
}

/** Buang ekstensi terakhir ("a.b.png" -> "a.b"), nama kosong -> "file". */
export function stripExt(name: string): string {
  const i = name.lastIndexOf(".");
  const out = i > 0 ? name.slice(0, i) : name;
  return out || "file";
}