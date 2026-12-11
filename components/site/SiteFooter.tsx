// language: TSX, file: components/site/SiteFooter.tsx, runtime: client.
// Footer pakai token tema (bg-base-deep): gelap arang di tema gelap, krem hangat
// di tema terang — bukan tinta hitam paksa yang bikin mode putih punya strip
// hitam di paling bawah. Netral hangat ini paling stabil di IPS, OLED, AMOLED.

"use client";

import Link from "next/link";
import { CATS } from "@/lib/registry/cats";
import { useI18n } from "@/lib/i18n";
import { StatsBar } from "./StatsBar";

export function SiteFooter() {
  const { t, lang } = useI18n();
  return (
    <footer className="mt-14 border-t-2 border-line bg-base-deep pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-xl font-extrabold text-text">iLikePDF</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            {t("footer.desc")}
          </p>
          <nav className="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold">
            <Link
              href="/"
              className="rounded-full border-2 border-line px-3 py-1 text-muted transition-colors hover:border-brand hover:text-text"
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/#alat"
              className="rounded-full border-2 border-line px-3 py-1 text-muted transition-colors hover:border-brand hover:text-text"
            >
              {t("nav.tools")}
            </Link>
            <Link
              href="/privacy"
              className="rounded-full border-2 border-line px-3 py-1 text-muted transition-colors hover:border-brand hover:text-text"
            >
              {t("nav.privacy")}
            </Link>
          </nav>
        </div>
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wider text-muted">
            {t("footer.categories")}
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {CATS.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/#cat-${c.id}`}
                  className="flex items-center gap-1.5 py-1 text-muted transition-colors hover:text-text"
                >
                  <c.icon size={14} aria-hidden />
                  {lang === "en" ? c.labelEn : c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t-2 border-line/70">
        <StatsBar />
      </div>
    </footer>
  );
}