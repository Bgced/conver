// language: TSX, file: components/home/HeroDropzone.tsx, runtime: client.
// Dropzone hero foto->PDF: nerima gambar, validasi ekstensi/ukuran/jumlah,
// langsung imagesToPdfEx (HEIC/AVIF/GIF/BMP ikut ke-handle) — hasilnya
// dikasih tombol Unduh biar pengguna yang milih mau download atau nggak
// (tanpa auto-download, tanpa nge-route ke /gambar-ke-pdf). Kuota & stats tetap dicatat.

"use client";

import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { consumeQuota, recordFiles } from "@/lib/quota";

const ACCEPT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif", ".heic", ".heif"];
const MAX_FILES = 60;
const MAX_MB = 80;

export function HeroDropzone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<{ url: string; name: string } | null>(null);

  async function accept(list: FileList | File[]) {
    if (busy) return;
    const arr = Array.from(list);
    if (arr.length === 0) return;
    if (arr.length > MAX_FILES) {
      setErr(`Kebanyakan file. Maksimal ${MAX_FILES} foto sekaligus.`);
      return;
    }
    for (const f of arr) {
      const ext = f.name.toLowerCase().split(".").pop() ?? "";
      if (!ACCEPT.includes(`.${ext}`)) {
        setErr(`"${f.name}" bukan format foto yang didukung (JPG, PNG, WebP, HEIC, dan lainnya).`);
        return;
      }
      if (f.size === 0) {
        setErr(`"${f.name}" kosong, coba pilih file lain ya.`);
        return;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        setErr(`"${f.name}" kegedean. Maksimal ${MAX_MB} MB per foto.`);
        return;
      }
    }
    if (!consumeQuota()) {
      setErr("Kuota gratis hari ini udah habis. Balik besok atau aktifkan Premium ya.");
      return;
    }
    setErr(null);
    if (result) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }
    setBusy(true);
    setProg({ done: 0, total: arr.length });
    try {
      const { imagesToPdfEx } = await import("@/lib/convert");
      const outName =
        arr.length === 1
          ? `${arr[0]!.name.replace(/\.[^.]+$/, "")}.pdf`
          : "foto-ilikepdf.pdf";
      const out = await imagesToPdfEx(
        arr,
        { pageSize: "original", margin: 0, quality: 92 },
        outName,
        (done, total) => setProg({ done, total })
      );
      setResult({ url: URL.createObjectURL(out.blob), name: out.name });
      recordFiles(arr.length);
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : "Gagal ngubah foto ke PDF. Coba lagi ya.");
    } finally {
      setBusy(false);
      setProg(null);
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={busy ? "Lagi ngubah foto ke PDF" : "Pilih foto buat dijadikan PDF"}
        aria-disabled={busy || undefined}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!busy) inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!busy) accept(e.dataTransfer.files);
        }}
        className={`group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-[3px] border-dashed px-6 py-8 text-center transition-all hover:-translate-y-1 hover:shadow-2xl ${
          busy
            ? "border-line bg-surface/80"
            : drag
              ? "border-amber-300 bg-surface-hi scale-[1.02]"
              : "border-line bg-surface/80 hover:border-amber-300"
        }`}
      >
        <span
          aria-hidden
          className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-amber-400 shadow-lg transition-transform group-hover:rotate-12 group-hover:scale-110"
        >
          {busy ? (
            <Loader2 size={26} aria-hidden color="var(--color-ink)" className="animate-spin" />
          ) : (
            <Camera size={26} aria-hidden color="var(--color-ink)" />
          )}
        </span>
        <p className="text-lg font-extrabold text-text">
          {busy ? "Ngubah foto ke PDF…" : "Tarik foto ke sini"}
        </p>
        <p className="text-sm font-semibold text-muted">
          {busy
            ? prog
              ? `${prog.done} dari ${prog.total} foto masuk PDF, hasilnya langsung keunduh`
              : "Bentar ya, lagi diproses"
            : "atau klik buat pilih dari galeri, JPG/PNG/WebP/HEIC bebas"}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT.join(",")}
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) accept(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {result && !busy && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-surface-hi px-4 py-3">
          <p className="text-sm font-bold text-text">
            PDF siap — {result.name}
          </p>
          <a
            href={result.url}
            download={result.name}
            className="rounded-2xl border-2 border-ink bg-brand px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
          >
            Unduh PDF
          </a>
          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(result.url);
              setResult(null);
            }}
            className="rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-sm font-bold text-text transition-all hover:-translate-y-0.5"
          >
            Buang
          </button>
        </div>
      )}
      {err && (
        <p className="mt-3 rounded-xl border-2 border-danger bg-danger/10 px-3 py-2 text-sm font-bold text-text">
          {err}
        </p>
      )}
    </div>
  );
}