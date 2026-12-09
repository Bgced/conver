// language: TSX, file: components/site/AdminPanel.tsx, runtime: client.
// Mode Admin (panel lokal): buat generate KODE AKTIVASI Premium dari User ID
// pelanggan setelah dia bayar QRIS. Kode = hash(User ID), jadi admin tinggal
// masukin ID pelanggan, kode keluar, DM ke dia, dia masukin di kolom aktivasi.
// Cara buka (khusus desktop & HP): Ctrl+Shift+A di desktop, atau ketuk logo 5×
// dalam 1.5 detik di HP/klik mouse. Lihat SiteHeader.

"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, KeyRound, LogOut, ShieldCheck, X } from "lucide-react";
import {
  activationCodeFor,
  deactivatePremium,
  getStats,
  getUserId,
  isPremium,
} from "@/lib/quota";

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const [custId, setCustId] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [stats, setStats] = useState({ visits: 0, files: 0 });
  const [premium, setPremium] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uid = getUserId();

  useEffect(() => {
    setStats(getStats());
    setPremium(isPremium());
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function generate(e: React.FormEvent) {
    e.preventDefault();
    const id = custId.trim().toUpperCase();
    if (!id) {
      setMsg("Isi User ID pelanggan dulu (format IKP-XXXX-XXXX).");
      setCode("");
      return;
    }
    setCode(activationCodeFor(id));
    setMsg(null);
  }

  async function copy(text: string, tag: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(tag);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // clipboard diblokir: teksnya tetep kelihatan, tinggal select manual
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mode Admin iLikePDF"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-brand bg-surface p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border-2 border-ink bg-brand">
            <ShieldCheck size={20} color="var(--color-ink)" aria-hidden />
          </span>
          <span className="text-lg font-extrabold text-text">Mode Admin</span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto grid h-8 w-8 place-items-center rounded-full border-2 border-line text-text hover:border-brand"
            aria-label="Tutup Mode Admin"
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        <div className="mt-4 rounded-2xl border-2 border-line bg-base-deep p-3">
          <p className="text-xs font-black uppercase tracking-wider text-muted">ID perangkat ini</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="flex-1 font-mono text-sm font-bold text-text">{uid}</code>
            <button
              type="button"
              onClick={() => copy(uid, "uid")}
              className="grid h-8 w-8 place-items-center rounded-lg border-2 border-line text-muted hover:border-brand hover:text-text"
              aria-label="Salin ID perangkat"
              title="Salin ID perangkat"
            >
              {copied === "uid" ? <Check size={14} color="var(--color-success)" aria-hidden /> : <Copy size={14} aria-hidden />}
            </button>
          </div>
        </div>

        <form onSubmit={generate} className="mt-4">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-text">
              <KeyRound size={14} aria-hidden /> User ID pelanggan (setelah bayar)
            </span>
            <input
              ref={inputRef}
              type="text"
              value={custId}
              onChange={(e) => setCustId(e.target.value)}
              placeholder="IKP-XXXX-XXXX"
              className="input-dark w-full rounded-xl px-3 py-2 font-mono text-sm focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="mt-3 w-full rounded-2xl border-2 border-ink bg-brand px-4 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
            style={{ boxShadow: "3px 3px 0 var(--color-ink)" }}
          >
            Bikin kode aktivasi
          </button>
        </form>

        {msg && <p className="mt-3 text-sm font-semibold text-danger">{msg}</p>}

        {code && (
          <div className="mt-4 rounded-2xl border-2 border-brand bg-brand-tint p-3">
            <p className="text-xs font-black uppercase tracking-wider text-muted">Kode aktivasi</p>
            <div className="mt-1 flex items-center gap-2">
              <code className="flex-1 font-mono text-base font-black tracking-wider text-text">{code}</code>
              <button
                type="button"
                onClick={() => copy(code, "code")}
                className="grid h-8 w-8 place-items-center rounded-lg border-2 border-line text-muted hover:border-brand hover:text-text"
                aria-label="Salin kode aktivasi"
                title="Salin kode aktivasi"
              >
                {copied === "code" ? <Check size={14} color="var(--color-success)" aria-hidden /> : <Copy size={14} aria-hidden />}
              </button>
            </div>
            <p className="mt-2 text-xs font-semibold text-muted">
              Balasan DM ke pelanggan sudah disalin bareng ID-nya kalau kamu klik Salin di bawah.
            </p>
            <button
              type="button"
              onClick={() =>
                copy(
                  `Kode aktivasi Premium iLikePDF: ${code}\nUser ID kamu: ${custId.trim().toUpperCase()}\nMasukin kode itu di kolom "Kode aktivasi" (halaman Premium). Kode spesifik buat ID kamu, berlaku selamanya.`,
                  "dm",
                )
              }
              className="mt-2 w-full rounded-xl border-2 border-line bg-base-deep px-3 py-2 text-xs font-black text-text transition-all hover:border-brand"
            >
              {copied === "dm" ? "Balasan DM tersalin" : "Salin balasan DM buat pelanggan"}
            </button>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-line bg-base-deep p-3">
            <p className="text-xs font-black uppercase tracking-wider text-muted">Kunjungan</p>
            <p className="mt-1 text-xl font-black text-text">{stats.visits}</p>
          </div>
          <div className="rounded-2xl border-2 border-line bg-base-deep p-3">
            <p className="text-xs font-black uppercase tracking-wider text-muted">File diproses</p>
            <p className="mt-1 text-xl font-black text-text">{stats.files}</p>
          </div>
        </div>

        {premium && (
          <button
            type="button"
            onClick={() => {
              deactivatePremium();
              setPremium(false);
              window.dispatchEvent(new CustomEvent("conver:quota"));
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-line bg-surface-hi px-4 py-2.5 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
          >
            <LogOut size={15} aria-hidden /> Matikan Premium di perangkat ini
          </button>
        )}

        <p className="mt-4 text-xs font-semibold leading-relaxed text-muted">
          Cara buka panel: desktop tekan Ctrl+Shift+A, HP ketuk logo iLikePDF 5× cepat.
        </p>
      </div>
    </div>
  );
}