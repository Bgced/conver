// language: TSX, file: components/site/LangToggle.tsx, runtime: client.
// Saklar bahasa manual ID | EN. Default situs = Inggris; pilihan operator disimpan
// di localStorage lewat setLang() di provider. Label tombolnya sengaja tetap "ID"
// dan "EN" di kedua bahasa biar gampang dicari, dan statusnya pakai aria-pressed.

"use client";

import { useI18n, type Lang } from "@/lib/i18n";

const OPTIONS: Lang[] = ["en", "id"];

export function LangToggle() {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className="flex shrink-0 items-center gap-0.5 rounded-lg border-2 border-line bg-base-deep p-0.5"
    >
      {OPTIONS.map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            aria-label={code === "en" ? "English" : "Bahasa Indonesia"}
            className={`rounded-md px-2 py-1 text-[0.7rem] font-black uppercase tracking-wider transition-colors ${
              active ? "bg-brand text-ink" : "text-muted hover:text-text"
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
