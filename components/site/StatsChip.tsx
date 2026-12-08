// language: TSX, file: components/site/StatsChip.tsx, runtime: client.
// Chip kecil bukti sosial di hero: "N orang udah convert M file di sini".
// Angka dari /api/stats (server, anonim). Kalau API belum siap, chip-nya nggak
// dirender sama sekali — nggak ada angka palsu, nggak ada layout kosong.

"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cachedStats, fetchGlobalStats, onGlobalStats, type GlobalStats } from "@/lib/stats";

export function StatsChip() {
  const { t, n } = useI18n();
  const [stats, setStats] = useState<GlobalStats | null>(cachedStats());

  useEffect(() => {
    let alive = true;
    void fetchGlobalStats().then((next) => {
      if (alive && next) setStats(next);
    });
    const off = onGlobalStats((next) => {
      if (alive) setStats(next);
    });
    return () => {
      alive = false;
      off();
    };
  }, []);

  if (!stats || stats.people <= 0) return null;

  const label =
    stats.files > 0
      ? t("stats.both", { people: n(stats.people), files: n(stats.files) })
      : t("stats.people", { n: n(stats.people) });

  return (
    <span
      className="hard-sm inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-surface px-3 py-1.5 text-xs font-black text-text"
      title={t("stats.title")}
    >
      <Users size={14} aria-hidden className="text-brand" />
      {label}
    </span>
  );
}
