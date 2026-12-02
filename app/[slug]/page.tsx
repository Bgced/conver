// language: TSX, file: app/[slug]/page.tsx, runtime: server (static).
// Halaman tool tunggal dari registry: generateStaticParams (semua slug),
// generateMetadata (title/meta/canonical/OG per tool), JSON-LD
// SoftwareApplication + FAQPage, badan SEO + FAQ, dan workspace interaktifnya.
// dynamicParams=false: slug nggak terdaftar langsung 404 (nggak ada tool palsu).

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ToolWorkspace } from "@/components/tool/ToolWorkspace";
import { allSlugs, loadEntry, loadToolProps, seoOf } from "@/lib/registry";
import { catOf } from "@/lib/registry/cats";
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
    const seo = seoOf(slug);
    return {
      title: seo.title,
      description: seo.description,
      alternates: { canonical: `/${slug}` },
      openGraph: {
        title: seo.title,
        description: seo.description,
        url: `/${slug}`,
        siteName: "iLikePDF",
        locale: "id_ID",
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
  const cat = catOf(entry.cat);
  const tool = await loadToolProps(slug);
  const canonical = `${SITE_URL}/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: seo.title,
        description: seo.description,
        url: canonical,
        brand: { "@type": "Brand", name: "iLikePDF" },
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (browser)",
        inLanguage: "id",
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
      },
      {
        "@type": "FAQPage",
        mainEntity: seo.faq.map((f) => ({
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
        <Link
          href="/"
          className="inline-block rounded-full border-2 border-line bg-surface px-3 py-1.5 text-xs font-black text-muted transition-all hover:-translate-y-0.5 hover:text-text"
        >
          ← Semua alat
        </Link>

        <div className="mt-4">
          <ToolWorkspace tool={tool} />
        </div>

        {/* Badan SEO */}
        <section className="mt-10 grid gap-4">
          {seo.body.map((p, i) => (
            <p key={i} className="leading-relaxed text-muted">
              {p}
            </p>
          ))}
        </section>

        {/* FAQ */}
        <section className="mt-8">
          <h2 className="text-xl font-extrabold text-text">
            Pertanyaan seputar {cat.label.toLowerCase()}
          </h2>
          <div className="mt-4 space-y-3">
            {seo.faq.map((f, i) => (
              <details
                key={i}
                className="card-chunky group rounded-2xl px-4 py-3"
                style={{ ["--accent" as string]: cat.accent }}
              >
                <summary className="cursor-pointer list-none text-sm font-extrabold text-text marker:hidden">
                  <span aria-hidden className="mr-2 inline-block transition-transform group-open:rotate-90">
                    ▸
                  </span>
                  {f.q}
                </summary>
                <p className="mt-2 pl-6 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}