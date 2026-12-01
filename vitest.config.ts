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
  },
});