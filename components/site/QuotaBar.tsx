// language: TSX, file: components/site/QuotaBar.tsx, runtime: client.
// Bar kuota MENONJOL di bawah nav (kelihatan tanpa geser, selalu nempel pas sticky):
// blok kuningan solid "Kuota hari ini X/15", bar progres, dan User ID buat aktivasi Premium.
// Data dari lib/quota (localStorage per perangkat). Event "conver:quota" di-update
// ToolWorkspace tiap konversi sukses.

"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { getQuota, getUserId, QUOTA_PER_DAY } from "@/lib/quota";
import { useI18n } from "@/lib/i18n";

export function QuotaBar() {
  const { t } = useI18n();
  const [q, setQ] = useState<{ used: number; left: number; unlimited: boolean } | null>(null);
  const [uid, setUid] = useState("IKP-????-????");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      setQ(getQuota());
      setUid(getUserId());
    };
    sync();
    window.addEventListener("conver:quota", sync);
    return () => window.removeEventListener("conver:quota", sync);
  }, []);

  // SSR: placeholder dulu ( sama persis kayak render client pertama ), efek nyusul
  // ngisi angka asli. Nggak ada hydration error.
  const unlimited = q?.unlimited ?? false;
  const used = q?.used ?? 0;
  const pct = unlimited ? 100 : Math.min(100, Math.round((used / QUOTA_PER_DAY) * 100));
  const habis = !unlimited && (q?.left ?? QUOTA_PER_DAY) <= 0;

  async function copyId() {
    try {
      await navigator.clipboard.writeText(uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard diblokir: biarin, angka ID-nya tetep kelihatan
    }
  }

  return (
    <div className="border-b-2 border-line bg-base-deep">
      <div className="mx-auto flex max-w-6xl min-w-0 items-center gap-2 px-4 py-1.5 sm:gap-2.5 sm:px-6 sm:py-2">
        <span
          className="shrink-0 truncate rounded-xl border-2 border-ink px-2.5 py-1 text-xs font-black text-ink"
          style={{
            background: habis ? "var(--color-brand-deep)" : "var(--color-brand)",
            color: habis ? "#f6edda" : "var(--color-ink)",
            boxShadow: "2px 2px 0 var(--color-ink)",
          }}
          title={unlimited ? t("quota.titlePremium") : t("quota.title", { max: QUOTA_PER_DAY })}
        >
          {/* HP: cuma angka "0/15" biar nggak mepet; desktop: label penuh. */}
          <span className="sm:hidden">
            {unlimited ? "∞" : `${used}/${QUOTA_PER_DAY}`}
          </span>
          <span className="hidden sm:inline">
            {unlimited
              ? t("quota.unlimited")
              : habis
                ? t("quota.empty", { n: used, max: QUOTA_PER_DAY })
                : t("quota.label", { n: used, max: QUOTA_PER_DAY })}
          </span>
        </span>

        <div
          className="h-3 min-w-0 flex-1 overflow-hidden rounded-full border-2 border-line bg-surface-hi"
          role="progressbar"
          aria-label={t("quota.barLabel")}
          aria-valuemin={0}
          aria-valuemax={QUOTA_PER_DAY}
          aria-valuenow={unlimited ? 0 : used}
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{ width: `${pct}%`, background: "var(--color-brand)" }}
          />
        </div>

        <button
          type="button"
          onClick={copyId}
          className="hidden shrink-0 items-center gap-1.5 rounded-xl border-2 border-line bg-surface px-2.5 py-1 text-xs font-black text-muted transition-all hover:-translate-y-0.5 hover:border-brand hover:text-text sm:flex"
          title={t("quota.copyIdTitle")}
        >
          {copied ? <Check size={13} color="var(--color-success)" aria-hidden /> : <Copy size={13} aria-hidden />}
          <span className="hidden md:inline">ID {uid}</span>
          <span className="md:hidden">{uid.replace("IKP-", "")}</span>
        </button>
      </div>
    </div>
  );
}