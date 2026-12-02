// language: TypeScript, file: lib/registry/run.ts, runtime: client.
// Dispatch konversi di CLIENT — dipisah dari index.ts biar chunk tool page
// cuma narik entry gambar + modul legacy yang dibuka lazy, bukan teks SEO.

import type { OutFile, ProgressFn } from "@/lib/convert";
import { IMAGE_ENTRIES } from "./image";
import { EXTRA_ENTRIES } from "./extra";
import { MORE_ENTRIES } from "./more";

export async function runTool(
  id: string,
  files: File[],
  opts: Record<string, string>,
  onProgress?: ProgressFn,
  signal?: AbortSignal
): Promise<OutFile | OutFile[]> {
  const image = IMAGE_ENTRIES.find((e) => e.id === id);
  if (image) return image.run(files, opts, onProgress, signal);
  // Entry registry non-image (extra + more): konverter ringan yang jalan di
  // browser, tetap kasih onProgress + signal (buat tool cancellable).
  const reg = EXTRA_ENTRIES.find((e) => e.id === id) ?? MORE_ENTRIES.find((e) => e.id === id);
  if (reg) return reg.run(files, opts, onProgress, signal);
  // Lazy: pdfjs/xlsx/docx dll masuk chunk sendiri, cuma ke-load pas convert.
  const mod = await import("@/lib/tools");
  const t = mod.TOOLS.find((x) => x.id === id);
  if (!t) throw new Error(`Tool "${id}" nggak ada di registry.`);
  return t.run(files, opts, onProgress);
}