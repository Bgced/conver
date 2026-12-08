// language: TSX, file: components/site/StatsBar.tsx, runtime: client.
// Baris statistik footer: jumlah ORANG dan FILE yang benar-benar sudah dikonversi,
// dihitung di server (D1, anonim per perangkat) lewat /api/stats. Angka di-refresh
// tiap 45 detik selama tab kelihatan, dan langsung naik setiap konversi lokal kelar
// (event "conver:stats"). Kalau API belum tersedia, angkanya disembunyikan —
// nggak pernah nampilin angka karangan.

"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import {
  STATS_REFRESH_MS,
  cachedStats,
  fetchGlobalStats,
  onGlobalStats,
  type GlobalStats,
} from "@/lib/stats";

export function StatsBar() {
  const { t, n } = useI18n();
  const [stats, setStats] = useState<GlobalStats | null>(cachedStats());

  useEffect(() => {
    let alive = true;
    const load = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      void fetchGlobalStats().then((next) => {
        if (alive && next) setStats(next);
      });
    };

    load();
    const off = onGlobalStats((next) => {
      if (alive) setStats(next);
    });
    const id = window.setInterval(load, STATS_REFRESH_MS);
    const onVisible = () => {
      if (!document.hidden) load();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      alive = false;
      off();
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const counter =
    stats && stats.people > 0
      ? stats.files > 0
        ? t("stats.both", { people: n(stats.people), files: n(stats.files) })
        : t("stats.people", { n: n(stats.people) })
      : null;

  return (
    <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted sm:px-6">
      {counter && (
        <>
          <span className="font-extrabold text-text" title={t("stats.title")}>
            {counter}
          </span>
          {" · "}
        </>
      )}
      {t("ws.private")}
    </p>
  );
}
