// language: TSX, file: components/site/PrivacyContent.tsx, runtime: client.
// Isi halaman kebijakan privasi. Semua poin ngikutin perilaku produk yang beneran
// jalan: file diproses di browser, kuota di localStorage, kode aktivasi lokal,
// dan penghitung konversi global yang cuma kirim ID perangkat acak + jumlah file.
// Teks ikut bahasa aktif (EN default, ID kalau setelan browser Indonesia).

"use client";

import Link from "next/link";
import { ShieldCheck, HardDrive, KeyRound, MessageCircle, AtSign, Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { QUOTA_PER_DAY, ADMIN_WA, ADMIN_IG, WA_LINK, IG_LINK } from "@/lib/quota";

export function PrivacyContent() {
  const { t } = useI18n();

  const points = [
    { icon: HardDrive, accent: "var(--color-dokumen)", title: t("privacy.p1t"), body: t("privacy.p1b") },
    { icon: ShieldCheck, accent: "var(--color-gambar)", title: t("privacy.p2t"), body: t("privacy.p2b", { n: QUOTA_PER_DAY }) },
    { icon: KeyRound, accent: "var(--color-excel)", title: t("privacy.p3t"), body: t("privacy.p3b") },
    { icon: Users, accent: "var(--color-ke)", title: t("privacy.p4t"), body: t("privacy.p4b") },
  ];

  const notAsked = [t("privacy.not1"), t("privacy.not2"), t("privacy.not3")];

  return (
    <main className="relative z-10 mx-auto max-w-4xl px-4 pb-14 pt-8 sm:px-6">
      <div className="flex flex-wrap gap-2">
        <span className="hard-sm inline-block -rotate-2 rounded-xl border-2 border-ink bg-[#22b8d6] px-3 py-1 text-xs font-black text-ink">
          {t("privacy.sticker1")}
        </span>
        <span className="hard-sm inline-block rotate-1 rounded-xl border-2 border-ink bg-[#a3d61e] px-3 py-1 text-xs font-black text-ink">
          {t("privacy.sticker2")}
        </span>
      </div>

      <h1 className="mt-4 text-3xl font-black leading-[1.2] tracking-tight text-text sm:text-4xl">
        {t("privacy.h1a")}{" "}
        <span className="mt-2 inline-block rounded-xl bg-brand px-2.5 py-1 text-ink">{t("privacy.h1b")}</span>
      </h1>
      <p className="mt-4 max-w-2xl text-base font-semibold leading-relaxed text-muted">
        {t("privacy.intro")}
      </p>

      <div className="mt-8 grid gap-4">
        {points.map((p) => (
          <section
            key={p.title}
            className="card-chunky rounded-3xl p-5"
            style={{ ["--accent" as string]: p.accent }}
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="edge-sm hard-sm grid h-11 w-11 shrink-0 -rotate-6 place-items-center rounded-xl"
                style={{ background: p.accent, color: "var(--color-ink)" }}
              >
                <p.icon size={20} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-text">{p.title}</h2>
                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-muted">{p.body}</p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-6 rounded-3xl border-2 border-line bg-surface p-5">
        <h2 className="text-lg font-extrabold text-text">{t("privacy.notTitle")}</h2>
        <ul className="mt-3 grid gap-2 text-sm font-semibold text-muted">
          {notAsked.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-3xl border-2 border-line bg-surface p-5">
        <h2 className="text-lg font-extrabold text-text">{t("privacy.contactTitle")}</h2>
        <p className="mt-1.5 text-sm font-semibold text-muted">{t("privacy.contactBody")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={`${WA_LINK}?text=${encodeURIComponent(t("privacy.waPrefill"))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="edge-sm hard-sm flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-black text-ink transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle size={16} aria-hidden /> {t("premium.contactWa", { n: ADMIN_WA })}
          </a>
          <a
            href={IG_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="edge-sm hard-sm flex items-center gap-2 rounded-full bg-surface-hi px-4 py-2 text-sm font-black text-text transition-transform hover:-translate-y-0.5"
          >
            <AtSign size={16} aria-hidden /> {t("premium.contactIg", { n: ADMIN_IG.replace("@", "") })}
          </a>
        </div>
      </section>

      <p className="mt-8 text-sm font-semibold text-muted">
        {t("privacy.backTo")}{" "}
        <Link href="/#alat" className="text-brand-strong underline underline-offset-4">
          {t("privacy.toolList")}
        </Link>{" "}
        {t("privacy.or")}{" "}
        <Link href="/" className="text-brand-strong underline underline-offset-4">
          {t("privacy.home")}
        </Link>
        .
      </p>
    </main>
  );
}
