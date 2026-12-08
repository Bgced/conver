// language: TSX, file: app/not-found.tsx, runtime: client.
// 404 on-theme (tanpa putih) + jalur balik ke beranda dan kategori. Teks ikut
// bahasa aktif (EN default, ID kalau setelan browser Indonesia).

"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { CATS } from "@/lib/registry/cats";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t, lang } = useI18n();

  return (
    <main className="relative z-10 grid min-h-screen place-items-center px-4">
      <div
        className="card-chunky w-full max-w-lg rounded-3xl p-6 text-center"
        style={{ ["--accent" as string]: "#d6cdb8" }}
      >
        <span aria-hidden className="grid place-items-center text-dokumen">
          <Compass size={48} />
        </span>
        <h1 className="mt-3 text-2xl font-black text-text">{t("nf.title")}</h1>
        <p className="mt-2 text-sm font-semibold text-muted">{t("nf.body")}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => (
            <Link
              key={c.id}
              href={`/#cat-${c.id}`}
              className="rounded-full border-2 px-3 py-1.5 text-xs font-black transition-all hover:-translate-y-0.5"
              style={{ borderColor: c.accent, color: c.accent }}
            >
              {lang === "en" ? c.labelEn : c.label}
            </Link>
          ))}
        </div>
        <Link
          href="/"
          className="mt-5 inline-block rounded-2xl border-2 border-ink bg-brand px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
        >
          {t("nf.home")}
        </Link>
      </div>
    </main>
  );
}
