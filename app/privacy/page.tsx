// language: TSX, file: app/privacy/page.tsx, runtime: server component.
// Halaman kebijakan privasi: metadata server (versi Inggris, default SSR) + isi
// yang ikut bahasa aktif lewat PrivacyContent. Poin-poinnya menegaskan perilaku
// produk yang beneran jalan, termasuk penghitung konversi anonim di server.

import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PrivacyContent } from "@/components/site/PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "Your files are never uploaded. Conversions run in the browser, the daily quota lives on your own device, and Premium codes activate locally.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <PrivacyContent />
      <SiteFooter />
    </>
  );
}
