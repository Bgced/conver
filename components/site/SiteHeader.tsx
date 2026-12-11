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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-1.5 sm:flex-nowrap sm:gap-y-1.5 sm:px-6 sm:py-3">
          <Link href="/" onClick={logoTap} className="group order-1 inline-flex min-h-[44px] shrink-0 items-center gap-2.5" title="iLikePDF">
            <span
              aria-hidden
              className="edge-sm hard-sm grid h-9 w-9 -rotate-6 place-items-center rounded-[10px] bg-brand text-ink transition-transform duration-150 group-hover:rotate-0"
            >
              {/* Monogram huruf "i", bukan ikon dokumen: samain sama favicon app/icon.svg */}
              <span className="text-[1.45rem] font-black leading-none tracking-tight">i</span>
            </span>
            <span className="text-lg font-extrabold tracking-tight text-text">iLikePDF</span>
          </Link>
          <span className="order-2 hidden whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted opacity-80 lg:inline">
            {t("nav.tagline")}
          </span>

          {/* HP: nav turun ke baris sendiri (satu baris) biar header nggak jadi
              5 baris; desktop tetap sebaris. py-2 = target tap 39px (WCAG min
              24px) — pseudo-element ditolak karena ke-clip overflow-x nav. */}
          <nav className="order-3 -mx-1 flex w-full flex-nowrap items-center gap-0 overflow-x-auto px-1 text-[0.8rem] font-bold [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:order-3 sm:ml-auto sm:w-auto sm:flex-wrap sm:gap-0.5 sm:overflow-visible sm:px-0 sm:text-sm">
            <Link
              href="/"
              className="relative shrink-0 rounded-full border-2 border-transparent px-2 py-2 text-muted transition-colors hover:border-line hover:text-text sm:px-2.5 sm:py-2.5"
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/#alat"
              className="relative shrink-0 rounded-full border-2 border-transparent px-2 py-2 text-muted transition-colors hover:border-line hover:text-text sm:px-2.5 sm:py-2.5"
            >
              {t("nav.tools")}
            </Link>
            <Link
              href="/#how"
              className="relative shrink-0 rounded-full border-2 border-transparent px-2 py-2 text-muted transition-colors hover:border-line hover:text-text sm:px-2.5 sm:py-2.5"
            >
              {t("nav.how")}
            </Link>
            <Link
              href="/privacy"
              className="relative shrink-0 rounded-full border-2 border-transparent px-2 py-2 text-muted transition-colors hover:border-line hover:text-text sm:px-2.5 sm:py-2.5"
            >
              {t("nav.privacy")}
            </Link>
          </nav>

          <span className="order-2 ml-auto flex items-center gap-1 sm:order-4 sm:ml-0">
            <Link
              href="/#premium"
              className="edge-sm hard-sm flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-2.5 py-2 text-ink transition-transform hover:-translate-y-0.5"
              title={t("nav.premiumTitle")}
            >
              <Crown size={15} aria-hidden />
              <span className="hidden sm:inline">{t("nav.premium")}</span>
            </Link>
            <ThemeToggle />
            <span className="hidden sm:inline-flex">
              <QuotaChip />
            </span>
          </span>
        </div>
        <QuotaBar />
      </header>
      {/* Ticker di LUAR header sticky: kalau ikut sticky dia makan ~28px layar
          terus-terusan, terutama di HP. */}
      <Ticker />
      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </>
  );
}