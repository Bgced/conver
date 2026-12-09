// language: TSX, file: components/site/ThemeToggle.tsx, runtime: client.
// Saklar tema gelap <-> terang. Default situs GELAP (identitas asli); pilihan
// operator disimpan di localStorage (conver.theme.v1) dan dipasang ke
// <html data-theme="dark|light">. Skrip inline di layout udah baca localStorage
// sebelum paint biar nggak ada kilatan tema salah (FOUC).

"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cycleTheme, currentTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { t } = useI18n();
  // state awal dari atribut html (skrip inline layout udah pasang tema yang benar)
  const [dark, setDark] = useState(() => currentTheme() === "dark");

  function toggle() {
    const next = cycleTheme();
    setDark(next === "dark");
  }

  const label = dark ? t("theme.dark") : t("theme.light");

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-line bg-base-deep text-muted transition-colors hover:text-text"
    >
      {dark ? <Sun size={15} aria-hidden /> : <Moon size={15} aria-hidden />}
    </button>
  );
}
