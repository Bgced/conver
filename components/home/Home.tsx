// language: TSX, file: components/home/Home.tsx, runtime: client.
// Homepage: hero + dropzone handoff, sticker, pencarian, 6 seksi kategori, blok SEO.
// Data tool di-load server (app/page.tsx) lalu dikirim lewat props, karena teks di
// sini harus bisa ditukar bahasa di client sesuai setelan browser.

"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { Upload, Cpu, Download, ScanLine } from "lucide-react";
import { CATS } from "@/lib/registry/cats";
import type { CatId } from "@/lib/registry/types";
import { useI18n } from "@/lib/i18n";
import { toolCopyEn } from "@/lib/i18n-tools";
import { SearchBox, type SearchItem } from "./SearchBox";
import { HeroDropzone } from "./HeroDropzone";
import { PremiumSection } from "@/components/site/PremiumSection";
import { StatsChip } from "@/components/site/StatsChip";

export type HomeEntry = {
  id: string;
  name: string;
  desc: string;
  cat: CatId;
};

export function Home({ entries }: { entries: HomeEntry[] }) {
  const { t, lang } = useI18n();
  const localize = (e: HomeEntry): HomeEntry => {
    if (lang === "id") return e;
    const en = toolCopyEn(e.id);
    return en ? { ...e, name: en.name, desc: en.desc } : e;
  };
  // Scan dokumen & All to PDF dibutuhkan selevel (dan lebih sering) daripada
  // tool lain: dua ini paling depan. Slot "Merge PDF" di kartu highlight diganti
  // "All to PDF" (semua-ke-pdf), tapi tool Merge PDF tetap ada di daftar kategori.
  const items = useMemo(() => {
    const list = entries.map(localize);
    const priority = ["scan-dokumen", "semua-ke-pdf"];
    const front = priority
      .map((id) => list.find((e) => e.id === id))
      .filter((e): e is HomeEntry => Boolean(e));
    return [...front, ...list.filter((e) => !priority.includes(e.id))];
  }, [entries, lang]);
  const searchItems: SearchItem[] = items.map((e) => ({
    id: e.id,
    name: e.name,
    desc: e.desc,
    cat: e.cat,
  }));

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6">
      {/* HERO */}
      <section className="grid min-w-0 items-center gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Sticker tone="#22b8d6">{t("hero.sticker1")}</Sticker>
            <Sticker tone="#a3d61e">{t("hero.sticker2")}</Sticker>
            <Sticker tone="#e0a526">{t("home.count", { n: entries.length })}</Sticker>
          </div>
          <h1 className="mt-4 text-4xl font-black leading-[1.2] tracking-tight text-text sm:text-5xl">
            {t("hero.h1a")}{" "}
            <span className="mt-2 inline-block rounded-xl bg-brand px-2.5 py-1 text-ink">{t("hero.h1b")}</span>
          </h1>
          <p className="mt-4 max-w-lg text-base font-semibold leading-relaxed text-muted">
            {t("hero.p")}
          </p>
          <div className="mt-6">
            <HeroDropzone />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              href="/scan-dokumen"
              className="edge-sm hard-sm inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-black text-ink transition-transform hover:-translate-y-0.5"
            >
              <ScanLine size={16} aria-hidden />
              {t("hero.scan")}
            </Link>
            <a
              href="#alat"
              className="inline-block rounded-full border-2 border-line bg-surface px-4 py-2 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
            >
              {t("hero.browse")}
            </a>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <StatsChip />
          </div>
        </div>

        <div className="grid min-w-0 gap-4">
          <SearchBox items={searchItems} />
          <div className="grid grid-cols-2 gap-3">
            {items.slice(0, 4).map((e) => {
              const cat = CATS.find((c) => c.id === e.cat)!;
              return (
                <Link
                  key={e.id}
                  href={`/${e.id}`}
                  className="tool-card card-chunky rounded-3xl p-4"
                  style={{ ["--accent" as string]: cat.accent }}
                >
                  <span
                    aria-hidden
                    className="edge-sm hard-sm grid h-10 w-10 -rotate-6 place-items-center rounded-lg text-lg transition-transform duration-150 group-hover:rotate-0"
                    style={{ background: cat.accent, color: "var(--color-ink)" }}
                  >
                    <cat.icon size={20} aria-hidden />
                  </span>
                  <span className="mt-3 block text-sm font-extrabold leading-snug text-text">
                    {e.name}
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-muted">{e.desc}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTRO SEO */}
      <section className="mt-12 rounded-3xl border-2 border-line bg-surface p-5 sm:p-6">
        <p className="leading-relaxed text-muted">
          <strong className="text-text">iLikePDF</strong> {t("home.intro1")}
        </p>
        <p className="mt-3 leading-relaxed text-muted">{t("home.intro2")}</p>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="mt-12 scroll-mt-24 rounded-3xl border-2 border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span
            aria-hidden
            className="edge-sm hard-sm grid h-10 w-10 -rotate-6 place-items-center rounded-xl bg-brand text-ink"
          >
            <Cpu size={20} aria-hidden />
          </span>
          <h2 className="text-xl font-extrabold text-text">{t("how.title")}</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {(
            [
              { icon: Upload, title: "how.step1t", desc: "how.step1d" },
              { icon: Cpu, title: "how.step2t", desc: "how.step2d" },
              { icon: Download, title: "how.step3t", desc: "how.step3d" },
            ] as const
          ).map((s) => (
            <div key={s.title} className="rounded-2xl border-2 border-line bg-surface-hi p-4">
              <span
                aria-hidden
                className="edge-sm grid h-9 w-9 place-items-center rounded-lg bg-brand text-ink"
              >
                <s.icon size={17} aria-hidden />
              </span>
              <p className="mt-2.5 text-sm font-extrabold text-text">{t(s.title)}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t(s.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* KATEGORI */}
      <div id="alat" className="scroll-mt-24">
      {CATS.map((cat) => {
        const list = items.filter((e) => e.cat === cat.id);
        if (list.length === 0) return null;
        return (
          <section
            key={cat.id}
            id={`cat-${cat.id}`}
            className="mt-12 scroll-mt-24 rounded-3xl border-[3px] p-4 sm:p-5"
            style={{
              borderColor: `color-mix(in srgb, ${cat.accent} 50%, var(--color-ink))`,
              background: `color-mix(in srgb, ${cat.accent} 5%, var(--color-base))`,
            }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                aria-hidden
                className="edge-sm hard-sm grid h-11 w-11 -rotate-6 place-items-center rounded-xl text-xl"
                style={{ background: cat.accent, color: "var(--color-ink)" }}
              >
                <cat.icon size={22} aria-hidden />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-text">{lang === "en" ? cat.labelEn : cat.label}</h2>
                <p className="text-sm font-semibold text-muted">{lang === "en" ? cat.headlineEn : cat.headline}</p>
              </div>
              <span
                className="edge-sm hard-sm ml-auto rounded-full px-3 py-1 font-mono text-xs font-black"
                style={{ background: cat.accent, color: "var(--color-ink)" }}
              >
                {t("home.count", { n: list.length })}
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((e) => (
                <Link
                  key={e.id}
                  href={`/${e.id}`}
                  className="tool-card card-chunky group rounded-3xl p-4"
                  style={{ ["--accent" as string]: cat.accent }}
                >
                  <span className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="edge-sm hard-sm grid h-10 w-10 shrink-0 -rotate-6 place-items-center rounded-lg transition-transform duration-150 group-hover:rotate-0"
                      style={{ background: cat.accent, color: "var(--color-ink)" }}
                    >
                      <cat.icon size={20} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold leading-snug text-text">
                        {e.name}
                      </span>
                      <span className="mt-1 block text-xs leading-snug text-muted">{e.desc}</span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      </div>

      {/* PREMIUM + QRIS */}
      <PremiumSection />
    </main>
  );
}

function Sticker({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span
      className="hard-sm inline-block -rotate-2 rounded-xl border-2 border-ink px-3 py-1 text-xs font-black"
      style={{ background: tone, color: "var(--color-ink)" }}
    >
      {children}
    </span>
  );
}