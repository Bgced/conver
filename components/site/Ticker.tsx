// language: TSX, file: components/site/Ticker.tsx, runtime: client.
// Teks berjalan (marquee) strip kuningan gelap solid di bawah header. Isi dobel (grup
// identik + padding-right per grup, bukan gap track) biar translateX -50% mulus.
// translateX -50% mulus. Tanpa tombol kontrol: jalan terus ke kiri.
// Kekecualian reduced-motion ada di globals.css (marquee wajib jalan).

"use client";

const ITEMS = [
  `Gratis ${15} konversi tiap hari`,
  "File diproses di browser kamu, nggak pernah diunggah",
  "Premium unlimited Rp15.000 / bulan",
  "68 alat konversi lengkap di satu tempat",
  "Bantuan: Cedric — WA 081218554350",
  "Instagram: @cekaaell",
];

function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <span key={t} className="flex shrink-0 items-center gap-8 whitespace-nowrap">
          {t}
          <span aria-hidden className="opacity-70">
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function Ticker() {
  return (
    <div className="ticker relative border-b-2 border-line bg-brand-deep text-[#f6edda]">
      <div className="ticker-track py-1.5 pl-4 text-xs font-black uppercase tracking-wide">
        <Group />
        <Group hidden />
      </div>
    </div>
  );
}