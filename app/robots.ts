// language: TypeScript, file: app/robots.ts, runtime: server.
// Semua halaman publik boleh di-crawl + tunjuk sitemap.

import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://konvecsi.vercel.app/sitemap.xml",
  };
}