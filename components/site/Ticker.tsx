// language: TSX, file: components/site/Ticker.tsx, runtime: client.
// Teks berjalan (marquee) strip merah solid di bawah header. Isi dobel (grup
// identik + padding-right per grup, bukan gap track) biar translateX -50% mulus.
// Jeda: hover otomatis + tombol pause/lanjut (aria-pressed). Reduced-motion: mati.

"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

const ITEMS = [
  `Gratis ${15} konversi tiap hari`,
  "File diproses di browser kamu, nggak pernah diunggah",
  "Premium unlimited Rp15.000 / bulan",
  "57 alat konversi lengkap di satu tempat",
  "Bantuan: WA 081218554350",
  "Instagram: @cekaaell",
];

function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <span key={t} className="flex shrink-0 items-center gap-8 whitespace-nowrap">
          {t}
          <span aria-hidden className="opacity-70">
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function Ticker() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className="ticker relative border-b-2 border-line bg-brand-deep text-[#ffe9ea]"
      data-paused={paused || undefined}
    >
      <div className="ticker-track py-1.5 pl-4 text-xs font-black uppercase tracking-wide">
        <Group />
        <Group hidden />
      </div>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-pressed={paused}
        aria-label={paused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan"}
        className="absolute right-1.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-brand text-ink transition-transform hover:scale-110"
      >
        {paused ? <Play size={11} aria-hidden /> : <Pause size={11} aria-hidden />}
      </button>
    </div>
  );
}