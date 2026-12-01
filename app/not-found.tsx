// language: TSX, file: app/not-found.tsx, runtime: server.
// 404 on-theme (tanpa putih) + jalur balik ke beranda dan kategori.

import Link from "next/link";
import { Compass } from "lucide-react";
import { CATS } from "@/lib/registry/cats";

export default function NotFound() {
  return (
    <main className="relative z-10 grid min-h-screen place-items-center px-4">
      <div
        className="card-chunky w-full max-w-lg rounded-3xl p-6 text-center"
        style={{ ["--accent" as string]: "#ffb020" }}
      >
        <span aria-hidden className="grid place-items-center text-amber-300">
          <Compass size={48} />
        </span>
        <h1 className="mt-3 text-2xl font-black text-text">404, nyasar nih.</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          Alat yang kamu cari nggak ada di iLikePDF. Coba pilih dari kategori di
          bawah ya.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => (
            <Link
              key={c.id}
              href={`/#cat-${c.id}`}
              className="rounded-full border-2 px-3 py-1.5 text-xs font-black transition-all hover:-translate-y-0.5"
              style={{ borderColor: c.accent, color: c.accent }}
            >
              {c.label}
            </Link>
          ))}
        </div>
        <Link
          href="/"
          className="mt-5 inline-block rounded-2xl border-2 border-ink bg-violet-400 px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
        >
          Balik ke beranda
        </Link>
      </div>
    </main>
  );
}