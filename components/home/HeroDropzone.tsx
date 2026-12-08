// language: TSX, file: components/home/HeroDropzone.tsx, runtime: client.
// Dropzone hero foto->PDF dengan tombol START di depan: pilih/lepas file dulu,
// file cuma disimpan di daftar (nggak langsung diproses), baru konversi jalan
// setelah tombol "Start converting" ditekan. Validasi ekstensi/ukuran/jumlah,
// kuota dipotong saat start, dan hasilnya dikasih tombol Unduh (tanpa auto-download).

"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, ArrowRight, X } from "lucide-react";
import { consumeQuota, recordFiles } from "@/lib/quota";
import { reportConversion } from "@/lib/stats";
import { useI18n } from "@/lib/i18n";

const ACCEPT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif", ".heic", ".heif"];
const MAX_FILES = 60;
const MAX_MB = 80;

export function HeroDropzone() {
  const { t, n } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<{ url: string; name: string } | null>(null);

  function clearResult() {
    if (result) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }
  }

  /** Terima file dari dialog/drag: validasi dulu, TIDAK langsung mengonversi. */
  function pick(list: FileList | File[]) {
    if (busy) return;
    const arr = Array.from(list);
    if (arr.length === 0) return;
    if (arr.length > MAX_FILES) {
      setErr(t("hero.errMany", { n: MAX_FILES }));
      return;
    }
    for (const f of arr) {
      const ext = f.name.toLowerCase().split(".").pop() ?? "";
      if (!ACCEPT.includes(`.${ext}`)) {
        setErr(t("hero.errExt", { name: f.name }));
        return;
      }
      if (f.size === 0) {
        setErr(t("hero.errEmpty", { name: f.name }));
        return;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        setErr(t("hero.errBig", { name: f.name, mb: MAX_MB }));
        return;
      }
    }
    setErr(null);
    clearResult();
    setFiles(arr);
  }

  /** Tombol start: kalau belum ada file, buka dialog; kalau ada, proses. */
  function start() {
    if (busy) return;
    if (files.length === 0) {
      inputRef.current?.click();
      return;
    }
    void convert();
  }

  async function convert() {
    if (!consumeQuota()) {
      setErr(t("hero.errQuota"));
      return;
    }
    setErr(null);
    clearResult();
    setBusy(true);
    setProg({ done: 0, total: files.length });
    try {
      const { imagesToPdfEx } = await import("@/lib/convert");
      const outName =
        files.length === 1
          ? `${files[0]!.name.replace(/\.[^.]+$/, "")}.pdf`
          : "foto-ilikepdf.pdf";
      const out = await imagesToPdfEx(
        files,
        { pageSize: "original", margin: 0, quality: 92 },
        outName,
        (done, total) => setProg({ done, total })
      );
      setResult({ url: URL.createObjectURL(out.blob), name: out.name });
      recordFiles(files.length);
      void reportConversion(files.length);
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : t("hero.errFail"));
    } finally {
      setBusy(false);
      setProg(null);
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(",")}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) pick(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Tombol utama di depan: Start converting */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={start}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brand px-6 py-3.5 text-base font-black text-ink shadow-[0_4px_0_0_var(--color-line)] transition-all hover:-translate-y-1 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy ? (
            <Loader2 size={18} aria-hidden className="animate-spin" />
          ) : (
            <Camera size={18} aria-hidden />
          )}
          {busy ? t("hero.busy") : t("hero.start")}
          {!busy && <ArrowRight size={18} aria-hidden />}
        </button>
        {files.length > 0 && !busy && (
          <button
            type="button"
            onClick={() => {
              setFiles([]);
              clearResult();
              setErr(null);
              inputRef.current?.click();
            }}
            className="rounded-2xl border-2 border-line bg-surface px-4 py-3 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
          >
            {t("hero.change")}
          </button>
        )}
      </div>

      {/* Dropzone: target drag & drop + jalur pilih file kedua */}
      <div
        role="button"
        tabIndex={0}
        aria-label={busy ? t("hero.ariaBusy") : t("hero.ariaPick")}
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
          if (!busy) pick(e.dataTransfer.files);
        }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-dashed px-5 py-5 text-center transition-all ${
          busy
            ? "border-line bg-surface/80"
            : drag
              ? "border-brand bg-surface-hi"
              : "border-line bg-surface/70 hover:border-brand"
        }`}
      >
        <p className="text-sm font-extrabold text-text">{t("hero.orDrop")}</p>
        <p className="text-xs font-semibold text-muted">
          {busy
            ? prog
              ? `${prog.done}/${prog.total}`
              : t("hero.busy")
            : t("hero.choose")}
        </p>
      </div>

      {/* File terpilih */}
      {files.length > 0 && (
        <div className="mt-3 rounded-2xl border-2 border-line bg-surface-hi px-4 py-3">
          <p className="text-xs font-black uppercase tracking-wider text-muted">
            {t("hero.selected", { n: n(files.length) })}
          </p>
          <ul className="mt-1 grid gap-0.5">
            {files.slice(0, 4).map((f) => (
              <li key={`${f.name}:${f.size}`} className="truncate text-sm font-bold text-text">
                {f.name}
              </li>
            ))}
            {files.length > 4 && (
              <li className="text-xs font-semibold text-muted">+{n(files.length - 4)}</li>
            )}
          </ul>
        </div>
      )}

      {/* Progress */}
      {busy && (
        <div className="mt-3">
          <div className="h-3 overflow-hidden rounded-full border-2 border-line bg-base-deep">
            <div
              className={`relative h-full rounded-full ${prog ? "transition-all" : "bar-indeterminate"}`}
              style={{
                width: prog && prog.total > 0 ? `${Math.round((prog.done / prog.total) * 100)}%` : "100%",
                background: "var(--color-brand)",
              }}
            />
          </div>
        </div>
      )}

      {/* Hasil */}
      {result && !busy && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-surface-hi px-4 py-3">
          <p className="text-sm font-bold text-text">{t("hero.pdfReady", { name: result.name })}</p>
          <a
            href={result.url}
            download={result.name}
            className="rounded-2xl border-2 border-ink bg-brand px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
          >
            {t("ws.download")}
          </a>
          <button
            type="button"
            onClick={() => {
              clearResult();
              setFiles([]);
            }}
            className="flex items-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-sm font-bold text-text transition-all hover:-translate-y-0.5"
          >
            <X size={14} aria-hidden />
            {t("ws.reset")}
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
