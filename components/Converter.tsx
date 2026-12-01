"use client";
// language: TypeScript (React 19), file: components/Converter.tsx, runtime: browser ("use client")
// Layout ngikutin pola iLovePDF: header putih sticky -> home ber-section per kategori dengan
// grid kartu alat -> footer berkolom link per kategori. Halaman alat: back link + judul + dropzone
// + opsi + CTA warna kategori + progress + hasil unduh.
// Aksen warna per kategori diambil dari lib/tools.tsx (CATS[].accent), lewat CSS var --accent.
// Semua kontrol klik minimal tinggi 44px (aturan project).

import { useRef, useState, type CSSProperties, type DragEvent } from "react";
import {
  ArrowLeft, Upload, X, Download, LoaderCircle, CircleCheck, Info,
  FileText, Images, Image as ImageIcon,
} from "lucide-react";
import { CATS, catOf, defaultOpts, toolOf, toolsByCat } from "@/lib/tools";
import type { Tool } from "@/lib/tools";
import { validateExt } from "@/lib/convert";
import type { OutFile } from "@/lib/convert";

type Status = "idle" | "running" | "done" | "error";
interface Progress { done: number; total: number }

const fmtSize = (b: number): string =>
  b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`;

const accentStyle = (accent: string): CSSProperties => ({ "--accent": accent } as CSSProperties);

const rowIcon = (name: string) =>
  /\.(png|jpe?g|webp|svg)$/i.test(name) ? ImageIcon : FileText;

export default function Converter() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [opts, setOpts] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [results, setResults] = useState<OutFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const HERO_EXTS = ["jpg", "jpeg", "png", "webp"];

  /** Drop/pilih foto langsung dari hero -> masuk ke alat Gabung gambar ke PDF. */
  const heroPick = (incoming: FileList | File[]) => {
    const list = Array.from(incoming);
    const bad: string[] = [];
    const ok: File[] = [];
    for (const f of list) {
      const err = validateExt(f, HERO_EXTS, "gambar JPG/PNG/WebP");
      if (err) bad.push(err);
      else ok.push(f);
    }
    openTool("gambar-ke-pdf", ok, bad[0]);
  };

  const tool = activeId ? toolOf(activeId) : null;
  const accent = tool ? catOf(tool.cat).accent : "#111827";

  const reset = () => {
    setFiles([]);
    setOpts({});
    setStatus("idle");
    setError(null);
    setProgress(null);
    setResults([]);
    setDragOver(false);
  };

  const openTool = (id: string, initial?: File[], initialError?: string) => {
    reset();
    const t = toolOf(id);
    setOpts(defaultOpts(t));
    if (initial && initial.length) setFiles(initial);
    if (initialError) { setError(initialError); setStatus("error"); }
    setActiveId(id);
    window.scrollTo(0, 0);
  };

  const goHome = () => {
    reset();
    setActiveId(null);
    window.scrollTo(0, 0);
  };

  const pick = (incoming: FileList | File[]) => {
    if (!tool) return;
    const list = Array.from(incoming);
    const bad: string[] = [];
    const ok: File[] = [];
    for (const f of list) {
      const err = validateExt(f, tool.exts, tool.fileLabel);
      if (err) bad.push(err);
      else ok.push(f);
    }
    if (bad.length) { setError(bad[0]); setStatus("error"); return; }
    if (!ok.length) return;
    setError(null);
    setStatus("idle");
    setResults([]);
    setProgress(null);
    setFiles((prev) => (tool.multiple ? [...prev, ...ok] : ok.slice(0, 1)));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) pick(e.dataTransfer.files);
  };

  const run = async () => {
    if (!tool) return;
    if (tool.min && files.length < tool.min) {
      setError(`Alat ini butuh minimal ${tool.min} file dulu.`);
      return;
    }
    setStatus("running");
    setError(null);
    setProgress(null);
    setResults([]);
    try {
      const raw = await tool.run(files, opts, (done, total) => setProgress({ done, total }));
      const out: OutFile[] = Array.isArray(raw) ? raw : [raw];
      if (out.length === 0) throw new Error("Konversi nggak menghasilkan file.");
      setResults(out);
      setStatus("done");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Konversi gagal. Coba file lain.");
    }
  };

  const dl = (f: OutFile) => {
    const url = URL.createObjectURL(f.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  const dlAll = () => results.forEach((f, i) => window.setTimeout(() => dl(f), i * 250));

  const again = () => {
    setFiles([]);
    setStatus("idle");
    setResults([]);
    setProgress(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  // ─────────────────────────── header / footer ───────────────────────────
  const Header = (
    <header className="sticky top-0 z-40 border-b border-white/25" style={{ background: "linear-gradient(115deg, #9f1239 0%, #be123c 45%, #c2410c 100%)" }}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <button
          onClick={goHome}
          className="flex min-h-[44px] items-center gap-2.5"
          aria-label="Conver, ke halaman awal"
        >
          <span className="flex gap-1" aria-hidden>
            <span className="h-3.5 w-3.5 rounded-[4px] bg-atur" />
            <span className="h-3.5 w-3.5 rounded-[4px] bg-dari" />
            <span className="h-3.5 w-3.5 rounded-[4px] bg-ke" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-white">Conver</span>
        </button>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Kategori alat">
          {CATS.map((c) => (
            <a
              key={c.id}
              href={`#sec-${c.id}`}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-bold text-white/85 transition-colors hover:bg-black/20 hover:text-white"
            >
              {c.label}
            </a>
          ))}
        </nav>
      </div>
      {/* pill kategori buat mobile: scroll horizontal, 44px tinggi */}
      <div className="flex gap-2 overflow-x-auto px-4 pb-2 md:hidden" aria-label="Kategori alat">
        {CATS.map((c) => (
          <a
            key={c.id}
            href={`#sec-${c.id}`}
            className="flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-[13px] font-bold text-white shadow-sm"
            style={{ background: c.accent }}
          >
            {c.label}
          </a>
        ))}
      </div>
    </header>
  );

  const Footer = (
    <footer className="mt-16" style={{ background: "linear-gradient(135deg, #7f1d1d 0%, #9f1239 55%, #831843 100%)" }}>
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:grid-cols-5">
        {CATS.map((c) => (
          <div key={c.id}>
            <h4 className="mb-2 flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wide" style={{ color: "#ffffff" }}>
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: c.accent }} aria-hidden />
              {c.label}
            </h4>
            <ul>
              {toolsByCat(c.id).map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => openTool(t.id)}
                    className="flex min-h-[44px] items-center text-left text-[13px] text-white/75 transition-colors hover:text-white"
                  >
                    {t.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/25">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-[12px] text-white/85 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Semua konversi jalan di browser kamu, file nggak pernah diunggah ke server mana pun.</p>
          <p>© 2026 Conver</p>
        </div>
      </div>
    </footer>
  );

  // ─────────────────────────── home ───────────────────────────
  if (!tool) {
    return (
      <div className="flex min-h-screen flex-col">
        {Header}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-4 pt-6 sm:px-6">
          {/* HERO: Foto ke PDF, fitur utama, gradasi penuh, dropzone langsung jalan */}
          <section
            className="mb-8 overflow-hidden rounded-3xl"
            style={{ background: "linear-gradient(130deg, #881337 0%, #be123c 48%, #9a3412 100%)" }}
            aria-labelledby="hero-h"
          >
            <div className="grid gap-6 p-6 sm:p-9 md:grid-cols-2 md:items-center">
              <div className="text-white">
                <span className="mb-3 inline-flex rounded-full bg-black/25 px-3 py-1 text-[12px] font-bold">
                  Fitur utama
                </span>
                <h1 id="hero-h" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Foto ke PDF
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                  Pilih foto dari HP atau laptop, langsung jadi PDF, bisa langsung digabung
                  banyak foto jadi satu file. Semua diproses di browser, fotonya nggak pernah
                  diunggah ke mana pun.
                </p>
                <ul className="mt-4 flex flex-wrap gap-2 text-[12px]">
                  {["JPG, PNG, WebP", "Urut sesukanya", "Gratis, tanpa akun"].map((x) => (
                    <li key={x} className="rounded-full bg-black/25 px-3 py-1.5 font-semibold">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files?.length) heroPick(e.dataTransfer.files);
                }}
                className="rounded-2xl border-2 border-dashed p-6 text-center transition-colors"
                style={{
                  borderColor: dragOver ? "#ffffff" : "rgba(255,255,255,0.45)",
                  background: dragOver ? "rgba(24,5,15,0.16)" : "rgba(24,5,15,0.32)",
                }}
              >
                <Images size={30} className="mx-auto mb-3 text-white" aria-hidden />
                <button
                  onClick={() => heroInputRef.current?.click()}
                  className="mb-2 inline-flex min-h-[44px] items-center rounded-xl bg-[#16060d] px-6 text-sm font-bold text-white transition hover:bg-[#2b0d1b]"
                >
                  Pilih foto
                </button>
                <p className="text-sm text-white/90">atau tarik &amp; lepas foto ke sini</p>
                <p className="mt-2 text-[12px] text-white/85">JPG, PNG, WebP, boleh lebih dari satu</p>
                <input
                  ref={heroInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  multiple
                  className="sr-only"
                  aria-label="Pilih foto untuk diubah jadi PDF"
                  onChange={(e) => { if (e.target.files) heroPick(e.target.files); e.target.value = ""; }}
                />
              </div>
            </div>
          </section>

          {CATS.map((c) => (
            <section
              key={c.id}
              id={`sec-${c.id}`}
              className="mb-8 scroll-mt-28 rounded-3xl p-4 sm:mb-10 sm:scroll-mt-24 sm:p-6"
              style={{ background: `linear-gradient(145deg, color-mix(in srgb, ${c.accent} 26%, white) 0%, color-mix(in srgb, ${c.accent} 10%, white) 100%)` }}
              aria-labelledby={`h-${c.id}`}
            >
              <h2 id={`h-${c.id}`} className="mb-4 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-ink">
                <span className="h-4 w-4 rounded-[5px]" style={{ background: c.accent }} aria-hidden />
                {c.label}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {toolsByCat(c.id).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => openTool(t.id)}
                      style={accentStyle(c.accent)}
                      className="tool-card tint-card flex min-h-[132px] flex-col items-start rounded-xl border p-4 text-left"
                    >
                      <span
                        className="tool-icon grid h-11 w-11 place-items-center rounded-xl text-white shadow-sm"
                        style={{ background: c.accent }}
                        aria-hidden
                      >
                        <Icon size={21} strokeWidth={2.2} />
                      </span>
                      <span className="mt-3 text-sm font-bold leading-snug text-ink">{t.name}</span>
                      <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted">{t.desc}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </main>
        {Footer}
      </div>
    );
  }

  // ─────────────────────────── halaman alat ───────────────────────────
  const Icon = tool.icon;
  const pct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : null;

  return (
    <div className="flex min-h-screen flex-col">
      {Header}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-6 pt-6 sm:px-6">
        <button
          onClick={goHome}
          className="mb-6 flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} /> Semua alat
        </button>

        <div className="mb-7 text-center">
          <span
            className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-md"
            style={{ background: accent }}
            aria-hidden
          >
            <Icon size={26} strokeWidth={2.2} />
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{tool.name}</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">{tool.desc}</p>
        </div>

        {/* dropzone / daftar file */}
        {files.length === 0 ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className="rounded-2xl border-2 border-dashed p-8 text-center transition-colors sm:p-10"
            style={{
            borderColor: dragOver ? accent : `color-mix(in srgb, ${accent} 45%, transparent)`,
            background: dragOver
              ? `linear-gradient(150deg, color-mix(in srgb, ${accent} 38%, white), color-mix(in srgb, ${accent} 22%, white))`
              : `linear-gradient(150deg, color-mix(in srgb, ${accent} 20%, white), color-mix(in srgb, ${accent} 9%, white))`,
          }}
          >
            <Upload size={30} className="mx-auto mb-3" style={{ color: accent }} aria-hidden />
            <button
              onClick={() => inputRef.current?.click()}
              className="mb-2 inline-flex min-h-[44px] items-center rounded-xl px-6 text-sm font-bold text-white transition hover:brightness-110"
              style={{ background: accent }}
            >
              Pilih file
            </button>
            <p className="text-sm text-muted">atau tarik &amp; lepas ke sini</p>
            <p className="mt-2 text-[12px] text-muted">
              Format: {tool.exts.map((e) => "." + e).join(", ")}
              {tool.multiple ? " (boleh lebih dari satu)" : ""}
            </p>
            <input
              ref={inputRef}
              type="file"
              accept={tool.accept}
              multiple={tool.multiple}
              className="sr-only"
              aria-label={`Pilih file untuk ${tool.name}`}
              onChange={(e) => { if (e.target.files) pick(e.target.files); e.target.value = ""; }}
            />
          </div>
        ) : (
          <div className="tint-card rounded-2xl border p-4" style={accentStyle(accent)}>
            <ul className="mb-3">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}-${f.size}`} className="flex items-center gap-3 border-b border-black/10 py-2 last:border-0">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                    style={{ background: `color-mix(in srgb, ${accent} 34%, white)`, color: accent }}
                    aria-hidden
                  >
                    {rowIcon(f.name) === ImageIcon ? <ImageIcon size={17} /> : <FileText size={17} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{f.name}</span>
                    <span className="block text-[12px] text-muted">{fmtSize(f.size)}</span>
                  </span>
                  <button
                    onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                    className="grid h-11 w-11 place-items-center rounded-lg text-muted transition-colors hover:text-danger"
                    aria-label={`Hapus ${f.name}`}
                  >
                    <X size={17} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => inputRef.current?.click()}
              className="min-h-[44px] rounded-lg border px-4 text-sm font-bold transition"
            style={{ borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`, color: accent }}
            >
              Tambah file lain
            </button>
            <input
              ref={inputRef}
              type="file"
              accept={tool.accept}
              multiple={tool.multiple}
              className="sr-only"
              aria-label={`Pilih file untuk ${tool.name}`}
              onChange={(e) => { if (e.target.files) pick(e.target.files); e.target.value = ""; }}
            />
          </div>
        )}

        {/* opsi */}
        {tool.opts && tool.opts.length > 0 && (
          <div className="tint-card mt-5 rounded-2xl border p-4 sm:p-5" style={accentStyle(accent)}>
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-muted">Pengaturan</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {tool.opts.map((o) => {
                const id = `opt-${o.key}`;
                return (
                  <div key={o.key} className={o.type === "range" ? "sm:col-span-2" : ""}>
                    <label htmlFor={id} className="mb-1.5 block text-[13px] font-bold text-ink">{o.label}</label>
                    {o.type === "select" ? (
                      <select
                        id={id}
                        value={opts[o.key] ?? o.def}
                        onChange={(e) => setOpts((p) => ({ ...p, [o.key]: e.target.value }))}
                        className="tint-input min-h-[44px] w-full rounded-lg border border-black/15 px-3 text-sm text-ink"
                      >
                        {o.options?.map((op) => <option key={op.value} value={op.value}>{op.label}</option>)}
                      </select>
                    ) : o.type === "range" ? (
                      <div className="flex items-center gap-3">
                        <input
                          id={id}
                          type="range"
                          min={o.min} max={o.max} step={o.step ?? 1}
                          value={opts[o.key] ?? o.def}
                          onChange={(e) => setOpts((p) => ({ ...p, [o.key]: e.target.value }))}
                          className="h-11 flex-1 accent-[var(--accent)]"
                          style={accentStyle(accent)}
                        />
                        <span className="w-14 text-right text-sm font-bold text-ink">{opts[o.key] ?? o.def}%</span>
                      </div>
                    ) : (
                      <input
                        id={id}
                        type={o.type}
                        min={o.min} max={o.max}
                        value={opts[o.key] ?? o.def}
                        onChange={(e) => setOpts((p) => ({ ...p, [o.key]: e.target.value }))}
                        className="tint-input min-h-[44px] w-full rounded-lg border border-black/15 px-3 text-sm text-ink"
                      />
                    )}
                    {o.hint && <p className="mt-1 text-[11px] text-muted">{o.hint}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CTA + progress + status */}
        <div className="mt-6 flex flex-col items-center gap-4">
          <button
            onClick={run}
            disabled={status === "running" || files.length === 0}
            className="min-h-[44px] w-full rounded-xl px-8 text-sm font-extrabold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
            style={{ background: accent }}
          >
            {status === "running" ? "Lagi ngolah…" : tool.cta}
          </button>

          <div aria-live="polite" className="w-full">
            {status === "running" && (
              <div className="tint-card rounded-xl border p-4" style={accentStyle(accent)}>
                <div className="relative h-2 overflow-hidden rounded-full bg-black/15" style={accentStyle(accent)}>
                  <div
                    className={pct === null ? "bar-indeterminate absolute inset-y-0 left-0 w-1/3 rounded-full" : "absolute inset-y-0 left-0 rounded-full transition-[width]"}
                    style={{ background: accent, width: pct === null ? undefined : `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-[13px] text-muted">
                  {pct === null ? "Lagi diproses, jangan tutup tab ini…" : `${pct}% selesai, jangan tutup tab ini…`}
                </p>
              </div>
            )}

            {status === "error" && error && (
              <div className="flex items-start gap-3 rounded-xl border border-white/25 p-4" style={{ background: "#7f1d1d" }} role="alert">
                <Info size={18} className="mt-0.5 shrink-0 text-white" aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-white">{error}</p>
                  <button onClick={again} className="mt-1 min-h-[44px] text-sm font-bold text-white underline underline-offset-4">
                    Pilih file lain
                  </button>
                </div>
              </div>
            )}

            {status === "done" && (
              <div
                  className="rounded-2xl p-4 shadow-xl"
                  style={{ background: `linear-gradient(135deg, ${accent} 0%, color-mix(in srgb, ${accent} 45%, #4c0519) 100%)` }}
                >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-white">
                    <CircleCheck size={18} className="text-white" aria-hidden />
                    Selesai, {results.length} file siap diunduh
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={dlAll}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#16060d] px-4 text-sm font-bold text-white transition hover:bg-[#2b0d1b]"
                    >
                      <Download size={16} /> Unduh semua
                    </button>
                    <button
                      onClick={again}
                      className="min-h-[44px] rounded-lg border border-white/60 px-4 text-sm font-bold text-white transition hover:bg-black/30"
                    >
                      Pilih file lain
                    </button>
                  </div>
                </div>
                <ul>
                  {results.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="mb-2 flex items-center gap-3 rounded-xl bg-black/30 px-3 py-2 last:mb-0">
                      <span
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-lg shadow"
                        style={{ background: "rgba(24,5,15,0.55)", color: accent }}
                        aria-hidden
                      >
                        {rowIcon(f.name) === ImageIcon ? <ImageIcon size={20} /> : <FileText size={20} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-white">{f.name}</span>
                        <span className="block text-[12px] text-white/80">{fmtSize(f.blob.size)}</span>
                      </span>
                      <button
                        onClick={() => dl(f)}
                        className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#16060d] px-4 text-sm font-extrabold text-white transition hover:bg-[#2b0d1b]"
                      >
                        <Download size={15} /> Unduh
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {status === "running" && files.length > 0 && (
              <p className="mt-3 flex items-center justify-center gap-2 text-[12px] text-muted">
                <LoaderCircle size={13} className="animate-spin" aria-hidden /> {tool.name}
              </p>
            )}
          </div>
        </div>
      </main>
      {Footer}
    </div>
  );
}