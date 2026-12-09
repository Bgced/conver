// language: TSX, file: components/home/HeroDropzone.tsx, runtime: client.
// Dropzone hero dengan pemilih format tujuan: pilih/lepas file langsung ikut
// dieksekusi (tanpa tombol Start sebagai gerbang — download langsung muncul
// begitu konversi matang), validasi ekstensi/ukuran/jumlah, kuota dipotong
// saat start, hasilnya dikasih tombol unduh (per file atau ZIP semua),
// tanpa auto-download.
//
// Kekalahan konversi TIDAK BOLEH diam-diam: pesan error dari pipeline gambar
// (bahasa Indonesia dari lib/image) diterjemahin ke Inggris dan ditampilkan
// besar di bawah dropzone, di slot yang sama dengan hasil.

"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, ArrowRight, X, Package, TriangleAlert, Download } from "lucide-react";
import { consumeQuota, getQuota, isPremium, recordFiles } from "@/lib/quota";
import { reportConversion } from "@/lib/stats";
import { useI18n } from "@/lib/i18n";

const ACCEPT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif", ".heic", ".heif"];
const MAX_FILES = 60;
const MAX_MB = 80;

/** Format tujuan yang bisa dipilih di hero. PDF = semua foto jadi satu
 *  dokumen; lainnya = satu hasil per file. */
const TARGETS = [
  { id: "pdf", label: "PDF" },
  { id: "jpg", label: "JPG" },
  { id: "png", label: "PNG" },
  { id: "webp", label: "WebP" },
] as const;

type Target = (typeof TARGETS)[number]["id"];

/** Hasil konversi: blob ikut disimpan biar bisa dibungkus jadi ZIP. */
type Result = { url: string; name: string; blob: Blob };

/** Pesan error dari lib/image datang dalam bahasa Indonesia. Kamus ini
 *  nerjemahin frasa yang dikenal ke Inggris biar konsisten sama UI. */
const ERR_EN: [RegExp, string][] = [
  [/File-nya kosong, coba upload ulang ya\./g, "The file is empty, try uploading it again."],
  [/bukan gambar yang valid\. Coba lagi ya\./g, "is not a valid image. Try again."],
  [/Formatnya bukan gambar yang bisa dibuka browser\./g, "The browser cannot decode this format."],
  [/Isi HEIC-nya rusak atau bukan foto HEIC beneran\./g, "The HEIC file is damaged or not a real HEIC photo."],
  [/Library HEIC gagal dimuat, coba refresh halaman ya\./g, "The HEIC library failed to load — refresh the page and try again."],
  [/Format TIFF-nya rusak atau kompresinya belum didukung\./g, "The TIFF file is damaged or its compression is not supported."],
  [/AVIF-nya gagal dibaca\. Coba file lain ya\./g, "The AVIF file could not be read. Try another file."],
  [/Isi ICO-nya bukan PNG, browser belum bisa buka ikon ini\./g, "The ICO file is not PNG-based and this browser cannot open it."],
  [/SVG-nya rusak atau nggak punya ukuran \(width\/height\) yang jelas\./g, "The SVG file is broken or has no clear width/height."],
  [/Rotasi EXIF-nya gagal diterapkan\./g, "The EXIF rotation could not be applied."],
  [/SVG-nya gagal di-render \(format rusak\?\)\./g, "The SVG file could not be rendered."],
  [/gagal diproses\./g, "failed to convert."],
  [/Yah, gagal\. /g, ""],
  [/Dibatalin deh\. Hasil yang udah jadi gak disimpen\./g, "Cancelled. Finished results were not saved."],
];

/** Terjemahin pesan error pipeline ke Inggris; frasa yang nggak dikenal dibiarkan. */
function translateError(msg: string): string {
  let out = msg;
  for (const [re, en] of ERR_EN) out = out.replace(re, en);
  return out.trim();
}

