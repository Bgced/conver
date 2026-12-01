// language: TSX, file: components/site/StatsBar.tsx, runtime: client.
// Baris statistik di footer: kunjungan + total file yang diproses.
// ANGKA LOKAL (localStorage per perangkat) karena repo belum punya backend —
// label di UI sengaja jujur bilang "di perangkat kamu", jangan dikira global.
// Kunjungan kehitung sekali per sesi browser (sessionStorage).

"use client";

import { useEffect, useState } from "react";
import { getStats, recordVisit } from "@/lib/quota";

export function StatsBar() {
  const [stats, setStats] = useState<{ visits: number; files: number } | null>(null);

  useEffect(() => {
    recordVisit();
    setStats(getStats());
  }, []);

  const visits = stats?.visits ?? 0;
  const files = stats?.files ?? 0;

  return (
    <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted sm:px-6">
      Kunjungan: {visits.toLocaleString("id-ID")} · File diproses:{" "}
      {files.toLocaleString("id-ID")} <span className="opacity-70">(di perangkat kamu)</span>
      {" · "}Semua proses konversi terjadi di perangkat kamu. Gratis tanpa akun.
    </p>
  );
}