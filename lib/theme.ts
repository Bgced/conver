// language: TypeScript, file: lib/theme.ts, runtime: client.
// Util tema GELAP/TERANG. Default situs = "dark". Pilihan disimpan di localStorage
// (conver.theme.v1) dan dipasang sebagai <html data-theme="dark|light">;
// globals.css nyeleksi semua token warna lewat atribut itu.

export type Theme = "dark" | "light";

export const THEME_KEY = "conver.theme.v1";

/** Tema yang lagi aktif dari atribut html (aman dipanggil di server: balikin "dark"). */
export function currentTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset["theme"] === "light" ? "light" : "dark";
}

/** Pasang tema ke <html> + simpan pilihan. */
export function applyTheme(theme: Theme): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset["theme"] = theme;
  }
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // localStorage diblokir: tema tetap berlaku buat sesi ini aja
  }
}

/** Balik tema (gelap <-> terang), pasang, simpan, balikin tema barunya. */
export function cycleTheme(): Theme {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  return next;
}