export function HeroDropzone() {
  const { t, n } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [target, setTarget] = useState<Target>("pdf");
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState<{ done: number; total: number } | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  // Sisa kuota: null = belum tau (SSR), Number.POSITIVE_INFINITY = Premium.
  // Disegarkan tiap event "conver:quota" biar tombol Start selalu jujur.
  const [quotaLeft, setQuotaLeft] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setQuotaLeft(isPremium() ? Number.POSITIVE_INFINITY : getQuota().left);
    sync();
    window.addEventListener("conver:quota", sync);
    return () => window.removeEventListener("conver:quota", sync);
  }, []);

  // Drop di MANA PUN di halaman harus masuk ke hero — bukan cuma di kotak
  // dropzone-nya. Tanpa ini, drop yang meleset bikin browser membuka filenya
  // (navigate) dan seluruh state hilang.
  const pickRef = useRef(pick);
  pickRef.current = pick;
  useEffect(() => {
    const prevent = (e: DragEvent) => e.preventDefault();
    const onDrop = (e: DragEvent) => {
      if (e.defaultPrevented) return; // sudah ditangani dropzone sendiri
      e.preventDefault();
      const files = e.dataTransfer?.files;
      if (files && files.length > 0 && !busy) pickRef.current(files);
    };
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", onDrop);
    };
  }, [busy]);

  // Hasil muncul di bawah; di HP bisa kegeletar di bawah layar — auto-gulir ke
  // terlihat. scrollIntoView polos nggak tau ada header sticky, jadi panel hasil
  // nyangkut di bawah header (kepotong). Offset dihitung manual dari tinggi header.
  useEffect(() => {
    if (results.length === 0) return;
    const el = resultRef.current;
    if (!el) return;
    const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 12;
    // Selalu ratakan panel hasil tepat di bawah header sticky, bukan cuma waktu
    // dia di atas: di HP panel ini nongol di tepi bawah layar = kelihatan kepotong.
    if (Math.abs(top - window.scrollY) > 4) {
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }, [results]);

  function clearResults() {
    for (const r of results) URL.revokeObjectURL(r.url);
    setResults([]);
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
    clearResults();
    setFiles(arr);
    // Langsung jalan begitu file masuk — tombol download muncul tanpa perlu
    // klik Start dulu. Tombol Start tetap ada buat re-run / ganti format.
    void convert(arr);
  }

  /** Tombol start: kalau belum ada file, buka dialog; kalau ada, proses. */
  function start() {
    if (busy) return;
    if (quotaBlocked) {
      setErr(t("hero.errQuota"));
      return;
    }
    if (files.length === 0) {
      inputRef.current?.click();
      return;
    }
    void convert();
  }

  async function convert(list: File[] = files) {
    if (!consumeQuota()) {
      setErr(t("hero.errQuota"));
      return;
    }
    setErr(null);
    clearResults();
    setBusy(true);
    setProg({ done: 0, total: list.length });
    try {
      if (target === "pdf") {
        const { imagesToPdfEx } = await import("@/lib/convert");
        const outName =
          list.length === 1
            ? `${list[0]!.name.replace(/\.[^.]+$/, "")}.pdf`
            : "photos-ilikepdf.pdf";
        const out = await imagesToPdfEx(
          list,
          { pageSize: "original", margin: 0, quality: 92 },
          outName,
          (done, total) => setProg({ done, total })
        );
        setResults([{ url: URL.createObjectURL(out.blob), name: out.name, blob: out.blob }]);
        recordFiles(list.length);
        void reportConversion(list.length);
      } else {
        const { imagesToRaster } = await import("@/lib/image");
        const outs = await imagesToRaster(list, { format: target }, (done, total) =>
          setProg({ done, total })
        );
        setResults(
          outs.map((out) => ({ url: URL.createObjectURL(out.blob), name: out.name, blob: out.blob }))
        );
        recordFiles(outs.length);
        void reportConversion(outs.length);
      }
    } catch (e) {
      const raw = e instanceof Error && e.message ? e.message : t("hero.errFail");
      setErr(translateError(raw));
    } finally {
      setBusy(false);
      setProg(null);
    }
  }

  /** Bungkus semua hasil jadi satu ZIP (fflate sudah dependensi proyek). */
  async function downloadZip() {
    if (results.length === 0) return;
    try {
      const { zipSync } = await import("fflate");
      const entries: Record<string, Uint8Array> = {};
      for (const r of results) {
        const bytes = new Uint8Array(await r.blob.arrayBuffer());
        let key = r.name;
        let count = 2;
        while (entries[key]) {
          const dot = r.name.lastIndexOf(".");
          key = dot > 0 ? `${r.name.slice(0, dot)} (${count})${r.name.slice(dot)}` : `${r.name} (${count})`;
          count += 1;
        }
        entries[key] = bytes;
      }
      const zipped = zipSync(entries);
      const url = URL.createObjectURL(
        new Blob([zipped as unknown as BlobPart], { type: "application/zip" })
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `ilikepdf-${target}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      setErr(t("ws.errZip"));
    }
  }

  function resetAll() {
    clearResults();
    setFiles([]);
    setErr(null);
  }

  /** Kuota hari ini habis: tombol Start mati dan jujur bilang kenapa. */
  const quotaBlocked =
    quotaLeft !== null && quotaLeft !== Number.POSITIVE_INFINITY && quotaLeft <= 0;

  return (
    <div className="min-w-0">
      {/* input file jangan `hidden`/display:none: Safari iOS & Samsung Internet
          sering nolak buka picker dari input yang nggak di-render. 1px +
          opacity 0 + pointer-events-none = tetap ke-render, layout aman. */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(",")}
        multiple
        tabIndex={-1}
        className="pointer-events-none absolute h-px w-px opacity-0"
        onChange={(e) => {
          if (e.target.files) pick(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Pemilih format tujuan: mau dikonversi jadi apa */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-black uppercase tracking-wider text-muted">
          {t("hero.toLabel")}
        </span>
        <div
          role="group"
          aria-label={t("hero.formatLabel")}
          className="flex shrink-0 items-center gap-0.5 rounded-lg border-2 border-line bg-base-deep p-0.5"
        >
          {TARGETS.map((opt) => {
            const active = target === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTarget(opt.id)}
                disabled={busy}
                aria-pressed={active}
                aria-label={`${t("hero.toLabel")} ${opt.label}`}
                className={`rounded-md px-2.5 py-1 text-[0.7rem] font-black uppercase tracking-wider transition-colors disabled:cursor-not-allowed ${
                  active ? "bg-brand text-ink" : "text-muted hover:text-text"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tombol utama: Start converting */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={start}
          disabled={busy || quotaBlocked}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-6 py-3.5 text-base font-black transition-all sm:w-auto ${
            quotaBlocked
              ? "border-line bg-surface text-muted"
              : "border-ink bg-brand text-ink shadow-[0_4px_0_0_var(--color-line)] hover:-translate-y-1 active:translate-y-0 active:shadow-none"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {busy ? (
            <Loader2 size={18} aria-hidden className="animate-spin" />
          ) : (
            <Camera size={18} aria-hidden />
          )}
          {quotaBlocked ? t("hero.quotaBtn") : busy ? t("hero.busy") : t("hero.start")}
          {!busy && !quotaBlocked && <ArrowRight size={18} aria-hidden />}
        </button>
        {files.length > 0 && !busy && (
          <button
            type="button"
            onClick={() => {
              resetAll();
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
        className={`mt-3 flex min-h-[112px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-dashed px-5 py-6 text-center transition-all sm:min-h-0 sm:py-5 ${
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
      {results.length > 0 && !busy && (
        <div ref={resultRef} className="mt-4 min-w-0 rounded-2xl border-2 border-ink bg-surface-hi px-4 py-3">
          {results.length === 1 ? (
            <p className="text-sm font-bold text-text">
              {target === "pdf"
                ? t("hero.pdfReady", { name: results[0]!.name })
                : t("hero.filesReady", { n: 1 })}
            </p>
          ) : (
            <p className="text-sm font-bold text-text">
              {t("hero.filesReady", { n: n(results.length) })}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {results.length > 1 && (
              <button
                type="button"
                onClick={downloadZip}
                className="flex items-center gap-1.5 rounded-2xl border-2 border-ink bg-brand px-5 py-2.5 text-sm font-black text-ink transition-all hover:-translate-y-0.5"
              >
                <Package size={14} aria-hidden />
                {t("hero.zip")}
              </button>
            )}
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-sm font-bold text-text transition-all hover:-translate-y-0.5"
            >
              <X size={14} aria-hidden />
              {t("ws.reset")}
            </button>
          </div>
          {/* Tiap hasil punya tombol Download sendiri — no more "cuma nama file
              sebagai link kecil", dan file ke-6+ tetap bisa diunduh satu-satu. */}
          <ul className="mt-2 grid min-w-0 max-h-56 gap-1.5 overflow-y-auto pr-1">
            {results.map((r, i) => (
              <li
                key={`${r.name}:${i}`}
                className="flex min-w-0 items-center gap-2 rounded-xl border-2 border-line bg-base px-2.5 py-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-text">{r.name}</span>
                  <span className="block text-[0.7rem] font-semibold text-muted">
                    {r.blob.size >= 1024 * 1024
                      ? `${(r.blob.size / (1024 * 1024)).toFixed(1)} MB`
                      : `${Math.max(1, Math.round(r.blob.size / 1024))} KB`}
                  </span>
                </span>
                <a
                  href={r.url}
                  download={r.name}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-ink bg-brand px-3 py-1.5 text-xs font-black text-ink transition-all hover:-translate-y-0.5"
                >
                  <Download size={13} aria-hidden />
                  {t("ws.download")}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {err && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-2xl border-2 border-danger bg-danger/10 px-4 py-3"
        >
          <TriangleAlert size={18} aria-hidden className="mt-0.5 shrink-0 text-danger" />
          <p className="text-sm font-bold leading-relaxed text-text">{err}</p>
        </div>
      )}
    </div>
  );
}
