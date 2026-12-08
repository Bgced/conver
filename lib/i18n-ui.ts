// language: TypeScript, file: lib/i18n-ui.ts, runtime: client.
// Kamus Inggris buat teks yang nempel di data registry: label opsi, hint, label
// validasi file, textHint, dan nilai default yang berupa teks. Kuncinya = teks
// Indonesia aslinya, jadi registry tetap satu sumber dan nggak perlu diduplikasi.
// Kalau sebuah string belum ada di kamus, pemanggil balikin teks aslinya.

const UI_EN: Record<string, string> = {
  // —— label opsi + label pilihan select ——
  "Ukuran halaman": "Page size",
  "A4": "A4",
  "Letter": "Letter",
  "Ukuran asli file": "Original file size",
  "Margin": "Margin",
  "Tanpa margin": "No margin",
  "Tipis (18 pt)": "Thin (18 pt)",
  "Normal (36 pt)": "Normal (36 pt)",
  "Kualitas": "Quality",
  "Kualitas (%)": "Quality (%)",
  "Kualitas JPEG": "JPEG quality",
  "Password buka": "Open password",
  "Password pemilik": "Owner password",
  "Izin buat pembaca": "Reader permissions",
  "Semua izin: cetak, salin, edit": "All permissions: print, copy, edit",
  "Boleh cetak, dilarang salin teks": "Print allowed, copying text blocked",
  "Ketat: cuma boleh dibuka, nggak boleh apa-apa": "Strict: open only, nothing else",
  "Ketajaman render": "Render sharpness",
  "Ringan (72 DPI)": "Light (72 DPI)",
  "Normal (108 DPI)": "Normal (108 DPI)",
  "Tajam (144 DPI)": "Sharp (144 DPI)",
  "Lebar halaman (px)": "Page width (px)",
  "Tinggi halaman (px)": "Page height (px)",
  "Format hasil": "Output format",
  "Format keluaran": "Output format",
  "Format output": "Output format",
  "JPG (kecil, cocok buat web)": "JPG (small, good for the web)",
  "PNG (tanpa kompresi)": "PNG (no compression)",
  "WebP (modern, transparan)": "WebP (modern, keeps transparency)",
  "PNG (transparan aman)": "PNG (transparency kept)",
  "Ukuran ikon (px)": "Icon sizes (px)",
  "Data URI (data:image/...;base64,)": "Data URI (data:image/...;base64,)",
  "Teks base64 polos": "Plain base64 text",
  "Lebar baris (karakter)": "Line width (characters)",
  "Sama kayak aslinya": "Same as the original",
  "JPG": "JPG",
  "PNG": "PNG",
  "WebP": "WebP",
  "Bahasa tulisan": "Text language",
  "Indonesia + Inggris": "Indonesian + English",
  "Indonesia aja": "Indonesian only",
  "Inggris aja": "English only",
  "Hasil": "Result",
  "PDF (multi-halaman)": "PDF (multi-page)",
  "JPG per foto": "JPG per photo",
  "Resolusi": "Resolution",
  "Standar (1x)": "Standard (1x)",
  "Tinggi (2x)": "High (2x)",
  "Super (3x)": "Super (3x)",
  "Rentang halaman per hasil": "Page ranges per output",
  "Halaman yang dihapus": "Pages to delete",
  "Halaman yang diambil": "Pages to extract",
  "Urutan halaman baru": "New page order",
  "Sudut putaran": "Rotation angle",
  "90°": "90°",
  "180°": "180°",
  "270°": "270°",
  "Kiri (%)": "Left (%)",
  "Atas (%)": "Top (%)",
  "Kanan (%)": "Right (%)",
  "Bawah (%)": "Bottom (%)",
  "Mulai dari nomor": "Start at number",
  "Teks nomor": "Number text",
  "Teks watermark": "Watermark text",
  "Sudut (derajat)": "Angle (degrees)",
  "Kekerasan (%)": "Opacity (%)",
  "Judul": "Title",
  "Penulis": "Author",
  "Subjek": "Subject",
  "Kata kunci (pisah koma)": "Keywords (comma separated)",
  "Lebar baru (px)": "New width (px)",

  // —— hint di bawah input ——
  "{n} diganti nomor halamannya": "{n} is replaced by the page number",
  "0 = ikut rasio asli (dihitung dari lebar).": "0 = keep the original ratio (derived from width).",
  "0 = ikut ukuran asli SVG.": "0 = use the SVG's own size.",
  "0 = satu baris panjang tanpa jeda.": "0 = one long line, no breaks.",
  "Buat ngatur izin nanti. Kalau kosong, otomatis pakai password buka.":
    "Used to manage permissions later. If empty, the open password is reused.",
  "Contoh: 1-3,5,7-9 (gabung angka per hasil pakai koma)":
    "Example: 1-3,5,7-9 (one group per output, separated by commas)",
  "Cuma dipakai kalau ukurannya A4 atau Letter.": "Only used when the page size is A4 or Letter.",
  "Foto lebar otomatis dapat halaman landscape, jadi nggak perlu diputar manual.":
    "Wide photos get a landscape page automatically, no manual rotation needed.",
  "Makin rendah makin kecil file hasilnya.": "Lower means smaller output files.",
  "Makin tinggi makin tajam, makin besar ukurannya.": "Higher means sharper and bigger files.",
  "Makin tinggi, makin bagus dan makin besar filenya.":
    "Higher means better quality and bigger files.",
  "Nomor halaman dipisah koma, tiap nomor cuma boleh sekali":
    "Page numbers separated by commas, each one used once",
  "PDF kumpulin semua foto jadi satu dokumen.":
    "PDF packs every photo into one document.",
  "Pisahkan pakai koma. Boleh pilih beberapa sekaligus, mis. 16,32,48.":
    "Separate with commas. Several sizes are fine, e.g. 16,32,48.",
  "Tinggi = lebih tajam tapi file lebih gede.": "Higher = sharper but bigger files.",
  "Wajib isi minimal salah satu password. Minimal 4 karakter.":
    "Fill in at least one password. Minimum 4 characters.",

  // —— label validasi file (dipakai di pesan error) ——
  "file apa pun": "any file",
  "file CSV": "CSV file",
  "file DOCX": "DOCX file",
  "file DXF": "DXF file",
  "file Excel": "Excel file",
  "file HTML": "HTML file",
  "file JSON": "JSON file",
  "file Markdown": "Markdown file",
  "file PowerPoint": "PowerPoint file",
  "file PSD": "PSD file",
  "file RAW kamera": "camera RAW file",
  "file SVG": "SVG file",
  "file teks": "text file",
  "foto dokumen": "document photo",
  "foto HEIC": "HEIC photo",
  "foto JPG/PNG/WebP": "JPG/PNG/WebP photo",
  "gambar AVIF": "AVIF image",
  "gambar AVIF/WebP/BMP/GIF/TIFF/ICO": "AVIF/WebP/BMP/GIF/TIFF/ICO image",
  "gambar berisi tulisan": "image containing text",
  "gambar HEIC/HEIF": "HEIC/HEIF image",
  "gambar JPG": "JPG image",
  "gambar JPG/PNG": "JPG/PNG image",
  "gambar JPG/PNG/WebP": "JPG/PNG/WebP image",
  "gambar PNG": "PNG image",
  "gambar WebP": "WebP image",
  "gambar": "image",
  "ikon ICO": "ICO icon",
  "PDF": "PDF",
  "teks base64": "base64 text",

  // —— textarea hint + nilai default yang ikut tercetak ——
  "Tempel teks base64 di sini (boleh termasuk awalan data:image/...;base64,)":
    "Paste base64 text here (the data:image/...;base64, prefix is fine too)",
  "DRAF": "DRAFT",
  "Halaman {n}": "Page {n}",
};

/** Terjemahin satu string registry ke Inggris. Nggak ketemu = balikin aslinya. */
export function uiEn(text: string): string {
  return UI_EN[text] ?? text;
}

/** Label opsi: pakai uiEn, tapi tetap aman buat string kosong. */
export function optLabelEn(label: string): string {
  return label ? uiEn(label) : label;
}

/** Label pilihan <select> (value-nya tetap ID, cuma teksnya yang ditukar). */
export function optOptionEn(label: string): string {
  return label ? uiEn(label) : label;
}

/** Hint kecil di bawah field. */
export function optHintEn(hint: string): string {
  return hint ? uiEn(hint) : hint;
}

/** Label jenis file buat pesan error validasi ("PDF", "gambar JPG", dst). */
export function fileLabelEn(label: string): string {
  return label ? uiEn(label) : label;
}

/** Placeholder textarea mode teks. */
export function textHintEn(hint: string | undefined): string | undefined {
  return hint ? uiEn(hint) : hint;
}

/** Nilai default opsi yang berupa teks (mis. "Halaman {n}", "DRAF"). */
export function optDefaultEn(value: string): string {
  return value ? uiEn(value) : value;
}
