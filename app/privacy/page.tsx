// language: TSX, file: app/privacy/page.tsx, runtime: server component.
// Halaman kebijakan privasi. Isinya menegaskan perilaku produk yang beneran jalan:
// file diproses di browser, kuota disimpan di localStorage perangkat, kode aktivasi
// juga lokal. Nggak ada klaim tracker/analytics yang nggak bisa dibuktikan.

import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, HardDrive, KeyRound, MessageCircle, AtSign } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { QUOTA_PER_DAY, ADMIN_WA, ADMIN_IG, WA_LINK, IG_LINK } from "@/lib/quota";

export const metadata: Metadata = {
  title: "Kebijakan privasi",
  description:
    "File kamu nggak pernah diunggah. Konversi jalan di browser, kuota harian disimpan di perangkat sendiri, dan kode Premium aktif secara lokal.",
  alternates: { canonical: "/privacy" },
};

const POIN = [
  {
    icon: HardDrive,
    accent: "var(--color-dokumen)",
    judul: "File nggak pernah dikirim",
    isi:
      "Semua konversi (PDF, gambar, Excel, Word, OCR, sampai kompres) jalan di dalam browser kamu. File dibaca dari disk lewat File API, diproses di memori tab, lalu hasilnya langsung diunduh lagi. Server nggak menerima byte file-nya.",
  },
  {
    icon: ShieldCheck,
    accent: "var(--color-gambar)",
    judul: "Yang dikirim cuma angka kuota",
    isi:
      `Kuota gratis ${QUOTA_PER_DAY} konversi per hari dihitung dari perangkat kamu sendiri. Hitungannya disimpan di localStorage browser, bukan di akun. Nggak ada login, email, atau profil yang dibuat.`,
  },
  {
    icon: KeyRound,
    accent: "var(--color-excel)",
    judul: "Kode Premium tersimpan lokal",
    isi:
      "Kode aktivasi Premium berlaku untuk ID perangkat kamu. Setelah diaktifkan, statusnya disimpan di localStorage perangkat itu. Kalau cache browser dibersihkan, status Premium ikut hilang dan kamu bisa minta kode baru ke admin.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative z-10 mx-auto max-w-4xl px-4 pb-14 pt-8 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <span className="hard-sm inline-block -rotate-2 rounded-xl border-2 border-ink bg-[#22b8d6] px-3 py-1 text-xs font-black text-ink">
            privasi dulu
          </span>
          <span className="hard-sm inline-block rotate-1 rounded-xl border-2 border-ink bg-[#a3d61e] px-3 py-1 text-xs font-black text-ink">
            tanpa upload
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-black leading-[1.2] tracking-tight text-text sm:text-4xl">
          Kebijakan privasi,{" "}
          <span className="mt-2 inline-block rounded-xl bg-brand px-2.5 py-1 text-ink">versi singkat.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base font-semibold leading-relaxed text-muted">
          iLikePDF dibuat supaya dokumen sensitif nggak perlu keluar dari perangkat
          kamu. Halaman ini menjelaskan apa yang benar-benar terjadi saat kamu
          mengonversi file, tanpa bahasa hukum yang bikin bingung.
        </p>

        <div className="mt-8 grid gap-4">
          {POIN.map((p) => (
            <section
              key={p.judul}
              className="card-chunky rounded-3xl p-5"
              style={{ ["--accent" as string]: p.accent }}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="edge-sm hard-sm grid h-11 w-11 shrink-0 -rotate-6 place-items-center rounded-xl"
                  style={{ background: p.accent, color: "var(--color-ink)" }}
                >
                  <p.icon size={20} aria-hidden />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-text">{p.judul}</h2>
                  <p className="mt-1.5 text-sm font-semibold leading-relaxed text-muted">{p.isi}</p>
                </div>
              </div>
            </section>
          ))}
        </div>

        <section className="mt-6 rounded-3xl border-2 border-line bg-surface p-5">
          <h2 className="text-lg font-extrabold text-text">Yang nggak kami minta</h2>
          <ul className="mt-3 grid gap-2 text-sm font-semibold text-muted">
            <li>Nggak ada akun, email, atau nomor telepon yang wajib didaftarkan.</li>
            <li>Nggak ada file yang disimpan di server, jadi nggak ada riwayat dokumen.</li>
            <li>Nggak ada penjualan data ke pihak lain, karena data dokumennya nggak pernah kami pegang.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-3xl border-2 border-line bg-surface p-5">
          <h2 className="text-lg font-extrabold text-text">Kalau ada pertanyaan</h2>
          <p className="mt-1.5 text-sm font-semibold text-muted">
            Soal kuota, aktivasi Premium, atau privasi, hubungi admin langsung:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`${WA_LINK}?text=${encodeURIComponent("Halo admin iLikePDF, mau tanya soal privasi.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="edge-sm hard-sm flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-black text-ink transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle size={16} aria-hidden /> WA {ADMIN_WA}
            </a>
            <a
              href={IG_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="edge-sm hard-sm flex items-center gap-2 rounded-full bg-surface-hi px-4 py-2 text-sm font-black text-text transition-transform hover:-translate-y-0.5"
            >
              <AtSign size={16} aria-hidden /> IG {ADMIN_IG.replace("@", "")}
            </a>
          </div>
        </section>

        <p className="mt-8 text-sm font-semibold text-muted">
          Balik ke{" "}
          <Link href="/#alat" className="text-brand underline underline-offset-4">
            daftar alat
          </Link>{" "}
          atau{" "}
          <Link href="/" className="text-brand underline underline-offset-4">
            beranda
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
