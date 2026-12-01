// language: TSX, file: components/site/SiteHeader.tsx, runtime: server component.
// Header sticky: logo iLikePDF (sticker solid satu warna) + 6 link kategori (tujuan beneran
// ke homepage #cat-<id>, sesuai aturan tombol harus punya tujuan).

import Link from "next/link";
import { Crown } from "lucide-react";
import { CATS } from "@/lib/registry/cats";
import { QuotaChip } from "./QuotaChip";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-base-deep">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-xl border-2 border-line bg-surface-hi font-black text-text transition-transform group-hover:-rotate-6 group-hover:scale-110"
          >
            <span className="text-violet-300">i</span>
          </span>
          <span className="text-lg font-extrabold tracking-tight text-text">
            iLikePDF
          </span>
        </Link>

        <nav className="ml-auto flex items-center gap-1 overflow-x-auto text-sm font-bold">
          {CATS.map((c) => (
            <Link
              key={c.id}
              href={`/#cat-${c.id}`}
              className="flex shrink-0 items-center gap-1.5 rounded-full border-2 border-transparent px-2.5 py-1.5 text-muted transition-all hover:border-line hover:bg-surface-hi hover:text-text hover:-translate-y-0.5"
              title={c.headline}
            >
              <c.icon size={15} aria-hidden />
              <span className="hidden sm:inline">{c.label}</span>
            </Link>
          ))}
          <Link
            href="/#premium"
            className="flex shrink-0 items-center gap-1.5 rounded-full border-2 border-[#a855f7] px-2.5 py-1.5 text-[#a855f7] transition-all hover:-translate-y-0.5"
            title="Beli Premium: kuota harian unlimited"
          >
            <Crown size={15} aria-hidden />
            <span className="hidden sm:inline">Premium</span>
          </Link>
          <QuotaChip />
        </nav>
      </div>
    </header>
  );
}