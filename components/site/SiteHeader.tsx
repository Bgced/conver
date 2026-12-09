// language: TSX, file: components/site/SiteHeader.tsx, runtime: client.
// Header sticky: logo iLikePDF (sticker kotak kuningan, gaya sticker chunky) + nav
// Beranda / Alat / Privasi (tujuan beneran) + Premium + chip kuota.
// Di bawah nav: QuotaBar (kuota + User ID kelihatan tanpa geser, ikut sticky),
// lalu Ticker (teks berjalan strip merah, nggak ikut sticky biar nggak makan layar).
// MODE ADMIN: desktop Ctrl+Shift+A, HP/klik: ketuk logo 5x dalam 1.5 detik.

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Crown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { QuotaChip } from "./QuotaChip";
import { ThemeToggle } from "./ThemeToggle";
import { QuotaBar } from "./QuotaBar";
import { Ticker } from "./Ticker";
import { AdminPanel } from "./AdminPanel";

export function SiteHeader() {
  const { t } = useI18n();
  const [adminOpen, setAdminOpen] = useState(false);
  const taps = useRef<number[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.code === "KeyA") {
        e.preventDefault();
        setAdminOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Gerakan khusus buat buka Mode Admin di HP: ketuk logo 5x cepat.
  function logoTap() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1500), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      setAdminOpen((v) => !v);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-line bg-base-deep">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" onClick={logoTap} className="group inline-flex min-h-[44px] shrink-0 items-center gap-2.5" title="iLikePDF">
            <span
              aria-hidden
              className="edge-sm hard-sm grid h-9 w-9 -rotate-6 place-items-center rounded-[10px] bg-brand text-ink transition-transform duration-150 group-hover:rotate-0"
            >
              {/* Monogram huruf "i", bukan ikon dokumen: samain sama favicon app/icon.svg */}
              <span className="text-[1.45rem] font-black leading-none tracking-tight">i</span>
            </span>
            <span className="text-lg font-extrabold tracking-tight text-text">iLikePDF</span>
          </Link>
          <span className="hidden whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted opacity-80 lg:inline">
            {t("nav.tagline")}
          </span>

          <nav className="ml-auto flex flex-wrap items-center justify-end gap-1 text-sm font-bold">
            <Link
              href="/"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/#alat"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              {t("nav.tools")}
            </Link>
            <Link
              href="/#how"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              {t("nav.how")}
            </Link>
            <Link
              href="/privacy"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              {t("nav.privacy")}
            </Link>
            <Link
              href="/#premium"
              className="edge-sm hard-sm ml-1 flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-2.5 py-1.5 text-ink transition-transform hover:-translate-y-0.5"
              title={t("nav.premiumTitle")}
            >
              <Crown size={15} aria-hidden />
              <span className="hidden sm:inline">{t("nav.premium")}</span>
            </Link>
            <ThemeToggle />
            <span className="hidden sm:inline-flex">
              <QuotaChip />
            </span>
          </nav>
        </div>
        <QuotaBar />
        <Ticker />
      </header>
      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </>
  );
}