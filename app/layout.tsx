import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const SITE = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "iLikePDF, konversi file & foto ke PDF di browser",
    template: "%s | iLikePDF",
  },
  description:
    "Ubah foto jadi PDF, PDF jadi gambar atau teks, gabung PDF, HEIC ke JPG, Excel ke PDF, dan puluhan konversi lain. Semua jalan di browser kamu sendiri, tanpa upload.",
  applicationName: "iLikePDF",
  alternates: { canonical: "/" },
  keywords: ["konversi pdf", "foto ke pdf", "heic ke jpg", "excel ke pdf", "ocr", "tanpa upload"],
  openGraph: {
    type: "website",
    siteName: "iLikePDF",
    locale: "id_ID",
    url: SITE,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#171114",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="antialiased">
        {/* mesh blob bergerak pelan: aria-hidden, pointer-events-none, di bawah konten */}
        <div className="mesh" aria-hidden="true">
          <span className="blob b1" />
          <span className="blob b2" />
          <span className="blob b3" />
        </div>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}