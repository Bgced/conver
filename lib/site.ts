// language: TypeScript, file: lib/site.ts, runtime: universal.
// Satu sumber URL buat SEO (sitemap, robots, canonical, OG, JSON-LD).
// Override via env NEXT_PUBLIC_SITE_URL kalo pindah domain, tanpa ubah kode.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ilikepdf.cekael.my.id"
).replace(/\/+$/, "");