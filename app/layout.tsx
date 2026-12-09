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
  // Ikon = kotak kuningan + monogram "i", sama persis sama logo di header.
  // Semua dideklarasi eksplisit dari /public biar tag-nya deterministik dan
  // Google Search Console bisa nemu ukuran >=48px (favicon.ico nyimpen 48x48).
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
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
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#131311" },
    { media: "(prefers-color-scheme: light)", color: "#f7f4ec" },
  ],
};

/** Skrip anti-FOUC: pasang tema tersimpan sebelum paint pertama. Harus inline
 *  di <head> biar token warna udah bener waktu frame pertama kegambar. */
const THEME_INIT = `(function(){try{var t=localStorage.getItem("conver.theme.v1");if(t!=="light")t="dark";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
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