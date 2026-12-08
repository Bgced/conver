// language: TSX, file: lib/i18n.tsx, runtime: client (provider dipasang di layout).
// Default Inggris. Kalau setelan browser (Chrome/Android/OS) minta Indonesia lewat
// navigator.languages, teks ditukar otomatis. Nggak ada tombol bahasa di web.
// Server merender Inggris dulu (HTML awal + SEO konsisten default), lalu hydrate
// menukar ke Indonesia kalau browser-nya Indonesia.

"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "id";

const EN = {
  "nav.home": "Home",
  "nav.tools": "Tools",
  "nav.privacy": "Privacy",
  "nav.premium": "Premium",
  "nav.tagline": "no upload · free",
  "nav.menu": "Open menu",
  "nav.close": "Close menu",
  "quota.label": "Today's quota: {n}/{max}",
  "quota.empty": "Quota used up: {n}/{max}",
  "quota.unlimited": "Premium: unlimited",
  "quota.used": "used up",
  "quota.title": "Free quota: {max} conversions per day, resets at midnight",
  "quota.titlePremium": "Premium active: unlimited daily quota",
  "quota.copyId": "Copy User ID",
  "quota.copyIdTitle": "Copy User ID for Premium signup",
  "quota.barLabel": "Quota used today",
  "ticker.1": "Free {n} conversions every day",
  "ticker.2": "Files are processed in your browser, never uploaded",
  "ticker.3": "Premium unlimited Rp15,000 / month",
  "ticker.4": "68 conversion tools in one place",
  "ticker.5": "Support: Cedric, WA 081218554350",
  "ticker.6": "Instagram: @cekaaell",
  "hero.sticker1": "free, no account",
  "hero.sticker2": "no upload",
  "hero.sticker3": "{n} tools",
  "hero.h1a": "Convert any file into another format,",
  "hero.h1b": "without the hassle.",
  "hero.p": "Photos to PDF, PDF to Word, HEIC to JPG, Excel to CSV, and plenty more. Everything is processed in your browser, so files are never uploaded to a server.",
  "hero.start": "Start converting",
  "hero.browse": "Browse all tools",
  "hero.drop": "Drop files here, or pick from your device",
  "hero.camera": "Camera",
  "hero.gallery": "Gallery",
  "hero.choose": "Choose files",
  "hero.busy": "Working",
  "home.intro1": "iLikePDF is an all-in-one file converter for anyone who needs results fast without installing an app. Merge PDFs for an assignment, turn iPhone photos into JPG, or move Excel data into JSON, all done in seconds right inside the browser tab.",
  "home.intro2": "No file is sent over the internet: conversions run on your device, which makes it a good fit for confidential documents, thesis files, or office data. Free, no watermark, works on both phone and laptop.",
  "home.count": "{n} tools",
  "premium.sub": "{n} free conversions a day. Want unlimited? Get Premium.",
  "premium.idLabel": "Your ID",
  "premium.idTitle": "The ID you send to the admin after paying with QRIS",
  "premium.copyFormat": "Copy payment DM format",
  "premium.active": "Active on this device",
  "premium.left": "Quota left: {n}",
  "premium.free": "Free",
  "premium.perDay": "{n} conversions per day",
  "premium.allTools": "All tools, all formats",
  "premium.noAccount": "No account, no upload",
  "premium.payQris": "Pay with QRIS",
  "premium.deactivate": "Turn off Premium",
  "premium.codeLabel": "Premium activation code",
  "premium.codePlaceholder": "Given by the admin after payment",
  "premium.activate": "Activate",
  "premium.codeEmpty": "Activation code is still empty.",
  "premium.codeOk": "Premium active. Daily quota is unlimited on this device.",
  "premium.codeBad": "The code does not match this device ID ({id}). Check again or ask the admin.",
  "premium.deactivated": "Premium turned off. Back to the daily quota.",
  "premium.modal": "Pay with QRIS",
  "premium.amount": "Amount",
  "premium.scanHint": "scan with any banking or e-wallet app that supports QRIS",
  "premium.qrBroken": "QR not showing? Open the image in a new tab",
  "premium.step1": "1. Scan the code above and pay the exact amount.",
  "premium.step2": "2. Copy the DM format, then send it to the admin with your transfer proof:",
  "premium.step3": "3. The admin replies with an activation code.",
  "premium.step4": "4. Paste the code into the activation field, done.",
  "premium.dmName": "Name: (your name)",
  "premium.dmAmount": "Amount: {price}",
  "premium.dmProof": "Transfer proof: (attach the image)",
  "premium.copied": "Format copied",
  "premium.contactWa": "WA {n}",
  "premium.contactIg": "IG {n}",
  "footer.desc": "An all-in-one file converter that runs in your browser. Files are never uploaded to a server, so it is safe for sensitive documents.",
  "footer.categories": "Categories",
  "footer.madeBy": "Built by",
  "ws.drop": "Drop your file here, or click to pick",
  "ws.choose": "Choose file",
  "ws.addMore": "Add more files",
  "ws.run": "Run",
  "ws.reset": "Reset",
  "ws.download": "Download",
  "ws.downloadAll": "Download all",
  "ws.processing": "Processing",
  "ws.done": "Done",
  "ws.failed": "Failed",
  "ws.options": "Options",
  "ws.result": "Result",
  "ws.files": "{n} files",
  "ws.private": "Runs in your browser. Nothing is uploaded.",
} as const;

