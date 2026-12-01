// language: TSX, file: components/home/SearchBox.tsx, runtime: client.
// Pencarian tool: input + dropdown hasil (baris teks ber-link, tanpa ikon biar
// bundle ringan). Filter terjadi di client, data dikirim dari server sebagai props.

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CATS } from "@/lib/registry/cats";

export interface SearchItem {
  id: string;
  name: string;
  desc: string;
  cat: import("@/lib/registry/types").CatId;
}

export function SearchBox({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const matches = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return items
      .filter(
        (it) =>
          it.name.toLowerCase().includes(query) ||
          it.desc.toLowerCase().includes(query) ||
          it.id.includes(query)
      )
      .slice(0, 8);
  }, [q, items]);

  const show = open && q.trim().length > 0;

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <label htmlFor="cari" className="sr-only">
        Cari tool konversi
      </label>
      <div className="flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-3 shadow-lg focus-within:border-violet-400">
        <Search size={18} aria-hidden className="shrink-0 text-muted" />
        <input
          id="cari"
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder="Mau ngonversi apa? Mis. heic, pdf ke jpg..."
          className="w-full bg-transparent text-base font-semibold text-text placeholder:text-muted/70 focus:outline-none"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            className="rounded-full border-2 border-line px-2 py-0.5 text-xs font-bold text-muted hover:text-text"
            aria-label="Bersihkan pencarian"
          >
            <X size={13} aria-hidden />
          </button>
        )}
      </div>

      {show && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border-2 border-line bg-surface-hi shadow-2xl">
          {matches.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">
              Nggak ketemu. Coba kata lain, mis. &quot;kompres&quot; atau
              &quot;excel&quot;.
            </p>
          ) : (
            <ul>
              {matches.map((it) => {
                const cat = CATS.find((c) => c.id === it.cat)!;
                return (
                  <li key={it.id}>
                    <Link
                      href={`/${it.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface"
                    >
                      <span
                        aria-hidden
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 text-base"
                        style={{ borderColor: cat.accent, background: "var(--color-base-deep)" }}
                      >
                        <cat.icon size={16} aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-text">
                          {it.name}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {it.desc}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}