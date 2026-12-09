// language: TSX, file: components/site/Ticker.tsx, runtime: client.
// Teks berjalan (marquee) strip kuningan gelap solid di bawah header. Isi dobel (grup
// identik + padding-right per grup, bukan gap track) biar translateX -50% mulus.
// translateX -50% mulus. Tanpa tombol kontrol: jalan terus ke kiri.
// Kekecualian reduced-motion ada di globals.css (marquee wajib jalan).

"use client";

import { useI18n } from "@/lib/i18n";

function Group({ items, hidden = false }: { items: string[]; hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((text) => (
        <span key={text} className="flex shrink-0 items-center gap-8 whitespace-nowrap">
          {text}
          <span aria-hidden className="opacity-70">
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function Ticker() {
  const { t } = useI18n();
  const items = [
    t("ticker.1", { n: 15 }),
    t("ticker.2"),
    t("ticker.3"),
    t("ticker.4"),
    t("ticker.5"),
    t("ticker.6"),
  ];

  return (
    <div className="ticker relative hidden border-b-2 border-line bg-brand text-ink sm:block">
      <div className="ticker-track py-1.5 pl-4 text-xs font-black uppercase tracking-wide">
        <Group items={items} />
        <Group items={items} hidden />
      </div>
    </div>
  );
}