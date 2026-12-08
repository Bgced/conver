// language: TSX, file: components/site/PremiumSection.tsx, runtime: client.
// Kartu Premium + pembayaran QRIS (foto QRIS dari public/qris.jpg) + aktivasi kode.
// Kuota gratis = QUOTA_PER_DAY konversi/hari (lihat lib/quota); Premium = unlimited.
// Harga & kontak admin dikonfigurasi di lib/quota (PREMIUM_PRICE, ADMIN_CONTACT).

"use client";

import { useEffect, useState } from "react";
import { Check, Crown, QrCode, X, Lock } from "lucide-react";
import {
  PREMIUM_PRICE,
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

const FITUR = [
  `Konversi unlimited: kuota gratis ${QUOTA_PER_DAY} per hari dilepas`,
  "Semua 68 alat tetap jalan, tanpa antrian",
  "Tanpa watermark di hasil unduhan",
  "Proses tetap di browser kamu, file nggak pernah diunggah",
];

export function PremiumSection() {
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
      setMsg("Kode aktivasinya masih kosong.");
      return;
    }
    if (activatePremium(code)) {
      setMsg("Premium aktif. Kuota harian jadi unlimited di perangkat ini.");
      setCode("");
      setPremium(true);
      window.dispatchEvent(new CustomEvent("conver:quota"));
    } else {
      setMsg(`Kode nggak cocok sama ID perangkat ini (${getUserId()}). Cek lagi atau minta ke admin.`);
    }
  }

  const dmFormat = `Pembayaran Premium iLikePDF\nNama: (isi nama kamu)\nID: ${uid}\nNominal: ${PREMIUM_PRICE}\nBukti transfer: (lampirkan gambarnya)`;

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
          <Crown size={22} color="#e0a526" aria-hidden />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-text">Premium</h2>
          <p className="text-sm font-semibold text-muted">
            Kuota harian {QUOTA_PER_DAY} konversi gratis. Mau unlimited? Ambil Premium.
          </p>
        </div>
        <div
          className="ml-auto flex items-center gap-2 rounded-2xl border-2 border-line bg-base-deep px-3 py-1.5"
          title="ID ini yang kamu kirim ke admin setelah bayar QRIS"
        >
          <span className="text-xs font-black uppercase tracking-wider text-muted">ID kamu</span>
          <code className="font-mono text-sm font-bold text-text">{uid}</code>
          <button
            type="button"
            onClick={copyFormat}
            className="grid h-7 w-7 place-items-center rounded-lg border-2 border-line text-muted transition-all hover:-translate-y-0.5 hover:border-brand hover:text-text"
            aria-label="Salin format DM pembayaran"
            title="Salin format DM pembayaran (ID + nominal)"
          >
            {copied ? <Check size={13} color="#4ade80" aria-hidden /> : <Copy size={13} aria-hidden />}
          </button>
        </div>
        <span
          className="rounded-full border-2 border-brand px-3 py-1 text-xs font-black text-brand"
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
              <Check size={16} color="#a3d61e" className="mt-0.5 shrink-0" aria-hidden />
              {QUOTA_PER_DAY} konversi per hari
            </li>
            <li className="flex items-start gap-2">
              <Check size={16} color="#a3d61e" className="mt-0.5 shrink-0" aria-hidden />
              Semua alat, semua format
            </li>
            <li className="flex items-start gap-2">
              <Check size={16} color="#a3d61e" className="mt-0.5 shrink-0" aria-hidden />
              Tanpa akun, tanpa upload
            </li>
          </ul>
        </div>

        {/* Kartu premium */}
        <div className="rounded-3xl border-2 border-brand bg-base-deep p-5">
          <p className="text-sm font-black uppercase tracking-wider text-brand">Premium</p>
          <p className="mt-2 text-3xl font-black text-text">
            {PREMIUM_PRICE}
          </p>
          <ul className="mt-4 grid gap-2 text-sm font-semibold text-muted">
            {FITUR.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check size={16} color="#e0a526" className="mt-0.5 shrink-0" aria-hidden />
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
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brand px-4 py-3 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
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
            className="w-full rounded-xl border-2 border-line bg-base-deep px-3 py-2 text-sm font-semibold text-text focus:border-brand focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="rounded-2xl border-2 border-line bg-surface-hi px-4 py-2.5 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
        >
          Aktifkan
        </button>
        {msg && <p className="w-full text-sm font-semibold text-brand">{msg}</p>}
      </form>

      {/* Modal QRIS */}
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bayar Premium via QRIS"
          onClick={() => setOpen(false)}
        >
          <div
            className="my-auto max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl border-2 border-brand bg-surface p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg font-extrabold text-text">Bayar via QRIS</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto grid h-8 w-8 place-items-center rounded-full border-2 border-line text-text hover:border-brand"
                aria-label="Tutup"
              >
                <X size={16} aria-hidden />
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-muted">
              Sebesar <span className="font-black text-brand">{PREMIUM_PRICE}</span>
            </p>

            <div className="mt-4 rounded-2xl border-2 border-line bg-white p-3">
              {/* QR pakai <img> polos, bukan next/image: nggak nggantung optimizer,
                  nggak kena layout lazy-load, dan ukurannya dibatasi 52vh supaya
                  seluruh QR kelihatan tanpa perlu scroll di HP. */}
              <img
                src="/qris.jpg"
                alt="QRIS GoPay Merchant BLUEBERRY DIGITAL & KREA buat bayar Premium iLikePDF"
                width={640}
                height={900}
                className="mx-auto block h-auto max-h-[52vh] w-auto max-w-full rounded-lg bg-white"
                loading="eager"
                decoding="async"
                onError={() => setQrError(true)}
              />
              <p className="mt-2 text-center text-[0.7rem] font-bold uppercase tracking-wider text-ink/70">
                scan pakai m-banking atau e-wallet apa pun yang ada QRIS
              </p>
              {qrError && (
                <a
                  href="/qris.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block text-center text-xs font-black text-[#a16207] underline underline-offset-4"
                >
                  QR nggak tampil? Buka gambarnya di tab baru
                </a>
              )}
            </div>

            <ol className="mt-4 grid gap-1.5 text-sm font-semibold text-muted">
              <li>1. Scan gambar di atas, bayar sesuai nominal.</li>
              <li className="text-text">
                2. Salin format DM, kirim ke admin bareng bukti transfer:
              </li>
            </ol>
            <div className="mt-1 rounded-xl border-2 border-line bg-base-deep p-3 font-mono text-xs leading-relaxed text-muted">
              Pembayaran Premium iLikePDF
              <br />
              Nama: (isi nama kamu)
              <br />
              ID: {uid}
              <br />
              Nominal: {PREMIUM_PRICE}
              <br />
              Bukti transfer: (lampirkan gambarnya)
            </div>
            <button
              type="button"
              onClick={copyFormat}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-line bg-surface-hi px-3 py-2 text-xs font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
            >
              {copied ? <Check size={13} color="#4ade80" aria-hidden /> : <Copy size={13} aria-hidden />}
              {copied ? "Format tersalin" : "Salin format DM pembayaran"}
            </button>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={`${WA_LINK}?text=${encodeURIComponent(dmFormat)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-brand px-3 py-2 text-xs font-black text-ink transition-all hover:-translate-y-0.5"
                title={`Chat admin di WA ${ADMIN_WA}`}
              >
                <MessageCircle size={14} aria-hidden /> WA {ADMIN_WA}
              </a>
              <a
                href={IG_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-line bg-surface-hi px-3 py-2 text-xs font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
                title={`DM admin di IG ${ADMIN_IG}`}
              >
                <AtSign size={14} aria-hidden /> IG {ADMIN_IG.replace("@", "")}
              </a>
            </div>
            <ol className="mt-3 grid gap-1.5 text-sm font-semibold text-muted">
              <li className="text-text">3. Admin balas kasih kode aktivasi.</li>
              <li className="text-text">4. Masukin kode di kolom aktivasi, kelar.</li>
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}