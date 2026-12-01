// language: TSX, file: components/home/HeroDropzone.tsx, runtime: client.
// Dropzone hero foto->PDF: nerima gambar, validasi ekstensi/ukuran/jumlah,
// lalu set pending files + router ke /gambar-ke-pdf (nggak ada upload).

"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { setPendingFiles } from "@/lib/pending";

const ACCEPT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif", ".heic", ".heif"];
const MAX_FILES = 60;
const MAX_MB = 80;

export function HeroDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function accept(list: FileList | File[]) {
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
    setErr(null);
    setPendingFiles(arr, "gambar-ke-pdf");
    router.push("/gambar-ke-pdf");
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Pilih foto buat dijadikan PDF"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          accept(e.dataTransfer.files);
        }}
        className={`group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-[3px] border-dashed px-6 py-8 text-center transition-all hover:-translate-y-1 hover:shadow-2xl ${
          drag
            ? "border-amber-300 bg-surface-hi scale-[1.02]"
            : "border-line bg-surface/80 hover:border-amber-300"
        }`}
      >
        <span
          aria-hidden
          className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-amber-400 shadow-lg transition-transform group-hover:rotate-12 group-hover:scale-110"
        >
          <Camera size={26} aria-hidden color="var(--color-ink)" />
        </span>
        <p className="text-lg font-extrabold text-text">
          Tarik foto ke sini
        </p>
        <p className="text-sm font-semibold text-muted">
          atau klik buat pilih dari galeri, JPG/PNG/WebP/HEIC bebas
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
      {err && (
        <p className="mt-3 rounded-xl border-2 border-danger bg-danger/10 px-3 py-2 text-sm font-bold text-text">
          {err}
        </p>
      )}
    </div>
  );
}