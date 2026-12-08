import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { LangProvider } from "@/lib/i18n";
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
    default: "iLikePDF, convert files and photos to PDF in your browser",
    template: "%s | iLikePDF",
  },
  description:
    "Turn photos into PDF, PDF into images or text, merge PDFs, HEIC to JPG, Excel to PDF, and dozens of other conversions. Everything runs in your own browser, nothing is uploaded.",
  applicationName: "iLikePDF",
  alternates: { canonical: "/" },
  keywords: ["pdf converter", "photo to pdf", "heic to jpg", "excel to pdf", "ocr", "no upload"],
  openGraph: {
    type: "website",
    siteName: "iLikePDF",
    locale: "en_US",
    url: SITE,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#131311",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="antialiased">
        {/* mesh blob bergerak pelan: aria-hidden, pointer-events-none, di bawah konten */}
        <div className="mesh" aria-hidden="true">
          <span className="blob b1" />
          <span className="blob b2" />
        </div>
        <div className="relative z-10">
          <LangProvider>{children}</LangProvider>
        </div>
      </body>
    </html>
  );
}