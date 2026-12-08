// language: TypeScript, file: tests/i18n-catalog.test.ts, runtime: node (vitest).
// Jaga katalog dua bahasa tetap sinkron: tiap tool yang punya teks Indonesia harus
// punya nama+desc+CTA Inggris, dan teks SEO Inggris lengkap (title, desc, h1,
// minimal satu paragraf, minimal satu FAQ). Nggak ada tool yang "hilang bahasa".

import { describe, expect, it } from "vitest";
import { SEO } from "@/lib/registry/seo-texts";
import { SEO_EN } from "@/lib/registry/seo-en";
import { TOOLS_EN, toolCtaEn, toolCopyEn } from "@/lib/i18n-tools";

const ids = Object.keys(SEO).sort();
const enIds = Object.keys(SEO_EN).sort();

describe("katalog i18n", () => {
  it("jumlah tool Indonesia dan Inggris sama", () => {
    expect(ids.length).toBe(68);
    expect(enIds.length).toBe(ids.length);
    expect(enIds).toEqual(ids);
  });

  it("tiap tool punya nama, deskripsi, dan CTA Inggris", () => {
    for (const id of ids) {
      const copy = toolCopyEn(id);
      expect(copy, `toolCopyEn(${id})`).not.toBeNull();
      expect(copy!.name.trim().length, `${id} name`).toBeGreaterThan(1);
      expect(copy!.desc.trim().length, `${id} desc`).toBeGreaterThan(20);
      expect(TOOLS_EN[id]).toBeDefined();
      const cta = toolCtaEn(id);
      expect(cta, `cta ${id}`).not.toBeNull();
      expect(cta!.trim().length, `${id} cta`).toBeGreaterThan(1);
    }
  });

  it("tiap teks SEO Inggris lengkap", () => {
    for (const id of ids) {
      const seo = SEO_EN[id];
      expect(seo, `SEO_EN[${id}]`).toBeDefined();
      expect(seo.title.trim().length, `${id} title`).toBeGreaterThan(10);
      expect(seo.title.length, `${id} title terlalu panjang`).toBeLessThanOrEqual(70);
      expect(seo.description.trim().length, `${id} description`).toBeGreaterThan(80);
      expect(seo.description.length, `${id} description terlalu panjang`).toBeLessThanOrEqual(180);
      expect(seo.h1.trim().length, `${id} h1`).toBeGreaterThan(5);
      expect(seo.body.length, `${id} body`).toBeGreaterThanOrEqual(1);
      expect(seo.faq.length, `${id} faq`).toBeGreaterThanOrEqual(2);
      for (const item of seo.faq) {
        expect(item.q.trim().length, `${id} faq q`).toBeGreaterThan(4);
        expect(item.a.trim().length, `${id} faq a`).toBeGreaterThan(10);
      }
    }
  });

  it("teks Inggris nggak nyisa kata Indonesia umum", () => {
    const forbidden = /\b(dan|yang|untuk|nggak|dengan|bisa|kamu|gratis|tanpa)\b/i;
    for (const id of ids) {
      const blob = [SEO_EN[id].title, SEO_EN[id].description, SEO_EN[id].h1, ...SEO_EN[id].body, ...SEO_EN[id].faq.flatMap((f) => [f.q, f.a])].join(" ");
      expect(forbidden.test(blob), `${id} masih ada kata Indonesia`).toBe(false);
    }
  });
});
