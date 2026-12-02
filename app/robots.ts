// language: TypeScript, file: app/robots.ts, runtime: server.
// Semua halaman publik boleh di-crawl + tunjuk sitemap.

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}