export type TKey = keyof typeof EN;

const ID: Record<TKey, string> = {
  "nav.home": "Beranda",
  "nav.tools": "Alat",
  "nav.privacy": "Privasi",
  "nav.premium": "Premium",
  "nav.tagline": "tanpa upload · gratis",
  "nav.menu": "Buka menu",
  "nav.close": "Tutup menu",
  "quota.label": "Kuota hari ini: {n}/{max}",
  "quota.empty": "Kuota habis: {n}/{max}",
  "quota.unlimited": "Premium: unlimited",
  "quota.used": "habis",
  "quota.title": "Kuota konversi gratis {max} per hari, reset tiap tanggal ganti",
  "quota.titlePremium": "Premium aktif: kuota harian unlimited",
  "quota.copyId": "Salin User ID",
  "quota.copyIdTitle": "Salin User ID buat daftar Premium",
  "quota.barLabel": "Kuota terpakai hari ini",
  "ticker.1": "Gratis {n} konversi tiap hari",
  "ticker.2": "File diproses di browser kamu, nggak pernah diunggah",
  "ticker.3": "Premium unlimited Rp15.000 / bulan",
  "ticker.4": "68 alat konversi lengkap di satu tempat",
  "ticker.5": "Bantuan: Cedric, WA 081218554350",
  "ticker.6": "Instagram: @cekaaell",
  "hero.sticker1": "gratis tanpa akun",
  "hero.sticker2": "tanpa upload",
  "hero.sticker3": "{n} alat",
  "hero.h1a": "Ubah file jadi format lain,",
  "hero.h1b": "tanpa ribet.",
  "hero.p": "Foto ke PDF, PDF ke Word, HEIC ke JPG, Excel ke CSV, dan banyak lagi. Semua diproses di browser kamu, jadi file nggak pernah diunggah ke server mana pun.",
  "hero.start": "Mulai konversi",
  "hero.browse": "Jelajahi semua alat",
  "hero.drop": "Taruh file di sini, atau pilih dari perangkat",
  "hero.camera": "Kamera",
  "hero.gallery": "Galeri",
  "hero.choose": "Pilih file",
  "hero.busy": "Sedang diproses",
  "home.intro1": "iLikePDF adalah konverter file serba bisa buat kamu yang butuh hasil cepat tanpa repot install aplikasi. Dari menggabungkan PDF tugas, mengubah foto iPhone jadi JPG, sampai memindahkan data Excel ke JSON, semuanya beres dalam hitungan detik langsung di halaman browser.",
  "home.intro2": "Nggak ada file yang dikirim ke internet: proses konversinya jalan di perangkat kamu, cocok buat dokumen rahasia, skripsi, atau data kantor. Gratis, tanpa batas watermark, dan bisa dipakai dari HP maupun laptop.",
  "home.count": "{n} alat",
  "premium.sub": "Kuota harian {n} konversi gratis. Mau unlimited? Ambil Premium.",
  "premium.idLabel": "ID kamu",
  "premium.idTitle": "ID ini yang kamu kirim ke admin setelah bayar QRIS",
  "premium.copyFormat": "Salin format DM pembayaran",
  "premium.active": "Aktif di perangkat ini",
  "premium.left": "Sisa kuota: {n}",
  "premium.free": "Gratis",
  "premium.perDay": "{n} konversi per hari",
  "premium.allTools": "Semua alat, semua format",
  "premium.noAccount": "Tanpa akun, tanpa upload",
  "premium.payQris": "Bayar via QRIS",
  "premium.deactivate": "Nonaktifkan Premium",
  "premium.codeLabel": "Kode aktivasi Premium",
  "premium.codePlaceholder": "Dikasih admin setelah bayar",
  "premium.activate": "Aktifkan",
  "premium.codeEmpty": "Kode aktivasinya masih kosong.",
  "premium.codeOk": "Premium aktif. Kuota harian jadi unlimited di perangkat ini.",
  "premium.codeBad": "Kode nggak cocok sama ID perangkat ini ({id}). Cek lagi atau minta ke admin.",
  "premium.deactivated": "Premium dinonaktifin. Balik ke kuota harian.",
  "premium.modal": "Bayar via QRIS",
  "premium.amount": "Sebesar",
  "premium.scanHint": "scan pakai m-banking atau e-wallet apa pun yang ada QRIS",
  "premium.qrBroken": "QR nggak tampil? Buka gambarnya di tab baru",
  "premium.step1": "1. Scan gambar di atas, bayar sesuai nominal.",
  "premium.step2": "2. Salin format DM, kirim ke admin bareng bukti transfer:",
  "premium.step3": "3. Admin balas kasih kode aktivasi.",
  "premium.step4": "4. Masukin kode di kolom aktivasi, kelar.",
  "premium.dmName": "Nama: (isi nama kamu)",
  "premium.dmAmount": "Nominal: {price}",
  "premium.dmProof": "Bukti transfer: (lampirkan gambarnya)",
  "premium.copied": "Format tersalin",
  "premium.contactWa": "WA {n}",
  "premium.contactIg": "IG {n}",
  "footer.desc": "Konverter file serba bisa yang jalan di browser kamu. File nggak pernah diunggah ke server, jadi aman buat dokumen sensitif.",
  "footer.categories": "Kategori",
  "footer.madeBy": "Dibuat oleh",
  "ws.drop": "Taruh file di sini, atau klik buat pilih",
  "ws.choose": "Pilih file",
  "ws.addMore": "Tambah file",
  "ws.run": "Jalankan",
  "ws.reset": "Reset",
  "ws.download": "Unduh",
  "ws.downloadAll": "Unduh semua",
  "ws.processing": "Memproses",
  "ws.done": "Selesai",
  "ws.failed": "Gagal",
  "ws.options": "Opsi",
  "ws.result": "Hasil",
  "ws.files": "{n} file",
  "ws.private": "Jalan di browser kamu. Nggak ada yang diunggah.",
};

export function detectLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  const raw = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
  const langs = Array.from(raw).map((l) => String(l).toLowerCase());
  return langs.some((l) => l.startsWith("id")) ? "id" : "en";
}

type Ctx = { lang: Lang; t: (k: TKey, vars?: Record<string, string | number>) => string };

const LangCtx = createContext<Ctx>({ lang: "en", t: (k) => EN[k] });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  // Tukar bahasa setelah mount, cuma kalau setelan browser minta Indonesia.
  // Sengaja nggak disimpan di localStorage: satu-satunya sumber = setelan browser.
  useEffect(() => {
    setLang(detectLang());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<Ctx>(() => {
    const table = lang === "id" ? ID : EN;
    return {
      lang,
      t: (k, vars) => {
        const tpl = table[k] ?? EN[k];
        if (!vars) return tpl;
        return tpl.replace(/\{(\w+)\}/g, (m, key) => (key in vars ? String(vars[key]) : m));
      },
    };
  }, [lang]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useI18n(): Ctx {
  return useContext(LangCtx);
}
