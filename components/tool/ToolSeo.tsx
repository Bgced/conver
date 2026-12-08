// language: TSX, file: components/tool/ToolSeo.tsx, runtime: client.
// Bagian konten halaman tool (badan SEO + FAQ) dan link balik ke katalog.
// Server render versi Inggris (default), client nukar ke Indonesia kalau browser
// minta Indonesia. Dua versi teks dikirim per tool dari server, jadi bundle cuma
// bawa teks satu tool — bukan seluruh katalog.

"use client";

import Link from "next/link";
import type { SeoText } from "@/lib/registry/types";
import { useI18n } from "@/lib/i18n";

/** Link balik ke katalog alat, ikut bahasa aktif. */
export function ToolBackLink() {
  const { t } = useI18n();
  return (
    <Link
      href="/"
      className="inline-block rounded-full border-2 border-line bg-surface px-3 py-1.5 text-xs font-black text-muted transition-all hover:-translate-y-0.5 hover:text-text"
    >
      ← {t("tool.back")}
    </Link>
  );
}

export function ToolSeo({
  seo,
  seoEn,
  cat,
  catEn,
  accent,
}: {
  seo: SeoText;
  seoEn: SeoText;
  cat: string;
  catEn: string;
  accent: string;
}) {
  const { lang, t } = useI18n();
  const english = lang === "en";
  const active = english ? seoEn : seo;
  const catLabel = english ? catEn : cat;

  return (
    <>
      {/* Badan SEO */}
      <section className="mt-10 grid gap-4">
        {active.body.map((p, i) => (
          <p key={i} className="leading-relaxed text-muted">
            {p}
          </p>
        ))}
      </section>

      {/* FAQ */}
      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-text">
          {t("tool.faq", { cat: catLabel.toLowerCase() })}
        </h2>
        <div className="mt-4 space-y-3">
          {active.faq.map((f, i) => (
            <details
              key={i}
              className="card-chunky group rounded-2xl px-4 py-3"
              style={{ ["--accent" as string]: accent }}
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
    </>
  );
}
