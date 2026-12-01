// language: TSX, file: components/site/PremiumSection.tsx, runtime: client.
// Kartu Premium + pembayaran QRIS (foto QRIS dari public/qris.jpg) + aktivasi kode.
// Kuota gratis = QUOTA_PER_DAY konversi/hari (lihat lib/quota); Premium = unlimited.
// Harga & kontak admin dikonfigurasi di lib/quota (PREMIUM_PRICE, ADMIN_CONTACT).

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Crown, QrCode, X, Lock } from "lucide-react";
import {
  PREMIUM_PRICE,
  ADMIN_CONTACT,
  getQuota,
  QUOTA_PER_DAY,
  isPremium,
  activatePremium,
  deactivatePremium,
} from "@/lib/quota";

const FITUR = [
  `Konversi unlimited — kuota gratis ${QUOTA_PER_DAY} per hari dilepas`,
  "Semua 57 alat tetap jalan, tanpa antrian",
  "Tanpa watermark di hasil unduhan",
  "Proses tetap di browser kamu, file nggak pernah diunggah",
];

export function PremiumSection() {
  const [open, setOpen] = useState(false);
  const [premium, setPremium] = useState(false);
  const [left, setLeft] = useState<number>(QUOTA_PER_DAY);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setPremium(isPremium());
      setLeft(getQuota().left);
    };
    sync();
    window.addEventListener("conver:quota", sync);
    return () => window.removeEventListener("conver:quota", sync);
  }, []);

  function activate(e: React.FormEvent) {
    e.preventDefault();
    if (activatePremium(code)) {
      setMsg("Premium aktif. Kuota harian jadi unlimited di perangkat ini.");
      setCode("");
      setPremium(true);
      window.dispatchEvent(new CustomEvent("conver:quota"));
    } else {
      setMsg("Kode aktivasinya kosong ya.");
    }
  }

  return (
    <section
      id="premium"
      className="mt-12 scroll-mt-24 rounded-3xl border-2 border-[#a855f7] bg-surface p-5 sm:p-6"
      style={{ ["--accent" as string]: "#a855f7" }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span
          aria-hidden
          className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-[#a855f7] bg-base-deep"
        >
          <Crown size={22} color="#a855f7" aria-hidden />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-text">Premium</h2>
          <p className="text-sm font-semibold text-muted">
            Kuota harian {QUOTA_PER_DAY} konversi gratis. Mau unlimited? Ambil Premium.
          </p>
        </div>
        <span
          className="ml-auto rounded-full border-2 border-[#a855f7] px-3 py-1 text-xs font-black text-[#a855f7]"
        >
          {premium ? "Aktif di perangkat ini" : `Sisa kuota: ${left}`}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {/* Kartu gratis */}
        <div className="rounded-3xl border-2 border-line bg-base-deep p-5">
          <p className="text-sm font-black uppercase tracking-wider text-muted">Gratis</p>
          <p className="mt-2 text-3xl font-black text-text">Rp0</p>
          <ul className="mt-4 grid gap-2 text-sm font-semibold text-muted">
            <li className="flex items-start gap-2">
              <Check size={16} color="#a3e635" className="mt-0.5 shrink-0" aria-hidden />
              {QUOTA_PER_DAY} konversi per hari
            </li>
            <li className="flex items-start gap-2">
              <Check size={16} color="#a3e635" className="mt-0.5 shrink-0" aria-hidden />
              Semua alat, semua format
            </li>
            <li className="flex items-start gap-2">
              <Check size={16} color="#a3e635" className="mt-0.5 shrink-0" aria-hidden />
              Tanpa akun, tanpa upload
            </li>
          </ul>
        </div>

        {/* Kartu premium */}
        <div className="rounded-3xl border-2 border-[#a855f7] bg-base-deep p-5">
          <p className="text-sm font-black uppercase tracking-wider text-[#a855f7]">Premium</p>
          <p className="mt-2 text-3xl font-black text-text">
            {PREMIUM_PRICE}
          </p>
          <ul className="mt-4 grid gap-2 text-sm font-semibold text-muted">
            {FITUR.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check size={16} color="#a855f7" className="mt-0.5 shrink-0" aria-hidden />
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
                setMsg("Premium dinonaktifin. Balik ke kuota harian.");
                window.dispatchEvent(new CustomEvent("conver:quota"));
              }}
              className="mt-4 w-full rounded-2xl border-2 border-line bg-surface-hi px-4 py-3 text-sm font-black text-text transition-all hover:-translate-y-0.5"
            >
              Nonaktifkan Premium
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-[#a855f7] px-4 py-3 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
            >
              <QrCode size={16} aria-hidden />
              Bayar via QRIS
            </button>
          )}
        </div>
      </div>

      {/* Aktivasi kode (admin ngasih kode setelah transfer masuk) */}
      <form onSubmit={activate} className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[14rem] flex-1">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-text">
            <Lock size={14} aria-hidden /> Kode aktivasi Premium
          </span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Dikasih admin setelah bayar"
            className="w-full rounded-xl border-2 border-line bg-base-deep px-3 py-2 text-sm font-semibold text-text focus:border-violet-400 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="rounded-2xl border-2 border-line bg-surface-hi px-4 py-2.5 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-[#a855f7]"
        >
          Aktifkan
        </button>
        {msg && <p className="w-full text-sm font-semibold text-[#a855f7]">{msg}</p>}
      </form>

      {/* Modal QRIS */}
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bayar Premium via QRIS"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border-2 border-[#a855f7] bg-surface p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg font-extrabold text-text">Bayar via QRIS</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto grid h-8 w-8 place-items-center rounded-full border-2 border-line text-text hover:border-[#a855f7]"
                aria-label="Tutup"
              >
                <X size={16} aria-hidden />
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-muted">
              Sebesar <span className="font-black text-[#a855f7]">{PREMIUM_PRICE}</span>
            </p>

            <div className="mt-4 rounded-2xl border-2 border-line bg-base-deep p-3">
              <Image
                src="/qris.jpg"
                alt="QRIS buat bayar Premium iLikePDF"
                width={640}
                height={900}
                className="h-auto w-full rounded-xl"
                priority
              />
            </div>

            <ol className="mt-4 grid gap-1.5 text-sm font-semibold text-muted">
              <li>1. Buka e-wallet / m-banking, pilih Bayar ke QRIS.</li>
              <li>2. Scan gambar di atas, bayar sesuai nominal.</li>
              <li>3. Kirim bukti transfer ke admin, nanti dikasih kode aktivasi.</li>
              <li className="text-text">
                4. Masukin kode di kolom aktivasi, kelar.
              </li>
            </ol>
            <p className="mt-3 break-words text-xs font-bold text-muted">
              Admin: <span className="text-[#a855f7]">{ADMIN_CONTACT}</span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}