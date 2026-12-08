// language: TypeScript, file: app/sitemap.ts, runtime: server.
// Sitemap otomatis dari registry: home + semua tool. Semua slug 200 —
// dynamicParams=false, slug nggak terdaftar langsung 404 jadi nggak kecantum.

import type { MetadataRoute } from "next";
import { allSlugs } from "@/lib/registry";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await allSlugs();
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified },
    { url: `${SITE_URL}/privacy`, lastModified },
    ...slugs.map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified,
    })),
  ];
}