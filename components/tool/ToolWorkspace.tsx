// language: TSX, file: components/tool/ToolWorkspace.tsx, runtime: client.
// Mesin UI tiap halaman tool: dropzone (atau textarea buat mode teks), validasi
// ekstensi + ukuran + jumlah + magic bytes (buat tool gambar), opsi, progress,
// cancel beneran (AbortSignal), daftar hasil + unduh per file / ZIP semua,
// anti double-run, revoke object URL, confetti kecil pas kelar.
// Semua teks UI ikut bahasa aktif (EN default, ID kalau setelan browser Indonesia).

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FolderOpen, Package, X, Camera } from "lucide-react";
import type { OutFile } from "@/lib/convert";
import type { ToolProps } from "@/lib/registry";
import type { OptField } from "@/lib/registry/types";
import { catOf } from "@/lib/registry/cats";
import { runTool } from "@/lib/registry/run";
import { takePending } from "@/lib/pending";
import { getQuota, consumeQuota, recordFiles, isPremium, QUOTA_PER_DAY } from "@/lib/quota";
import { QuotaChip } from "@/components/site/QuotaChip";
import { useI18n } from "@/lib/i18n";
import { toolCopyEn, toolCtaEn } from "@/lib/i18n-tools";
import { fileLabelEn, optDefaultEn, optHintEn, optLabelEn, optOptionEn, textHintEn } from "@/lib/i18n-ui";
import { reportConversion } from "@/lib/stats";

const DEFAULT_MAX_FILES = 60;
const DEFAULT_MAX_MB = 150;

/** Izin magic bytes per tool gambar: kind yang isinya boleh (lihat lib/image). */
const MAGIC_OK: Record<string, string[]> = {
  "heic-ke-jpg": ["heic"],
  "gambar-lain-ke-jpg": ["avif", "webp", "bmp", "gif", "tiff", "ico"],
  "jpg-png-ke-webp": ["jpg", "png"],
  "jpg-png-ke-avif": ["jpg", "png"],
  "ico-ke-png": ["ico"],
  "png-ke-ico": ["png"],
  "gambar-ke-base64": ["jpg", "png", "webp", "avif", "bmp", "gif", "tiff", "ico", "heic"],
  "hapus-exif": ["jpg", "png", "webp"],
  "ocr-gambar": ["jpg", "png", "webp", "bmp", "gif", "tiff"],
  "avif-ke-jpg": ["avif"],
  "avif-ke-png": ["avif"],
  "heic-ke-pdf": ["heic"],
  "scan-dokumen": ["jpg", "png", "webp", "heic"],
};

const fmtSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

type Status = "idle" | "running" | "done" | "error";

