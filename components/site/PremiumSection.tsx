// language: TSX, file: components/site/PremiumSection.tsx, runtime: client.
// Kartu Premium + pembayaran QRIS (foto QRIS dari public/qris.jpg) + aktivasi kode.
// Kuota gratis = QUOTA_PER_DAY konversi/hari (lihat lib/quota); Premium = unlimited.
// Harga & kontak admin dikonfigurasi di lib/quota (PREMIUM_PRICE, ADMIN_*).
// Semua teks ikut bahasa aktif; format DM ikut bahasa biar admin terima pesan rapi.

"use client";

import { useEffect, useState } from "react";
import { Check, Crown, QrCode, X, Lock } from "lucide-react";
import {
  ADMIN_IG,
  ADMIN_WA,
  WA_LINK,
  IG_LINK,
  getQuota,
  getUserId,
  QUOTA_PER_DAY,
  isPremium,
  activatePremium,
  deactivatePremium,
} from "@/lib/quota";
import { Copy, MessageCircle, AtSign } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function PremiumSection() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [premium, setPremium] = useState(false);
  const [left, setLeft] = useState<number>(QUOTA_PER_DAY);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [uid, setUid] = useState("IKP-????-????");
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    const sync = () => {
      setPremium(isPremium());
      setLeft(getQuota().left);
      setUid(getUserId());
    };
    sync();
    window.addEventListener("conver:quota", sync);
    return () => window.removeEventListener("conver:quota", sync);
  }, []);

  // Escape buat nutup modal QRIS (biar nggak kejebak di overlay)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function activate(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setMsg(t("premium.codeEmpty"));
      return;
    }
    if (activatePremium(code)) {
      setMsg(t("premium.codeOk"));
      setCode("");
      setPremium(true);
      window.dispatchEvent(new CustomEvent("conver:quota"));
    } else {
      setMsg(t("premium.codeBad", { id: getUserId() }));
    }
  }

  const price = t("premium.price");
  const dmFormat = [
    t("premium.dmHeader"),
    t("premium.dmName"),
    t("premium.dmId", { id: uid }),
    t("premium.dmAmount", { price }),
    t("premium.dmProof"),
  ].join("\n");

  const features = [
    t("premium.feat1", { n: QUOTA_PER_DAY }),
    t("premium.feat2"),
    t("premium.feat3"),
    t("premium.feat4"),
  ];

  async function copyFormat() {
    try {
      await navigator.clipboard.writeText(dmFormat);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard diblokir: format tetep kelihatan di bawah, tinggal select
    }
  }

  return (
    <section
      id="premium"
      className="mt-12 scroll-mt-24 rounded-3xl border-2 border-brand bg-surface p-5 sm:p-6"
      style={{ ["--accent" as string]: "var(--color-brand)" }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span
          aria-hidden
          className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-brand bg-base-deep"
        >
          <Crown size={22} color="var(--color-brand-strong)" aria-hidden />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-text">{t("nav.premium")}</h2>
          <p className="text-sm font-semibold text-muted">
            {t("premium.sub", { n: QUOTA_PER_DAY })}
          </p>
        </div>
        <div
          className="ml-auto flex items-center gap-2 rounded-2xl border-2 border-line bg-base-deep px-3 py-1.5"
          title={t("premium.idTitle")}
        >
          <span className="text-xs font-black uppercase tracking-wider text-muted">{t("premium.idLabel")}</span>
          <code className="font-mono text-sm font-bold text-text">{uid}</code>
          <button
            type="button"
            onClick={copyFormat}
            className="grid h-7 w-7 place-items-center rounded-lg border-2 border-line text-muted transition-all hover:-translate-y-0.5 hover:border-brand hover:text-text"
            aria-label={t("premium.copyFormat")}
            title={t("premium.copyFormat")}
          >
            {copied ? <Check size={13} color="var(--color-success)" aria-hidden /> : <Copy size={13} aria-hidden />}
          </button>
        </div>
        <span className="rounded-full border-2 border-brand px-3 py-1 text-xs font-black text-brand-strong">
          {premium ? t("premium.active") : t("premium.left", { n: left })}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {/* Kartu gratis */}
        <div className="rounded-3xl border-2 border-line bg-base-deep p-5">
          <p className="text-sm font-black uppercase tracking-wider text-muted">{t("premium.free")}</p>
          <p className="mt-2 text-3xl font-black text-text">{t("premium.freePrice")}</p>
          <ul className="mt-4 grid gap-2 text-sm font-semibold text-muted">
            <li className="flex items-start gap-2">
              <Check size={16} color="var(--color-excel)" className="mt-0.5 shrink-0" aria-hidden />
              {t("premium.perDay", { n: QUOTA_PER_DAY })}
            </li>
            <li className="flex items-start gap-2">
              <Check size={16} color="var(--color-excel)" className="mt-0.5 shrink-0" aria-hidden />
              {t("premium.allTools")}
            </li>
            <li className="flex items-start gap-2">
              <Check size={16} color="var(--color-excel)" className="mt-0.5 shrink-0" aria-hidden />
              {t("premium.noAccount")}
            </li>
          </ul>
        </div>

        {/* Kartu premium */}
        <div className="rounded-3xl border-2 border-brand bg-base-deep p-5">
          <p className="text-sm font-black uppercase tracking-wider text-brand-strong">Premium</p>
          <p className="mt-2 text-3xl font-black text-text">{price}</p>
          <ul className="mt-4 grid gap-2 text-sm font-semibold text-muted">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check size={16} color="var(--color-brand-strong)" className="mt-0.5 shrink-0" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          {premium ? (
            <button
              type="button"
              onClick={() => {
                deactivatePremium();
                setPremium(false);
                setMsg(t("premium.deactivated"));
                window.dispatchEvent(new CustomEvent("conver:quota"));
              }}
              className="mt-4 w-full rounded-2xl border-2 border-line bg-surface-hi px-4 py-3 text-sm font-black text-text transition-all hover:-translate-y-0.5"
            >
              {t("premium.deactivate")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brand px-4 py-3 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
            >
              <QrCode size={16} aria-hidden />
              {t("premium.payQris")}
            </button>
          )}
        </div>
      </div>

      {/* Aktivasi kode (admin ngasih kode setelah transfer masuk) */}
      <form onSubmit={activate} className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[14rem] flex-1">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-text">
            <Lock size={14} aria-hidden /> {t("premium.codeLabel")}
          </span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t("premium.codePlaceholder")}
            className="w-full rounded-xl border-2 border-line bg-base-deep px-3 py-2 text-sm font-semibold text-text focus:border-brand focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="rounded-2xl border-2 border-line bg-surface-hi px-4 py-2.5 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
        >
          {t("premium.activate")}
        </button>
        {msg && <p className="w-full text-sm font-semibold text-brand-strong">{msg}</p>}
      </form>

      {/* Modal QRIS */}
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("premium.modal")}
          onClick={() => setOpen(false)}
        >
          <div
            className="my-auto max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl border-2 border-brand bg-surface p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg font-extrabold text-text">{t("premium.modal")}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto grid h-8 w-8 place-items-center rounded-full border-2 border-line text-text hover:border-brand"
                aria-label={t("premium.close")}
              >
                <X size={16} aria-hidden />
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-muted">
              {t("premium.amount")} <span className="font-black text-brand-strong">{price}</span>
            </p>

            <div className="mt-4 rounded-2xl border-2 border-line bg-white p-3">
              {/* QR pakai <img> polos, bukan next/image: nggak nggantung optimizer,
                  nggak kena layout lazy-load, dan ukurannya dibatasi 52vh supaya
                  seluruh QR kelihatan tanpa perlu scroll di HP. */}
              <img
                src="/qris.jpg"
                alt={
                  lang === "en"
                    ? "QRIS GoPay Merchant BLUEBERRY DIGITAL & KREA to pay for iLikePDF Premium"
                    : "QRIS GoPay Merchant BLUEBERRY DIGITAL & KREA buat bayar Premium iLikePDF"
                }
                width={640}
                height={900}
                className="mx-auto block h-auto max-h-[52vh] w-auto max-w-full rounded-lg bg-white"
                loading="eager"
                decoding="async"
                onError={() => setQrError(true)}
              />
              <p className="mt-2 text-center text-[0.7rem] font-bold uppercase tracking-wider text-ink/70">
                {t("premium.scanHint")}
              </p>
              {qrError && (
                <a
                  href="/qris.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block text-center text-xs font-black text-[#a16207] underline underline-offset-4"
                >
                  {t("premium.qrBroken")}
                </a>
              )}
            </div>

            <ol className="mt-4 grid gap-1.5 text-sm font-semibold text-muted">
              <li>{t("premium.step1")}</li>
              <li className="text-text">{t("premium.step2")}</li>
            </ol>
            <div className="mt-1 whitespace-pre-line rounded-xl border-2 border-line bg-base-deep p-3 font-mono text-xs leading-relaxed text-muted">
              {dmFormat}
            </div>
            <button
              type="button"
              onClick={copyFormat}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-line bg-surface-hi px-3 py-2 text-xs font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
            >
              {copied ? <Check size={13} color="var(--color-success)" aria-hidden /> : <Copy size={13} aria-hidden />}
              {copied ? t("premium.copied") : t("premium.copyFormat")}
            </button>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={`${WA_LINK}?text=${encodeURIComponent(dmFormat)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-brand px-3 py-2 text-xs font-black text-ink transition-all hover:-translate-y-0.5"
                title={t("premium.waTitle", { n: ADMIN_WA })}
              >
                <MessageCircle size={14} aria-hidden /> {t("premium.contactWa", { n: ADMIN_WA })}
              </a>
              <a
                href={IG_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-line bg-surface-hi px-3 py-2 text-xs font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
                title={t("premium.igTitle", { n: ADMIN_IG })}
              >
                <AtSign size={14} aria-hidden /> {t("premium.contactIg", { n: ADMIN_IG.replace("@", "") })}
              </a>
            </div>
            <ol className="mt-3 grid gap-1.5 text-sm font-semibold text-muted">
              <li className="text-text">{t("premium.step3")}</li>
              <li className="text-text">{t("premium.step4")}</li>
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
