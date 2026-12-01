// language: TSX, file: components/site/QuotaChip.tsx, runtime: client.
// Chip sisa kuota konversi hari ini (gaya situs referensi: "25/25").
// Data dari lib/quota (localStorage per perangkat). Event "conver:quota" dipancar
// ToolWorkspace tiap konversi sukses biar chip ini langsung ke-update.

"use client";

import { useEffect, useState } from "react";
import { getQuota, QUOTA_PER_DAY } from "@/lib/quota";

export function QuotaChip() {
  const [q, setQ] = useState<{ used: number; left: number; unlimited: boolean } | null>(null);

  useEffect(() => {
    const sync = () => setQ(getQuota());
    sync();
    window.addEventListener("conver:quota", sync);
    return () => window.removeEventListener("conver:quota", sync);
  }, []);

  // SSR: belum tau isi localStorage, render teks netral dulu biar nggak hydration error.
  const unlimited = q?.unlimited ?? false;
  const used = q?.used ?? 0;
  const left = q?.left ?? QUOTA_PER_DAY;
  const habis = !unlimited && left <= 0;
  const menipis = !unlimited && !habis && left <= 5;

  const tone = unlimited
    ? { border: "#a855f7", color: "#a855f7" }
    : habis
      ? { border: "#ff4d3d", color: "#ff4d3d" }
      : menipis
        ? { border: "#ffb020", color: "#ffb020" }
        : { border: "#a3e635", color: "#a3e635" };

  return (
    <span
      className="shrink-0 rounded-full border-2 px-3 py-1 text-xs font-black"
      style={{ borderColor: tone.border, color: tone.color }}
      title={
        unlimited
          ? "Premium aktif: kuota harian unlimited"
          : `Kuota konversi gratis ${QUOTA_PER_DAY} per hari, reset tiap tanggal ganti`
      }
    >
      {unlimited ? "Premium: unlimited" : `Kuota hari ini: ${used}/${QUOTA_PER_DAY}`}
      {habis ? " · habis" : ""}
    </span>
  );
}