export function ToolWorkspace({ tool, h1En }: { tool: ToolProps; h1En?: string }) {
  const { t, lang, n } = useI18n();
  const cat = catOf(tool.cat);
  // Versi Inggris dari katalog: nama + deskripsi + H1 + CTA ikut bahasa aktif.
  const en = toolCopyEn(tool.id);
  const english = lang === "en";
  const toolName = english && en ? en.name : tool.name;
  const toolDesc = english && en ? en.desc : tool.desc;
  const h1 = english ? h1En || en?.name || tool.name : tool.h1 || tool.name;
  const catLabel = english ? cat.labelEn : cat.label;
  const ctaLabel = english ? en?.cta ?? toolCtaEn(tool.id) ?? t("ws.run") : tool.cta;
  const fileLabel = english ? fileLabelEn(tool.fileLabel) : tool.fileLabel;
  const textMode = tool.inputMode === "text";
  const maxFiles = tool.maxFiles ?? DEFAULT_MAX_FILES;
  const maxMb = tool.maxSizeMB ?? DEFAULT_MAX_MB;

  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  // Cuma nyimpen nilai yang diubah operator; default selalu dihitung dari bahasa
  // aktif, jadi ganti bahasa nggak ninggalin nilai default versi lama.
  const [opts, setOpts] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [results, setResults] = useState<OutFile[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [smoothPct, setSmoothPct] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const urlsRef = useRef<string[]>([]);
  const previewUrlsRef = useRef<string[]>([]);

  const revokeAll = useCallback(() => {
    for (const u of urlsRef.current) URL.revokeObjectURL(u);
    for (const u of previewUrlsRef.current) URL.revokeObjectURL(u);
    urlsRef.current = [];
    previewUrlsRef.current = [];
  }, []);

  useEffect(() => () => revokeAll(), [revokeAll]);

  // Angka scanning 1..100 naik halus selama proses (ala CamScanner). Untuk satu
  // file, progress asli cuma 0 lalu 100, jadi angka visual ini yang bikin hidup.
  useEffect(() => {
    if (status !== "running") {
      setSmoothPct(0);
      return;
    }
    setSmoothPct(1);
    const id = window.setInterval(() => {
      setSmoothPct((v) => (v >= 95 ? 95 : v + (v < 70 ? 2 : 1)));
    }, 80);
    return () => window.clearInterval(id);
  }, [status]);

  // Preview foto input selama scanning (scan line jalan di atas fotonya).
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (status !== "running" || textMode || files.length === 0) {
      setScanPreviewUrl(null);
      return;
    }
    const f = files[0]!;
    const isImage =
      /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|bmp|gif|avif|tiff?)$/i.test(f.name);
    if (!isImage) {
      setScanPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(f);
    setScanPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [status, textMode, files]);

  // Handoff dari homepage (foto -> PDF): file langsung nempel di dropzone.
  useEffect(() => {
    const pending = takePending(tool.id);
    if (pending && pending.length) setFiles((prev) => dedupe([...prev, ...pending]));
  }, [tool.id]);

  // HP: hasil (dan animasi scanning) ada di kolom kanan yang di layout mobile
  // jatuh di BAWAH dropzone — sering kepotong di tepi bawah layar / ketutup
  // header sticky. Gulir sendiri dengan offset tinggi header yang sebenarnya.
  useEffect(() => {
    if (status !== "running" && status !== "done") return;
    const el = resultRef.current;
    if (!el) return;
    const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 12;
    if (top > window.scrollY) {
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, [status, results.length]);

function dedupe(list: File[]): File[] {
    const seen = new Set<string>();
    return list.filter((f) => {
      const k = `${f.name}:${f.size}:${f.lastModified}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function swap(list: File[], a: number, b: number): File[] {
    if (b < 0 || b >= list.length) return list;
    const out = [...list];
    [out[a], out[b]] = [out[b], out[a]];
    return out;
  }

  // Nilai efektif tiap opsi: default ikut bahasa aktif, ditimpa input operator.
  const optValues = useMemo(() => {
    const values: Record<string, string> = {};
    for (const o of tool.opts ?? []) {
      values[o.key] = opts[o.key] ?? (english ? optDefaultEn(o.def) : o.def);
    }
    return values;
  }, [tool.opts, opts, english]);

  async function addFiles(list: FileList | File[]) {
    const arr = Array.from(list);
    if (arr.length === 0) return;
    const known = (tool.exts ?? []).map((e) => e.toLowerCase());
    // Kalau hasil konversi lama masih ada, file baru dianggap batch baru:
    // daftar lama dibuang, hasil baru berdiri sendiri (nggak nyatu ke hasil
    // sebelumnya, misalnya scan dokumen yang ketumpuk jadi satu PDF).
    const freshBatch = status === "done" && results.length > 0;
    const pool = tool.multiple
      ? dedupe([...(freshBatch ? [] : files), ...arr]).slice(0, maxFiles)
      : arr.slice(0, 1);

    for (const f of arr) {
      const ext = (f.name.toLowerCase().split(".").pop() ?? "");
      if (known.length && !known.includes(ext)) {
        setError(t("ws.errExt", { name: f.name, label: fileLabel }));
        return;
      }
      if (f.size === 0) {
        setError(t("ws.errEmpty", { name: f.name }));
        return;
      }
      if (f.size > maxMb * 1024 * 1024) {
        setError(t("ws.errBig", { name: f.name, size: fmtSize(f.size), mb: maxMb }));
        return;
      }
    }

    // Magic bytes: buat tool gambar, isi file harus beneran gambar yang diklaim.
    const allowed = MAGIC_OK[tool.id];
    if (allowed && !textMode) {
      try {
        const { detectImageKind } = await import("@/lib/image");
        for (const f of pool) {
          const head = new Uint8Array(await f.slice(0, 64).arrayBuffer());
          const kind = detectImageKind(head);
          if (!kind || kind === "unknown" || !allowed.includes(kind)) {
            setError(
              t("ws.errMagic", {
                name: f.name,
                label: fileLabel,
                kind: kind && kind !== "unknown" ? kind : t("ws.errNotImage"),
              })
            );
            return;
          }
        }
      } catch {
        // Deteksi gagal bukan alasan nolak: lanjut, converter tetap validasi sendiri.
      }
    }

    if (freshBatch) reset();
    setError(null);
    setFiles(pool);

    // AUTO-RUN: file valid masuk -> konversi langsung jalan, tombol CTA tinggal
    // buat ulang/ganti opsi. Dilewati kalau tool butuh isian wajib (password)
    // atau butuh lebih banyak file dari yang sudah ada.
    const needsInput = (tool.opts ?? []).some(
      (o) => o.type === "password" && (optValues[o.key] ?? "") === ""
    );
    if (!textMode && !needsInput && pool.length >= (tool.min ?? 1)) {
      void convert(pool);
    }
  }

  async function convert(input: File[] = files) {
    if (status === "running") return; // anti double-run
    if (textMode) {
      if (!text.trim()) {
        setError(t("ws.errText"));
        return;
      }
    } else {
      const min = tool.min ?? 1;
      if (input.length < min) {
        setError(input.length === 0 ? t("ws.errNoFiles") : t("ws.errMin", { n: min }));
        return;
      }
    }

    // Kuota harian: 15 konversi per hari, reset tiap tanggal ganti.
    if (!isPremium() && getQuota().left <= 0) {
      setError(t("ws.errQuota", { n: QUOTA_PER_DAY }));
      return;
    }

    setStatus("running");
    setError(null);
    setProgress(null);
    setResults([]);
    revokeAll();
    const startedAt = Date.now();

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const inputFiles = textMode
        ? [new File([text.trim()], "tempelan-base64.txt", { type: "text/plain" })]
        : input;
      const out = await runTool(
        tool.id,
        inputFiles,
        optValues,
        (done, total) => setProgress({ done, total }),
        controller.signal
      );
      const list = Array.isArray(out) ? out : [out];
      // Scan dokumen: kasih waktu minimal ~0.9s biar animasi scanning 1-100%
      // sempat kelihatan (proses aslinya sering kelar < 0.3s).
      if (tool.id === "scan-dokumen") {
        const wait = 900 - (Date.now() - startedAt);
        if (wait > 0) await new Promise((r) => window.setTimeout(r, wait));
      }
      if (list.length === 0) throw new Error(t("ws.errNone"));
      setResults(list);
      urlsRef.current = list.map((f) => URL.createObjectURL(f.blob));
      previewUrlsRef.current = list.flatMap((f) =>
        (f.previews ?? []).map((b) => URL.createObjectURL(b))
      );
      setPreviewUrls(previewUrlsRef.current);
      setStatus("done");
      setProgress({ done: list.length, total: list.length });
      if (!isPremium()) consumeQuota(1);
      recordFiles(list.length);
      // Penghitung global (anonim): ID perangkat + jumlah file yang kelar.
      void reportConversion(list.length);
      window.dispatchEvent(new CustomEvent("conver:quota"));
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setBurst((b) => b + 1);
        window.setTimeout(() => setBurst(0), 1500);
      }
    } catch (e) {
      if (controller.signal.aborted) {
        setStatus("idle");
        setProgress(null);
        return;
      }
      const msg = e instanceof Error && e.message ? e.message : t("ws.failGeneric");
      setError(t("ws.errFailed", { msg }));
      setStatus("error");
    } finally {
      abortRef.current = null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
    setStatus("idle");
    setProgress(null);
    setError(null);
  }

  function reset() {
    revokeAll();
    setResults([]);
    setPreviewUrls([]);
    setStatus("idle");
    setProgress(null);
    setError(null);
  }

  async function downloadAll() {
    if (results.length === 0) return;
    try {
      const { zipSync } = await import("fflate");
      const entries: Record<string, Uint8Array> = {};
      for (const f of results) {
        const bytes = new Uint8Array(await f.blob.arrayBuffer());
        let key = f.name;
        let count = 2;
        while (entries[key]) {
          const dot = f.name.lastIndexOf(".");
          key = dot > 0 ? `${f.name.slice(0, dot)} (${count})${f.name.slice(dot)}` : `${f.name} (${count})`;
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
      a.download = `${tool.id}-hasil.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch {
      setError(t("ws.errZip"));
    }
  }

  const pct = progress && progress.total > 0
    ? Math.min(100, Math.round((progress.done / progress.total) * 100))
    : null;

  const primaryStyle = useMemo(
    () => ({ background: `var(${cat.gradVar})`, color: "var(--color-ink)" }),
    [cat.gradVar]
  );

  return (
    <section className="grid min-w-0 gap-6 lg:grid-cols-[1.4fr_1fr]">
      {/* Kolom kiri: input */}
      <div className="min-w-0 rounded-3xl border-2 border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-xl border-2 text-lg"
            style={{ borderColor: cat.accent, background: "var(--color-base-deep)" }}
          >
            <cat.icon size={18} color={cat.accent} aria-hidden />
          </span>
          <span
            className="rounded-full border-2 px-3 py-1 text-xs font-black uppercase tracking-wider"
            style={{ borderColor: cat.accent, color: cat.accent }}
          >
            {catLabel}
          </span>
          <span className="ml-auto">
            <QuotaChip />
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold leading-tight text-text sm:text-3xl">{h1}</h1>
        <p className="mt-1 text-sm font-semibold text-muted">{toolDesc}</p>

        {textMode ? (
          <div className="mt-5">
            <label htmlFor="teks" className="mb-2 block text-sm font-bold text-text">
              {t("ws.textLabel")}
            </label>
            <textarea
              id="teks"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              spellCheck={false}
              placeholder={english ? textHintEn(tool.textHint) : tool.textHint}
              className="w-full resize-y rounded-2xl border-2 border-line bg-base-deep p-4 font-mono text-sm text-text placeholder:text-muted/60 focus:border-brand focus:outline-none"
            />
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            aria-label={t("ws.pickFile", { label: fileLabel })}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              void addFiles(e.dataTransfer.files);
            }}
            className="group mt-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-dashed border-line bg-base-deep/60 px-5 py-7 text-center transition-all hover:-translate-y-1 hover:border-brand"
          >
            <span
              aria-hidden
              className="grid h-12 w-12 place-items-center rounded-2xl border-2 text-xl transition-transform group-hover:rotate-12 group-hover:scale-110"
              style={{ borderColor: cat.accent, background: `var(${cat.gradVar})` }}
            >
              <FolderOpen size={22} color="var(--color-ink)" aria-hidden />
            </span>
            <p className="font-extrabold text-text">{t("ws.dropTitle")}</p>
            <p className="text-xs font-semibold text-muted">
              {t("ws.dropHint", { mb: maxMb })}
              {tool.multiple ? t("ws.dropHintMany", { n: maxFiles }) : ""}
            </p>
            <input
              ref={inputRef}
              type="file"
              accept={tool.accept}
              multiple={tool.multiple}
              tabIndex={-1}
              className="pointer-events-none absolute h-px w-px opacity-0"
              onChange={(e) => {
                if (e.target.files) void addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {/* Tombol kamera (tool bergaya scanner) */}
        {!textMode && tool.camera && (
          <>
            <button
              type="button"
              onClick={() => camRef.current?.click()}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-base-deep px-4 py-3 text-sm font-black text-text shadow-[0_4px_0_0_var(--color-line)] transition-all hover:-translate-y-1 active:translate-y-0 active:shadow-none"
            >
              <Camera size={16} aria-hidden />
              {t("ws.camera")}
            </button>
            <input
              ref={camRef}
              type="file"
              accept={tool.accept}
              capture="environment"
              multiple={tool.multiple}
              tabIndex={-1}
              className="pointer-events-none absolute h-px w-px opacity-0"
              onChange={(e) => {
                if (e.target.files) void addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </>
        )}

        {/* Daftar file */}
        {!textMode && files.length > 0 && (
          <ul className="mt-4 space-y-2">
            {files.map((f, i) => (
              <li
                key={`${f.name}:${f.size}:${i}`}
                className="flex items-center gap-3 rounded-xl border-2 border-line bg-surface-hi px-3 py-2"
              >
                <cat.icon size={14} color={cat.accent} aria-hidden className="shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-text">{f.name}</span>
                  <span className="block text-xs text-muted">{fmtSize(f.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => swap(prev, i, i - 1))}
                  disabled={i === 0}
                  className="grid h-7 w-7 place-items-center rounded-full border-2 border-line text-xs font-black text-muted transition-colors hover:border-brand hover:text-text disabled:opacity-30"
                  aria-label={t("ws.moveUp", { name: f.name })}
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => swap(prev, i, i + 1))}
                  disabled={i === files.length - 1}
                  className="grid h-7 w-7 place-items-center rounded-full border-2 border-line text-xs font-black text-muted transition-colors hover:border-brand hover:text-text disabled:opacity-30"
                  aria-label={t("ws.moveDown", { name: f.name })}
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                  className="grid h-7 w-7 place-items-center rounded-full border-2 border-line text-xs font-black text-muted transition-colors hover:border-danger hover:text-danger"
                  aria-label={t("ws.remove", { name: f.name })}
                >
                  <X size={13} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Opsi */}
        {(tool.opts?.length ?? 0) > 0 && (
          <div className="mt-5 grid gap-4 rounded-2xl border-2 border-line bg-surface-hi p-4 sm:grid-cols-2">
            {(tool.opts ?? []).map((o) => (
              <OptControl
                key={o.key}
                field={o}
                value={optValues[o.key] ?? o.def}
                english={english}
                onChange={(v) => setOpts((prev) => ({ ...prev, [o.key]: v }))}
              />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border-2 border-danger bg-danger/15 px-4 py-3 text-sm font-bold text-text"
          >
            {error}
          </div>
        )}

        {/* Aksi */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void convert()}
            disabled={status === "running"}
            className="rounded-2xl border-2 border-ink px-6 py-3 text-base font-black shadow-[0_4px_0_0_var(--color-line)] transition-all hover:-translate-y-1 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            style={primaryStyle}
          >
            {status === "running" ? t("ws.processing") : ctaLabel}
          </button>

          {status === "running" && tool.cancellable && (
            <button
              type="button"
              onClick={cancel}
              className="rounded-2xl border-2 border-danger bg-danger/15 px-4 py-3 text-sm font-black text-danger transition-all hover:-translate-y-0.5"
            >
              {t("ws.cancel")}
            </button>
          )}

          {status === "done" && (
            <button
              type="button"
              onClick={reset}
              className="rounded-2xl border-2 border-line bg-surface-hi px-4 py-3 text-sm font-black text-text transition-all hover:-translate-y-0.5"
            >
              {t("ws.again")}
            </button>
          )}

          <span className="text-xs font-semibold text-muted">{t("ws.privateNote")}</span>
        </div>

        {/* Progress */}
        {status === "running" && (
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs font-bold text-muted">
              <span>{pct === null ? t("ws.indeterminate") : t("ws.progress", { pct })}</span>
              {progress && (
                <span>{t("ws.fileCount", { done: n(progress.done), total: n(progress.total) })}</span>
              )}
            </div>
            <div className="h-3 overflow-hidden rounded-full border-2 border-line bg-base-deep">
              <div
                className={`relative h-full rounded-full ${pct === null ? "bar-indeterminate" : "transition-all"}`}
                style={{
                  width: pct === null ? "100%" : `${pct}%`,
                  background: `var(${cat.gradVar})`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Kolom kanan: hasil */}
      <div ref={resultRef} className="relative min-w-0 scroll-mt-40 rounded-3xl border-2 border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-text">{t("ws.result")}</h2>

        {/* Animasi scanning ala CamScanner: foto input + garis scan turun, angka 1-100. */}
        {status === "running" && (
          <div className="scan-frame relative mt-4 overflow-hidden rounded-2xl border-2 border-line bg-base-deep">
            {scanPreviewUrl ? (
              <img
                src={scanPreviewUrl}
                alt=""
                className="block max-h-[46vh] w-full object-contain opacity-95"
              />
            ) : (
              <div className="h-56 w-full" />
            )}
            <span className="scan-sweep is-live" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-ink/75 px-3 py-2 text-xs font-black text-text">
              <span>{t("ws.scanning")}</span>
              <span className="font-mono text-brand">{Math.max(smoothPct, pct ?? 0)}%</span>
            </div>
          </div>
        )}

        {burst > 0 && (
          <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 16 }).map((_, i) => {
              const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.6;
              const dist = 90 + Math.random() * 130;
              const style = {
                background: cat.accent,
                left: `${45 + Math.random() * 10}%`,
                top: `${20 + Math.random() * 25}%`,
                "--cx": `${Math.cos(angle) * dist}px`,
                "--cy": `${Math.sin(angle) * dist + 60}px`,
                "--cr": `${Math.random() * 720 - 360}deg`,
              } as React.CSSProperties;
              return <span key={`${burst}-${i}`} className="confetti-bit" style={style} />;
            })}
          </span>
        )}

        {status === "idle" && results.length === 0 && (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-line bg-base-deep/50 px-4 py-8 text-center">
            <span aria-hidden className="grid place-items-center">
              <cat.icon size={34} color={cat.accent} aria-hidden />
            </span>
            <p className="mt-2 text-sm font-bold text-muted">{t("ws.empty")}</p>
          </div>
        )}

        {status === "error" && results.length === 0 && (
          <p className="mt-4 text-sm font-bold text-muted">{t("ws.errorHint")}</p>
        )}

        {results.length > 0 && (
          <div className="mt-4">
            <p
              className="inline-block rounded-full border-2 px-3 py-1 text-xs font-black"
              style={{ borderColor: cat.accent, color: cat.accent }}
            >
              {t("ws.ready", { n: n(results.length) })}
            </p>

            {/* Preview sebelum download (ala CamScanner): hasil scan tampil dulu,
                dengan efek garis scan turun dari atas ke bawah. */}
            {previewUrls.length > 0 && (
              <div className={`mt-3 grid gap-2 ${previewUrls.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {previewUrls.map((u, i) => (
                  <div
                    key={`${u}:${i}`}
                    className="scan-frame relative overflow-hidden rounded-2xl border-2 border-line bg-white"
                  >
                    <img
                      src={u}
                      alt={t("ws.previewAlt")}
                      className="block max-h-[62vh] w-full object-contain"
                    />
                    <span className="scan-sweep" aria-hidden />
                    {previewUrls.length > 1 && (
                      <span className="absolute left-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 text-[0.65rem] font-black text-text">
                        {t("ws.page", { n: i + 1 })}
                      </span>
                    )}
                  </div>
                ))}
                <p className="text-xs font-bold text-muted">{t("ws.preview")}</p>
              </div>
            )}

            <ul className="mt-3 space-y-2">
              {results.map((r, i) => (
                <li
                  key={`${r.name}:${i}`}
                  className="flex min-w-0 items-center gap-3 rounded-xl border-2 border-line bg-surface-hi px-3 py-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-text">{r.name}</span>
                    <span className="block text-xs text-muted">{fmtSize(r.blob.size)}</span>
                  </span>
                  <a
                    href={urlsRef.current[i]}
                    download={r.name}
                    className="shrink-0 rounded-xl border-2 border-ink px-3 py-1.5 text-xs font-black transition-all hover:-translate-y-0.5"
                    style={primaryStyle}
                  >
                    {t("ws.download")}
                  </a>
                </li>
              ))}
            </ul>
            {results.length > 1 && (
              <button
                type="button"
                onClick={() => void downloadAll()}
                className="mt-3 w-full rounded-2xl border-2 border-line bg-base-deep px-4 py-3 text-sm font-black text-text transition-all hover:-translate-y-0.5 hover:border-brand"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  <Package size={15} aria-hidden />
                  {t("ws.zip")}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function OptControl({
  field,
  value,
  english,
  onChange,
}: {
  field: OptField;
  value: string;
  english: boolean;
  onChange: (v: string) => void;
}) {
  const label = english ? optLabelEn(field.label) : field.label;
  const hint = field.hint ? (english ? optHintEn(field.hint) : field.hint) : undefined;

  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-text">{label}</span>
      {field.type === "select" ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border-2 border-line bg-base-deep px-3 py-2 text-sm font-semibold text-text focus:border-brand focus:outline-none"
        >
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {english ? optOptionEn(o.label) : o.label}
            </option>
          ))}
        </select>
      ) : field.type === "range" ? (
        <span className="block">
          <input
            type="range"
            min={field.min ?? 1}
            max={field.max ?? 100}
            step={field.step ?? 1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full accent-brand"
          />
          <span className="text-xs font-bold text-muted">{value}</span>
        </span>
      ) : (
        <input
          type={field.type === "number" ? "number" : field.type === "password" ? "password" : "text"}
          min={field.min}
          max={field.max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={hint}
          className="w-full rounded-xl border-2 border-line bg-base-deep px-3 py-2 text-sm font-semibold text-text focus:border-brand focus:outline-none"
        />
      )}
      {hint && field.type !== "text" && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
