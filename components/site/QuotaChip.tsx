// language: TSX, file: components/site/QuotaChip.tsx, runtime: client.
// Chip sisa kuota konversi hari ini (blok kuningan solid, gaya sticker).
// Data dari lib/quota (localStorage per perangkat). Event "conver:quota" dipancar
// ToolWorkspace tiap konversi sukses biar chip ini langsung ke-update.

"use client";

import { useEffect, useState } from "react";
import { getQuota, QUOTA_PER_DAY } from "@/lib/quota";
import { useI18n } from "@/lib/i18n";

export function QuotaChip() {
  const { t } = useI18n();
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

  // Satu keluarga kuningan brand; sand pas kuota menipis.
  const bg = habis
    ? "var(--color-brand-deep)"
    : menipis
      ? "var(--color-dokumen)"
      : "var(--color-brand)";
  const fg = habis ? "#f6edda" : "var(--color-ink)";

  return (
    <span
      className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-xs font-black"
      style={{ background: bg, color: fg }}
      title={unlimited ? t("quota.titlePremium") : t("quota.title", { max: QUOTA_PER_DAY })}
    >
      {unlimited
        ? t("quota.unlimited")
        : habis
          ? t("quota.empty", { n: used, max: QUOTA_PER_DAY })
          : t("quota.label", { n: used, max: QUOTA_PER_DAY })}
      {habis ? ` · ${t("quota.used")}` : ""}
    </span>
  );
}