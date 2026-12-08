// language: TypeScript, file: lib/registry/seo-en/part3.ts, runtime: server + client.
// Teks SEO Inggris bagian 3: dokumen/teks, image tools (kompres, resize, JPG/PNG, SVG).
import type { SeoText } from "../types";

export const PART3: Record<string, SeoText> = {
  "pdf-ke-teks": {
    title: "Extract Text from a PDF",
    description:
      "Pull all the text out of a PDF into a plain .txt file, page by page. Free, no upload, processed in your browser.",
    h1: "Convert PDF to text",
    body: [
      "Need the words without the layout? This tool reads every page and writes the text into a clean .txt file, with page breaks kept as markers so you can still navigate.",
      "Works on PDFs that contain a text layer. Files are read in your browser and never uploaded.",
    ],
    faq: [
      { q: "Does it work on scanned PDFs?", a: "No. Scanned pages are images. Use the OCR image tool first to get a text layer." },
      { q: "Is the page order kept?", a: "Yes, the text follows the page order." },
      { q: "Is the file uploaded?", a: "No, extraction is local to your browser." },
    ],
  },
  "pdf-ke-html": {
    title: "Convert PDF to HTML",
    description:
      "Turn each PDF page into an HTML section while keeping text in its original position. Free, no upload, processed in your browser.",
    h1: "Convert PDF to HTML",
    body: [
      "This tool builds an HTML document where each page is a section and every text fragment is absolutely positioned to match the PDF layout, so the visual structure survives.",
      "It is a good starting point for publishing a document on the web or for scraping layout data. Generated in your browser, nothing is uploaded.",
    ],
    faq: [
      { q: "Is the HTML responsive?", a: "No, it mirrors the fixed PDF layout. For a fluid page you would rewrite the markup." },
      { q: "Are images included?", a: "This tool focuses on the text layer. Images are not embedded." },
      { q: "Is the file uploaded?", a: "No, conversion happens locally." },
    ],
  },
  "pdf-ke-word": {
    title: "Convert PDF to Word (DOCX)",
    description:
      "PDF text comes out as an editable .docx document you can open in Word, Pages, or Google Docs. Free, no upload.",
    h1: "Convert PDF to Word",
    body: [
      "Instead of retyping a PDF, extract it into a real .docx. Text, headings, and paragraph breaks are rebuilt as editable content, so you can continue writing in Word.",
      "Best results come from digital PDFs, not scans. Conversion runs in your browser, so the document never leaves your device.",
    ],
    faq: [
      { q: "Will the layout be identical?", a: "Text and paragraphs are preserved, but complex layouts may need manual adjustment in Word." },
      { q: "Does it work on scanned PDFs?", a: "No, a scan has no text layer. OCR it first." },
      { q: "Is the file uploaded?", a: "No, everything runs in your browser." },
    ],
  },
  "html-ke-pdf": {
    title: "Convert HTML to PDF",
    description:
      "Render an HTML file into an A4 PDF with text, tables, and formatting intact. Free, no upload, processed in your browser.",
    h1: "Convert HTML to PDF",
    body: [
      "Paste or open an HTML file and render it into a clean A4 PDF. Headings, lists, tables, and inline styles are preserved, which makes it handy for invoices generated as HTML.",
      "Rendering happens in your browser with the page's own engine, so no external service ever sees the content. Long pages continue automatically onto the next sheet.",
    ],
    faq: [
      { q: "Are external images loaded?", a: "Images with absolute URLs can load if the network allows it. Inline or local assets are safest." },
      { q: "Is JavaScript executed?", a: "No. The HTML is rendered as static markup." },
      { q: "Is my file uploaded?", a: "No, rendering is local." },
    ],
  },
  "markdown-ke-pdf": {
    title: "Convert Markdown to a Neat PDF",
    description:
      "A .md file rendered with headings, lists, code blocks, and quotes into a tidy PDF. Free, no upload, processed in your browser.",
    h1: "Convert Markdown to PDF",
    body: [
      "Documentation, notes, and README files are usually written in Markdown. This tool renders headings, lists, code blocks, tables, and quotes into a clean printable PDF.",
      "It reads the file locally and renders it in your browser, so internal documentation stays internal.",
    ],
    faq: [
      { q: "Which Markdown features are supported?", a: "Headings, bold/italic, lists, links, tables, code blocks, and blockquotes." },
      { q: "Can I paste text instead?", a: "Yes, the text mode accepts raw Markdown." },
      { q: "Is the file uploaded?", a: "No, rendering happens in your browser." },
    ],
  },
  "teks-ke-pdf": {
    title: "Convert Plain Text to PDF",
    description:
      "A plain .txt file becomes a tidy A4 PDF with monospaced text and page breaks. Free, no upload, processed in your browser.",
    h1: "Convert text to PDF",
    body: [
      "Paste text or open a .txt file, and the tool lays it out on A4 pages with a monospace font that keeps indentation intact: logs, config files, and raw notes all look right.",
      "No upload, no account. The PDF is generated in your browser.",
    ],
    faq: [
      { q: "Is line wrapping preserved?", a: "Yes, long lines wrap inside the page margin so nothing gets cut." },
      { q: "Can I paste text directly?", a: "Yes, use the text mode and paste your content." },
      { q: "Is it free?", a: "Yes, free without a limit." },
    ],
  },
  "word-ke-pdf": {
    title: "Convert Word DOCX to PDF",
    description:
      "A .docx document with paragraphs, lists, and tables becomes a PDF. Free, no upload, processed in your browser.",
    h1: "Convert Word to PDF",
    body: [
      "Send a document that opens the same way everywhere. This tool reads the .docx structure, keeping headings, paragraphs, lists, and tables, then lays it out on A4 pages.",
      "Legacy .doc files are not supported, save them as .docx first. The document is processed locally, never uploaded.",
    ],
    faq: [
      { q: "Does it support old .doc files?", a: "No. Open the file in Word, save as .docx, then convert." },
      { q: "Are images in the document kept?", a: "Text and tables are the focus. Embedded images are not rendered." },
      { q: "Is the file uploaded?", a: "No, everything runs in your browser." },
    ],
  },
  "kompres-gambar": {
    title: "Compress JPG, PNG, and WebP Images",
    description:
      "Shrink photos by re-encoding them with the quality you choose. Free, no upload, processed in your browser.",
    h1: "Compress an image",
    body: [
      "Large photos slow down websites and fill up inboxes. This tool re-encodes JPG, PNG, or WebP at the quality level you control, trading a little detail for a much smaller file.",
      "A quality slider shows the effect directly; 70-85 is usually indistinguishable on screen. Compression runs in your browser, the original never leaves your device.",
    ],
    faq: [
      { q: "What quality should I use?", a: "80-85 for general use, 60-70 when file size matters more than fine detail." },
      { q: "Can I batch several images?", a: "Yes, add multiple files and download the results as a ZIP." },
      { q: "Is the file uploaded?", a: "No, compression is local." },
    ],
  },
  "ubah-ukuran-gambar": {
    title: "Resize Images Without Stretching",
    description:
      "Set a new width and the height follows the original ratio, so nothing is distorted. Free, no upload, processed in your browser.",
    h1: "Resize an image",
    body: [
      "Resize by width and the aspect ratio is kept automatically, so faces and logos never stretch. Ideal for fitting photos to a website, an email header, or a print size.",
      "The image is re-encoded at the new size in your browser, and the original file stays untouched on your device.",
    ],
    faq: [
      { q: "Can I set both width and height?", a: "You set the width; the height follows the original ratio to avoid distortion." },
      { q: "Which formats are supported?", a: "JPG, PNG, and WebP." },
      { q: "Is my image uploaded?", a: "No, resizing happens locally." },
    ],
  },
  "jpg-ke-png": {
    title: "Convert JPG to PNG",
    description:
      "Re-encode a JPG into lossless PNG, useful when a tool refuses JPG input. Free, no upload, processed in your browser.",
    h1: "Convert JPG to PNG",
    body: [
      "Some apps and print shops only accept PNG. This tool re-encodes your JPG into PNG, so the pixels stay exactly the same while the format changes.",
      "Note that converting a JPG to PNG does not restore lost detail, it simply stops any further lossy compression. Everything happens in your browser.",
    ],
    faq: [
      { q: "Will the file get smaller?", a: "Usually bigger, since PNG is lossless. The benefit is compatibility and no further quality loss." },
      { q: "Can I batch convert?", a: "Yes, add several JPGs and download them as a ZIP." },
      { q: "Is the file uploaded?", a: "No, conversion is local." },
    ],
  },
  "png-ke-jpg": {
    title: "Convert PNG to JPG",
    description:
      "PNG to JPG with a white background where transparency was, ready for any platform. Free, no upload, processed in your browser.",
    h1: "Convert PNG to JPG",
    body: [
      "JPG is the safest format for uploads, forms, and old software. This tool converts PNG to JPG and fills transparent pixels with white, so the result looks the same as a printed page.",
      "Pick the quality you want, then download. Conversion runs locally in your browser.",
    ],
    faq: [
      { q: "What happens to transparency?", a: "Transparent pixels become white, because JPG has no alpha channel." },
      { q: "Can I control the quality?", a: "Yes, the quality slider sets the JPG compression level." },
      { q: "Is the file uploaded?", a: "No, everything is local." },
    ],
  },
  "svg-ke-raster": {
    title: "Convert SVG to PNG or JPG",
    description:
      "Render an SVG to a raster image in the browser, at the size you set, with transparency kept for PNG. Free, no upload.",
    h1: "Convert SVG to PNG or JPG",
    body: [
      "SVG is perfect for logos and icons, but some platforms only accept raster images. This tool renders the SVG at the width and height you specify, then exports PNG (with transparency) or JPG.",
      "Set the size high enough for print, 3000px wide is a typical print-quality target. Rendering happens in your browser.",
    ],
    faq: [
      { q: "Can I set a custom size?", a: "Yes, set the page width and height. Leaving height at 0 keeps the original ratio." },
      { q: "Does PNG keep transparency?", a: "Yes. Choose JPG if you need a solid white background instead." },
      { q: "Is the file uploaded?", a: "No, rendering is local." },
    ],
  },
};
