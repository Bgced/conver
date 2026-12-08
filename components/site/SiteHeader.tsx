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
import { QuotaChip } from "./QuotaChip";
import { QuotaBar } from "./QuotaBar";
import { Ticker } from "./Ticker";
import { AdminPanel } from "./AdminPanel";

export function SiteHeader() {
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
              className="edge-sm hard-sm grid h-9 w-9 -rotate-6 place-items-center rounded-[10px] bg-brand transition-transform duration-150 group-hover:rotate-0"
            >
              {/* glyph sama kayak app/icon.svg: dokumen + panah konversi */}
              <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden focusable="false">
                <path
                  d="M20 14h17.5L47 23.5V45a5 5 0 0 1-5 5H20a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z"
                  fill="#14130f"
                />
                <path d="M37.5 14L47 23.5h-9.5z" fill="#6d5612" />
                <g stroke="#e6c65a" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <path d="M24 31h17" />
                  <path d="M37 26.5L41.5 31L37 35.5" />
                  <path d="M43 41H26" />
                  <path d="M30 36.5L25.5 41L30 45.5" />
                </g>
              </svg>
            </span>
            <span className="text-lg font-extrabold tracking-tight text-text">iLikePDF</span>
          </Link>
          <span className="hidden whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted opacity-80 lg:inline">
            tanpa upload · gratis
          </span>

          <nav className="ml-auto flex items-center gap-1 overflow-x-auto text-sm font-bold">
            <Link
              href="/"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              Beranda
            </Link>
            <Link
              href="/#alat"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              Alat
            </Link>
            <Link
              href="/privacy"
              className="shrink-0 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:text-text"
            >
              Privasi
            </Link>
            <Link
              href="/#premium"
              className="edge-sm hard-sm ml-1 flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-2.5 py-1.5 text-ink transition-transform hover:-translate-y-0.5"
              title="Beli Premium: kuota harian unlimited"
            >
              <Crown size={15} aria-hidden />
              <span className="hidden sm:inline">Premium</span>
            </Link>
            <QuotaChip />
          </nav>
        </div>
        <QuotaBar />
        <Ticker />
      </header>
      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </>
  );
}