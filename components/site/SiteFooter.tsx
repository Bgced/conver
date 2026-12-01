// language: TSX, file: components/site/SiteFooter.tsx, runtime: server component.
// Footer gelap (tinta, bukan putih) + penegas privasi: konversi jalan di browser.

import Link from "next/link";
import { CATS } from "@/lib/registry/cats";

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t-2 border-line bg-ink/90">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-xl font-extrabold text-text">Conver</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Konverter file serba bisa yang jalan di browser kamu. File nggak
            pernah diunggah ke server, jadi aman buat dokumen sensitif.
          </p>
        </div>
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wider text-muted">
            Kategori
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {CATS.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/#cat-${c.id}`}
                  className="flex items-center gap-1.5 text-muted transition-colors hover:text-text"
                >
                  <span aria-hidden>{c.emoji}</span>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t-2 border-line/70">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted sm:px-6">
          Semua proses konversi terjadi di perangkat kamu. Gratis tanpa akun.
        </p>
      </div>
    </footer>
  );
}