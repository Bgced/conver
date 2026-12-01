// language: TSX, file: app/error.tsx, runtime: client (error boundary Next.js).
// Error per route: kartu gelap (tanpa putih), tombol reset, jalan tanpa JS pun aman.

"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div
        className="card-chunky w-full max-w-md rounded-3xl p-6 text-center"
        style={{ ["--accent" as string]: "#ff6b81" }}
      >
        <span aria-hidden className="grid place-items-center text-danger">
          <TriangleAlert size={40} />
        </span>
        <h1 className="mt-3 text-xl font-extrabold text-text">
          Yah, ada yang error.
        </h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          Halaman ini lagi nggak bisa dibuka. Coba muat ulang dulu ya.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-2xl border-2 border-ink bg-amber-400 px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
          >
            Coba lagi
          </button>
          <Link
            href="/"
            className="rounded-2xl border-2 border-line bg-surface-hi px-5 py-2.5 text-sm font-black text-text transition-all hover:-translate-y-0.5"
          >
            Balik beranda
          </Link>
        </div>
        {error.digest && (
          <p className="mt-4 break-all text-[10px] text-muted">
            Kode: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}