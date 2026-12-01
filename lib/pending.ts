// language: TypeScript, file: lib/pending.ts, runtime: client.
// Handoff file antar halaman tanpa upload: Home naro file, ToolPage ngambil.
// Module-level state di client bundle: bertahan selama SPA session, di-clear
// begitu diambil (takePending) biar nggak numpuk/nggak ke-restore dua kali.

let pending: { files: File[]; to: string } | null = null;

export function setPendingFiles(files: File[], to: string): void {
  pending = { files, to };
}

export function takePending(to: string): File[] | null {
  if (pending && pending.to === to) {
    const files = pending.files;
    pending = null;
    return files;
  }
  return null;
}