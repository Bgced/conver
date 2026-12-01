// language: TypeScript, file: app/sitemap.ts, runtime: server.
// Sitemap otomatis dari registry: home + semua tool (40 legacy + 10 Fase 1).

import type { MetadataRoute } from "next";
import { allSlugs } from "@/lib/registry";

const ORIGIN = "https://konvecsi.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await allSlugs();
  return [
    { url: ORIGIN, changeFrequency: "weekly", priority: 1 },
    ...slugs.map((slug) => ({
      url: `${ORIGIN}/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}