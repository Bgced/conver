// language: TSX, file: components/home/Home.tsx, runtime: server component.
// Homepage: hero foto->PDF + dropzone handoff, baris sticker, pencarian (client),
// 6 seksi kategori dari registry (kartu chunky bounce), blok SEO.
// Data tool di-load server via registry; ke client cuma lewat props ringan.

import Link from "next/link";
import type { ReactNode } from "react";
import { CATS } from "@/lib/registry/cats";
import { allSlugs, loadEntry } from "@/lib/registry";
import { SearchBox, type SearchItem } from "./SearchBox";
import { HeroDropzone } from "./HeroDropzone";
import { PremiumSection } from "@/components/site/PremiumSection";

export async function Home() {
  const slugs = await allSlugs();
  const entries = await Promise.all(slugs.map((id) => loadEntry(id)));
  const searchItems: SearchItem[] = entries.map((e) => ({
    id: e.id,
    name: e.name,
    desc: e.desc,
    cat: e.cat,
  }));

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6">
      {/* HERO */}
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <div className="flex flex-wrap gap-2">
            <Sticker tone="#22b8d6">gratis tanpa akun</Sticker>
            <Sticker tone="#a3d61e">tanpa upload</Sticker>
            <Sticker tone="#e0a526">{slugs.length} alat</Sticker>
          </div>
          <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight text-text sm:text-5xl">
            Ubah file jadi format lain,{" "}
            <span className="rounded-xl bg-brand px-2 text-ink">tanpa ribet.</span>
          </h1>
          <p className="mt-4 max-w-lg text-base font-semibold leading-relaxed text-muted">
            Foto ke PDF, PDF ke Word, HEIC ke JPG, Excel ke CSV, dan banyak
            lagi. Semua diproses di browser kamu, jadi file nggak pernah
            diunggah ke server mana pun.
          </p>
          <div className="mt-6">
            <HeroDropzone />
          </div>
          <a
            href="#cat-atur"
            className="mt-4 inline-block rounded-full border-2 border-line bg-surface px-4 py-2 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
          >
            Jelajahi semua alat ↓
          </a>
        </div>

        <div className="grid gap-4">
          <SearchBox items={searchItems} />
          <div className="grid grid-cols-2 gap-3">
            {entries.slice(0, 4).map((e) => {
              const cat = CATS.find((c) => c.id === e.cat)!;
              return (
                <Link
                  key={e.id}
                  href={`/${e.id}`}
                  className="tool-card card-chunky rounded-3xl p-4"
                  style={{
                    ["--accent" as string]: cat.accent,
                    background: `color-mix(in srgb, ${cat.accent} 10%, var(--color-surface))`,
                  }}
                >
                  <span
                    aria-hidden
                    className="grid h-10 w-10 place-items-center rounded-xl border-2 text-lg"
                    style={{ borderColor: cat.accent, background: "var(--color-base-deep)" }}
                  >
                    <e.icon size={20} color={cat.accent} aria-hidden />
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
          <strong className="text-text">iLikePDF</strong> adalah konverter file
          serba bisa buat kamu yang butuh hasil cepat tanpa repot install aplikasi.
          Dari menggabungkan PDF tugas, mengubah foto iPhone jadi JPG, sampai
          memindahkan data Excel ke JSON, semuanya beres dalam hitungan detik
          langsung di halaman browser.
        </p>
        <p className="mt-3 leading-relaxed text-muted">
          Nggak ada file yang dikirim ke internet: proses konversinya jalan di
          perangkat kamu, cocok buat dokumen rahasia, skripsi, atau data kantor.
          Gratis, tanpa batas watermark, dan bisa dipakai dari HP maupun laptop.
        </p>
      </section>

      {/* KATEGORI */}
      {CATS.map((cat) => {
        const list = entries.filter((e) => e.cat === cat.id);
        if (list.length === 0) return null;
        return (
          <section
            key={cat.id}
            id={`cat-${cat.id}`}
            className="mt-12 scroll-mt-24 rounded-3xl border-[3px] p-4 sm:p-5"
            style={{
              borderColor: cat.accent,
              background: `color-mix(in srgb, ${cat.accent} 12%, var(--color-base))`,
            }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                aria-hidden
                className="grid h-11 w-11 place-items-center rounded-2xl border-2 text-xl"
                style={{
                  borderColor: cat.accent,
                  background: `color-mix(in srgb, ${cat.accent} 18%, var(--color-base-deep))`,
                  color: cat.accent,
                }}
              >
                <cat.icon size={22} aria-hidden />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-text">{cat.label}</h2>
                <p className="text-sm font-semibold text-muted">{cat.headline}</p>
              </div>
              <span
                className="ml-auto rounded-full border-2 border-ink px-3 py-1 text-xs font-black text-ink"
                style={{ background: cat.accent }}
              >
                {list.length} alat
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((e) => (
                <Link
                  key={e.id}
                  href={`/${e.id}`}
                  className="tool-card card-chunky group rounded-3xl p-4"
                  style={{
                    ["--accent" as string]: cat.accent,
                    background: `color-mix(in srgb, ${cat.accent} 8%, var(--color-surface))`,
                  }}
                >
                  <span className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 transition-transform group-hover:-rotate-6 group-hover:scale-110"
                      style={{
                        borderColor: cat.accent,
                        background: `color-mix(in srgb, ${cat.accent} 16%, var(--color-base-deep))`,
                        color: cat.accent,
                      }}
                    >
                      <e.icon size={20} color={cat.accent} aria-hidden />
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

      {/* PREMIUM + QRIS */}
      <PremiumSection />
    </main>
  );
}

function Sticker({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span
      className="inline-block -rotate-2 rounded-xl border-2 border-ink px-3 py-1 text-xs font-black"
      style={{ background: tone, color: "var(--color-ink)" }}
    >
      {children}
    </span>
  );
}