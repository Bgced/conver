// language: TypeScript, file: vitest.config.ts, runtime: Node (vitest).
// Unit test Fase 1: environment "node" (cuma fungsi murni: magic, base64, ico, names).
// Alias "@/" diset manual biar sama persis sama tsconfig paths Next.js.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Test registry/scan muat 68 tool lewat dynamic import. Di default 5s itu
    // sering kelewatan bukan karena assertion gagal tapi karena beban I/O —
    // hasilnya flaky (muncul random 1 dari N run). Naikin global sekali aja
    // biar nggak disetel per test dan nggak ada yang keliru "testnya gagal".
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});