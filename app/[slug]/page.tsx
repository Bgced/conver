// language: TSX, file: app/[slug]/page.tsx, runtime: server (static).
// Halaman tool tunggal dari registry: generateStaticParams (semua slug),
// generateMetadata (title/meta/canonical/OG per tool), JSON-LD
// SoftwareApplication + FAQPage, badan SEO + FAQ, dan workspace interaktifnya.
// dynamicParams=false: slug nggak terdaftar langsung 404 (nggak ada tool palsu).
// HTML awal (SSR) = versi Inggris, konsisten sama metadata default; client nukar
// ke Indonesia kalau setelan browser minta Indonesia.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ToolWorkspace } from "@/components/tool/ToolWorkspace";
import { ToolBackLink, ToolSeo } from "@/components/tool/ToolSeo";
import { allSlugs, loadEntry, loadToolProps, seoOf } from "@/lib/registry";
import { catOf } from "@/lib/registry/cats";
import { seoEnOf } from "@/lib/registry/seo-en";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await allSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const seo = seoEnOf(slug, seoOf(slug));
    return {
      title: seo.title,
      description: seo.description,
      alternates: { canonical: `/${slug}` },
      openGraph: {
        title: seo.title,
        description: seo.description,
        url: `/${slug}`,
        siteName: "iLikePDF",
        locale: "en_US",
        type: "website",
      },
      twitter: { card: "summary", title: seo.title, description: seo.description },
    };
  } catch {
    return {};
  }
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let entry;
  try {
    entry = await loadEntry(slug);
  } catch {
    notFound();
    return;
  }
  const seo = entry.seo;
  const seoEn = seoEnOf(slug, seo);
  const cat = catOf(entry.cat);
  const tool = await loadToolProps(slug);
  const canonical = `${SITE_URL}/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: seoEn.title,
        description: seoEn.description,
        url: canonical,
        brand: { "@type": "Brand", name: "iLikePDF" },
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (browser)",
        inLanguage: "en",
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
      },
      {
        "@type": "FAQPage",
        mainEntity: seoEn.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ToolBackLink />

        <div className="mt-4">
          <ToolWorkspace tool={tool} h1En={seoEn.h1} />
        </div>

        <ToolSeo
          seo={seo}
          seoEn={seoEn}
          cat={cat.label}
          catEn={cat.labelEn}
          accent={cat.accent}
        />
      </main>
      <SiteFooter />
    </>
  );
}
