// language: TSX, file: app/error.tsx, runtime: client (error boundary Next.js).
// Error per route: kartu gelap (tanpa putih), tombol reset, teks ikut bahasa aktif.

"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div
        className="card-chunky w-full max-w-md rounded-3xl p-6 text-center"
        style={{ ["--accent" as string]: "#f0c47e" }}
      >
        <span aria-hidden className="grid place-items-center text-danger">
          <TriangleAlert size={40} />
        </span>
        <h1 className="mt-3 text-xl font-extrabold text-text">{t("errpage.title")}</h1>
        <p className="mt-2 text-sm font-semibold text-muted">{t("errpage.body")}</p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-2xl border-2 border-ink bg-brand px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
          >
            {t("errpage.retry")}
          </button>
          <Link
            href="/"
            className="rounded-2xl border-2 border-line bg-surface-hi px-5 py-2.5 text-sm font-black text-text transition-all hover:-translate-y-0.5"
          >
            {t("errpage.home")}
          </Link>
        </div>
        {error.digest && (
          <p className="mt-4 break-all text-[10px] text-muted">
            {t("errpage.code", { code: error.digest })}
          </p>
        )}
      </div>
    </div>
  );
}
