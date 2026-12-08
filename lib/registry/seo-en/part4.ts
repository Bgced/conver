// language: TypeScript, file: lib/registry/seo-en/part4.ts, runtime: server + client.
// Teks SEO Inggris bagian 4: HEIC/AVIF/ICO/WebP, base64, EXIF, OCR, proteksi & grayscale PDF.
import type { SeoText } from "../types";

export const PART4: Record<string, SeoText> = {
  "heic-ke-jpg": {
    title: "Convert iPhone HEIC to JPG, PNG, or WebP",
    description:
      "iPhone .heic photos become JPG, PNG, or WebP. Batch friendly, EXIF orientation preserved. Free, no upload, processed in your browser.",
    h1: "Convert HEIC to JPG, PNG, or WebP",
    body: [
      "iPhones save photos as HEIC, a format many websites, print shops, and Windows apps still refuse. This tool decodes HEIC in your browser and exports JPG, PNG, or WebP, keeping EXIF orientation so portraits stay upright.",
      "Drop dozens of files at once, they are processed in sequence and can be downloaded as a ZIP. Nothing is uploaded, so personal photos stay on your device.",
    ],
    faq: [
      { q: "Which output should I choose?", a: "JPG for general compatibility, PNG when you need lossless output, WebP for the smallest web-friendly files." },
      { q: "Does it keep the rotation?", a: "Yes, EXIF orientation is applied so photos are not sideways." },
      { q: "Is my photo uploaded?", a: "No, decoding happens entirely in your browser." },
    ],
  },
  "gambar-lain-ke-jpg": {
    title: "Convert AVIF, BMP, GIF, TIFF, and ICO to JPG or PNG",
    description:
      "Odd image formats converted to JPG or PNG in one place. Free, no upload, processed in your browser.",
    h1: "Convert other images to JPG or PNG",
    body: [
      "AVIF, WebP, BMP, GIF, TIFF, and ICO files show up from all kinds of sources, and plenty of apps only accept JPG or PNG. This tool decodes them and exports the format you choose.",
      "Animated GIFs export their first frame, which is what a still image can carry. Everything is decoded locally in your browser.",
    ],
    faq: [
      { q: "What happens to animated GIFs?", a: "Only the first frame is exported as a still image, since JPG and PNG are static formats." },
      { q: "Can I batch several files?", a: "Yes, the whole list is converted and can be downloaded as a ZIP." },
      { q: "Is my file uploaded?", a: "No, conversion is local." },
    ],
  },
  "jpg-png-ke-webp": {
    title: "Convert JPG or PNG to WebP",
    description:
      "JPG and PNG to WebP, usually much smaller with quality that still looks right. Free, no upload, processed in your browser.",
    h1: "Convert JPG or PNG to WebP",
    body: [
      "WebP typically cuts file size by 25-35% compared to JPG at the same visual quality, which is why it is the default for fast websites. This tool converts JPG and PNG files to WebP with an adjustable quality slider.",
      "Transparency from PNG is preserved. Conversion happens in your browser, so product photos or client assets never leave your device.",
    ],
    faq: [
      { q: "What quality setting should I use?", a: "80-85 is usually indistinguishable from the original at a fraction of the size." },
      { q: "Is transparency kept?", a: "Yes, PNG transparency survives the WebP conversion." },
      { q: "Is my file uploaded?", a: "No, everything is local." },
    ],
  },
  "jpg-png-ke-avif": {
    title: "Convert JPG or PNG to AVIF",
    description:
      "Compress JPG or PNG into AVIF, the leanest image format for today's web. Free, no upload, processed in your browser.",
    h1: "Convert JPG or PNG to AVIF",
    body: [
      "AVIF is the newest mainstream image format and can produce files dramatically smaller than JPG while keeping detail. This tool encodes AVIF directly in your browser, no server involved.",
      "AVIF is supported by all current browsers, but some older design tools still cannot open it. Keep your originals if you need maximum compatibility.",
    ],
    faq: [
      { q: "Is AVIF widely supported?", a: "Yes in modern browsers. Older editors and Windows previews may not open it." },
      { q: "Why is encoding slower?", a: "AVIF encoding is heavier than JPG. A large batch takes longer in the browser." },
      { q: "Is my file uploaded?", a: "No, encoding is local." },
    ],
  },
  "ico-ke-png": {
    title: "Convert Windows ICO to PNG",
    description:
      "ICO icon files become ready-to-use transparent PNGs, one image per size. Free, no upload, processed in your browser.",
    h1: "Convert ICO to PNG",
    body: [
      "ICO files can hold several sizes in one container. This tool reads the container, extracts each size, and exports them as transparent PNG files named by dimension.",
      "Perfect for redesigning a favicon or pulling a logo out of a Windows binary. Parsed in your browser, never uploaded.",
    ],
    faq: [
      { q: "Do I get every size?", a: "Yes, each size inside the ICO is exported as its own PNG." },
      { q: "Is transparency kept?", a: "Yes, the alpha channel of the icon is preserved." },
      { q: "Is my file uploaded?", a: "No, parsing is local." },
    ],
  },
  "png-ke-ico": {
    title: "Build a Windows ICO from a PNG",
    description:
      "Pack one PNG into a multi-size Windows icon, from 16px to 256px. Free, no upload, processed in your browser.",
    h1: "Convert PNG to ICO",
    body: [
      "Windows wants a favicon or app icon as a multi-size ICO, so one file works in the taskbar, Explorer, and at 256px on high-DPI screens. This tool downsamples your PNG into the sizes you list and packs them into a single ICO.",
      "The default list 16,32,48,64,128,256 covers every common case. Built in your browser, nothing uploaded.",
    ],
    faq: [
      { q: "Which sizes should I include?", a: "16, 32, 48, and 256 cover Windows usage. Add 64 and 128 for detail." },
      { q: "Does my PNG need to be square?", a: "Yes, an icon is square. Use a square source for the best result." },
      { q: "Is my file uploaded?", a: "No, the ICO is built locally." },
    ],
  },
  "gambar-ke-base64": {
    title: "Convert an Image to Base64",
    description:
      "Turn an image into base64 text you can paste into HTML, CSS, or code. Data URI or plain string. Free, no upload.",
    h1: "Convert an image to base64",
    body: [
      "Embedding small images directly in CSS or HTML saves a request and keeps assets in one file. This tool converts JPG, PNG, WebP, AVIF, HEIC, and more into base64, either as a full data URI or as plain text.",
      "Keep in mind that base64 grows the payload by roughly a third, so it is best for icons and small graphics. Conversion happens in your browser.",
    ],
    faq: [
      { q: "Data URI or plain base64?", a: "Use a data URI to drop straight into src= or url(), plain text when your code adds the prefix itself." },
      { q: "Is there a size limit?", a: "Large images work, but the resulting text becomes very long. Base64 suits small assets." },
      { q: "Is my image uploaded?", a: "No, encoding is local." },
    ],
  },
  "base64-ke-gambar": {
    title: "Convert Base64 Text Back to an Image",
    description:
      "Paste base64 text, the image format is detected from the content and decoded. Free, no upload, processed in your browser.",
    h1: "Convert base64 to an image",
    body: [
      "Recover an image from base64 text, with or without the data:image prefix. The tool reads the magic bytes to detect PNG, JPG, WebP, GIF, or BMP, then exports the file with the right extension.",
      "Typical use: pulling an image out of a JSON payload, a CSS file, or an email template. Decoding stays in your browser.",
    ],
    faq: [
      { q: "Do I need the data:image prefix?", a: "No, both forms work. The format is detected from the decoded bytes." },
      { q: "What if the base64 is corrupted?", a: "You get a clear error. Odd-length strings and stray characters are rejected." },
      { q: "Is my data uploaded?", a: "No, decoding is local." },
    ],
  },
  "hapus-exif": {
    title: "Strip EXIF Data from Photos",
    description:
      "Remove GPS location, camera model, and timestamps from a photo before sharing. The photo stays, the metadata goes. Free.",
    h1: "Remove EXIF metadata",
    body: [
      "Photos carry hidden metadata: GPS coordinates, camera serial, exact capture time. Sharing them publicly can reveal where you live or work. This tool re-encodes the image so the pixels stay but the EXIF block is gone.",
      "Supports JPG, PNG, and WebP. Everything is processed in your browser, so the original never leaves your device.",
    ],
    faq: [
      { q: "Can the removed data be recovered?", a: "No. The metadata block is not copied into the output file." },
      { q: "Does the image quality drop?", a: "JPG is re-encoded at high quality, PNG and WebP stay lossless." },
      { q: "Is my photo uploaded?", a: "No, stripping happens locally." },
    ],
  },
  "ocr-gambar": {
    title: "OCR Images to Editable Text",
    description:
      "Read the text inside a photo or screenshot and get editable text back, Indonesian and English supported. Free, no upload.",
    h1: "OCR image to text",
    body: [
      "Screenshots, photographed pages, and receipts hold text you cannot copy. This OCR tool reads the image and returns editable text, with language models for Indonesian and English.",
      "Recognition runs in your browser using a WASM OCR engine, so the image is never sent to a server. Clear, straight, well-lit images give the best accuracy.",
    ],
    faq: [
      { q: "Which languages are supported?", a: "Indonesian, English, or both together. Pick the language before running OCR." },
      { q: "How accurate is it?", a: "Very good on clean screenshots, lower on blurry photos or handwriting." },
      { q: "Is my image uploaded?", a: "No, the OCR model runs locally in your browser." },
    ],
  },
  "lindungi-pdf": {
    title: "Password Protect a PDF",
    description:
      "Lock a PDF with an open password and optional owner permissions. Only people with the password can open it. Free, no upload.",
    h1: "Protect a PDF with a password",
    body: [
      "Some documents should not open without permission. This tool encrypts the PDF with an open password and lets you set owner permissions for printing, copying, and editing.",
      "Choose at least one password, four characters minimum. Encryption is applied in your browser, so neither the document nor the password ever reaches a server.",
    ],
    faq: [
      { q: "What is the difference between open and owner password?", a: "The open password is required to view the file. The owner password controls permissions but does not block opening." },
      { q: "Can I remove the password later?", a: "Yes, with the Unlock PDF tool as long as you have the file and permission to modify it." },
      { q: "Is the file uploaded?", a: "No, encryption happens locally." },
    ],
  },
  "grayscale-pdf": {
    title: "Convert a PDF to Grayscale",
    description:
      "Turn the whole PDF gray to save color ink when printing. Free, no upload, processed in your browser.",
    h1: "Convert PDF to grayscale",
    body: [
      "Printing a color PDF in black and white on a color printer still burns color ink in some drivers. This tool converts every page to grayscale first, so the print job is honestly monochrome.",
      "Text stays sharp, images lose color but keep contrast. Processed in your browser, no upload.",
    ],
    faq: [
      { q: "Are the images still visible?", a: "Yes, images keep their brightness and contrast, only the color is removed." },
      { q: "Can I go back to color?", a: "No, conversion is permanent. Keep the original if you might need color later." },
      { q: "Is the file uploaded?", a: "No, conversion is local." },
    ],
  },
  "heic-ke-pdf": {
    title: "Convert iPhone HEIC Photos to PDF",
    description:
      "HEIC photos straight into a clean PDF, one photo per page, orientation fixed. Free, no upload, processed in your browser.",
    h1: "Convert HEIC to PDF",
    body: [
      "Send iPhone photos as a single document instead of a folder of HEIC files nobody can open. This tool decodes HEIC, applies EXIF orientation, and puts each photo on its own PDF page.",
      "Page size follows A4, Letter, or the photo itself. Decoding and PDF building happen in your browser, personal photos never leave the device.",
    ],
    faq: [
      { q: "Can I combine several photos?", a: "Yes, add multiple HEIC files and the list order becomes the page order." },
      { q: "Will the photos be upright?", a: "Yes, EXIF orientation is applied before rendering." },
      { q: "Is my photo uploaded?", a: "No, everything runs locally." },
    ],
  },
  "svg-ke-pdf": {
    title: "Convert SVG Vector Files to PDF",
    description:
      "A vector SVG becomes a PDF that stays sharp when zoomed or printed. Free, no upload, processed in your browser.",
    h1: "Convert SVG to PDF",
    body: [
      "Logos, diagrams, and icons are usually built as SVG. Turning them into a PDF keeps them vector, which means no pixelation at any zoom level or print size.",
      "Page size follows the SVG or your own width and height. Rendered in your browser, so client artwork is never uploaded.",
    ],
    faq: [
      { q: "Does the PDF stay vector?", a: "Yes, paths and text are embedded as vectors, not rasterized." },
      { q: "Can I set the page size?", a: "Yes, leave it at 0 for the SVG's own size or enter explicit dimensions." },
      { q: "Is my file uploaded?", a: "No, rendering is local." },
    ],
  },
};
