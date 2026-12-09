// language: TypeScript, file: lib/registry/seo-en/part5.ts, runtime: server + client.
// Teks SEO Inggris bagian 5: AVIF, semua-ke-PDF, PPT/PSD/RAW/CAD, WebP dua arah,
// Excel<->JSON, dan scan dokumen.
import type { SeoText } from "../types";

export const PART5: Record<string, SeoText> = {
  "avif-ke-jpg": {
    title: "Convert AVIF to JPG",
    description:
      "AVIF images that many apps still reject, converted to a widely supported JPG. Free, no upload, processed in your browser.",
    h1: "Convert AVIF to JPG",
    body: [
      "AVIF is efficient but plenty of apps, forms, and older editors cannot open it. This tool decodes AVIF in your browser and exports a JPG that works everywhere.",
      "You control the quality, and transparency is composited on white. Nothing is uploaded, so the original stays on your device.",
    ],
    faq: [
      { q: "Does the quality drop?", a: "AVIF is already compressed, so a high JPG quality setting keeps it close to the original." },
      { q: "What about transparency?", a: "JPG has no alpha channel, transparent areas become white." },
      { q: "Is the file uploaded?", a: "No, decoding is local." },
    ],
  },
  "avif-ke-png": {
    title: "Convert AVIF to PNG",
    description:
      "AVIF to lossless PNG, good for design work and screenshots where detail matters. Free, no upload, processed in your browser.",
    h1: "Convert AVIF to PNG",
    body: [
      "When you need AVIF content in a lossless, universally editable format, PNG is the answer. This tool decodes the AVIF and re-encodes it to PNG without further quality loss.",
      "Transparency is preserved. The file grows, but nothing else changes. Decoding happens in your browser.",
    ],
    faq: [
      { q: "Why is the PNG so much bigger?", a: "PNG is lossless, so it stores full pixel data instead of a compressed approximation." },
      { q: "Is transparency kept?", a: "Yes, the alpha channel survives." },
      { q: "Is my file uploaded?", a: "No, everything is local." },
    ],
  },
  "semua-ke-pdf": {
    title: "Convert PDF, Photos, Word, and Excel into One PDF",
    description:
      "PDF, images, Word, Markdown, HTML, and Excel all merged into a single PDF in list order. Free, no upload, in your browser.",
    h1: "Convert everything to PDF",
    body: [
      "One document, many sources: this tool accepts PDFs, photos, DOCX, Markdown, HTML, and Excel files, converts each one, and merges the results into a single PDF in the order you list them.",
      "Useful for assembling a submission pack from mixed files, or turning a folder of references into one readable document. Processed locally, nothing uploaded.",
    ],
    faq: [
      { q: "Can I mix different file types?", a: "Yes. Each file is converted on its own, then everything is merged in list order." },
      { q: "How do I change the order?", a: "Use the up and down arrows before converting." },
      { q: "Is my data uploaded?", a: "No, every conversion runs in your browser." },
    ],
  },
  "ppt-ke-pdf": {
    title: "Convert PowerPoint to PDF",
    description:
      "A .pptx deck rendered slide by slide into a PDF that opens everywhere. Free, no upload, processed in your browser.",
    h1: "Convert PPT to PDF",
    body: [
      "Send a deck that cannot break its layout. This tool reads the .pptx package, renders each slide, and places them into a PDF in presentation order.",
      "Handy for sharing slides with people who do not have PowerPoint, or for archiving a deck as a fixed document. Processed in your browser, never uploaded.",
    ],
    faq: [
      { q: "Are animations kept?", a: "No, a PDF is static. Each slide is rendered as a single frame." },
      { q: "Does it support old .ppt files?", a: "No, save as .pptx first." },
      { q: "Is the file uploaded?", a: "No, rendering is local." },
    ],
  },
  "psd-ke-jpg": {
    title: "Convert PSD to JPG",
    description:
      "A Photoshop .psd flattened into a JPG using the composite preview. Free, no upload, processed in your browser.",
    h1: "Convert PSD to JPG",
    body: [
      "Opening a PSD needs Photoshop, but most people just need the flattened image. This tool reads the PSD, takes the composite preview, and exports it as a JPG.",
      "Layer edits are not applied individually, the stored composite is used. Parsing runs in your browser, so design files never leave your device.",
    ],
    faq: [
      { q: "Are all layers flattened?", a: "Yes, the composite preview stored in the file becomes the final image." },
      { q: "Can I keep transparency?", a: "This tool outputs JPG on a white background. Use PNG output for transparency if needed." },
      { q: "Is the file uploaded?", a: "No, parsing is local." },
    ],
  },
  "raw-ke-jpg": {
    title: "Extract JPG from Camera RAW Files",
    description:
      "Pull the embedded JPEG preview out of a camera RAW file, fast and without a full render. Free, no upload.",
    h1: "Convert RAW to JPG",
    body: [
      "RAW files from cameras embed a full-size JPEG preview. This tool extracts that preview directly, which is much faster than a full RAW develop and gives you the camera's own rendering.",
      "Perfect for quick proofs and sharing. The file is parsed in your browser, no upload.",
    ],
    faq: [
      { q: "Is this a full RAW development?", a: "No, it extracts the embedded JPEG preview. For full control over exposure, use a dedicated RAW editor." },
      { q: "Which RAW formats work?", a: "Formats that embed a JPEG preview, which covers most Canon, Nikon, Sony, and Fuji files." },
      { q: "Is my file uploaded?", a: "No, parsing is local." },
    ],
  },
  "cad-ke-png": {
    title: "Convert CAD DXF Drawings to PNG",
    description:
      "AutoCAD DXF technical drawings rendered into a sharp PNG, ready to paste into a report. Free, no upload.",
    h1: "Convert CAD to PNG",
    body: [
      "DXF is a text-based CAD format that most people cannot open. This tool parses the geometry, draws it on a canvas, and exports a PNG with clean lines at the resolution you set.",
      "Good for putting technical drawings into a document or sending a preview to a client. Parsed and rendered in your browser.",
    ],
    faq: [
      { q: "Are colors kept?", a: "Layer colors are rendered where present, otherwise a dark line on a light background is used." },
      { q: "Can I export SVG?", a: "This tool outputs PNG. PNG keeps lines crisp at the resolution you choose." },
      { q: "Is my file uploaded?", a: "No, everything is local." },
    ],
  },
  "jpg-ke-webp": {
    title: "Convert JPG to WebP",
    description:
      "Re-encode a JPG into WebP, usually smaller with similar quality. Free, no upload, processed in your browser.",
    h1: "Convert JPG to WebP",
    body: [
      "A quick way to cut image weight for a website: convert JPG to WebP and set the quality you are comfortable with. Most images shrink by a quarter without a visible difference.",
      "The conversion runs in your browser, so nothing is uploaded.",
    ],
    faq: [
      { q: "Will it look different?", a: "At quality 80-85 the difference is usually invisible on screen." },
      { q: "Can I convert several files?", a: "Yes, add multiple JPGs and download the ZIP." },
      { q: "Is my file uploaded?", a: "No, it is local." },
    ],
  },
  "png-ke-webp": {
    title: "Convert PNG to WebP",
    description:
      "PNG to WebP with transparency kept intact, smaller files for the web. Free, no upload, processed in your browser.",
    h1: "Convert PNG to WebP",
    body: [
      "PNG keeps transparency but can be heavy. WebP keeps the alpha channel while producing noticeably smaller files, which is why it is the standard choice for web graphics.",
      "Quality is up to you; transparency is unaffected by the slider. Conversion happens in your browser.",
    ],
    faq: [
      { q: "Is transparency preserved?", a: "Yes, the alpha channel is kept." },
      { q: "Which is smaller?", a: "WebP is usually 30-50% smaller than PNG for the same visible quality." },
      { q: "Is my file uploaded?", a: "No, conversion is local." },
    ],
  },
  "webp-ke-jpg": {
    title: "Convert WebP to JPG",
    description:
      "WebP to JPG for apps that only accept JPG, with transparent areas turned white. Free, no upload, in your browser.",
    h1: "Convert WebP to JPG",
    body: [
      "WebP images from the web are often rejected by forms, email clients, and older software. This tool converts them to JPG, compositing transparency on white so the result looks correct.",
      "Choose the quality and download. Conversion is local to your browser.",
    ],
    faq: [
      { q: "What happens to transparent pixels?", a: "They become white, because JPG has no alpha channel." },
      { q: "Can I batch several WebP files?", a: "Yes, the results come out as a ZIP." },
      { q: "Is my file uploaded?", a: "No, everything is local." },
    ],
  },
  "webp-ke-png": {
    title: "Convert WebP to PNG",
    description:
      "WebP to lossless PNG with transparency preserved, ready for any editor. Free, no upload, processed in your browser.",
    h1: "Convert WebP to PNG",
    body: [
      "PNG opens in every design tool and keeps transparency. This tool decodes WebP and re-encodes to PNG losslessly, so nothing is lost beyond what WebP already discarded.",
      "File size grows, compatibility improves. Decoding happens in your browser.",
    ],
    faq: [
      { q: "Is the image lossless now?", a: "The PNG itself is lossless. It cannot restore detail WebP already removed." },
      { q: "Is transparency kept?", a: "Yes, the alpha channel is preserved." },
      { q: "Is my file uploaded?", a: "No, conversion is local." },
    ],
  },
  "xlsx-ke-json": {
    title: "Convert Excel Sheets to JSON",
    description:
      "Each .xlsx sheet becomes a JSON structure, a map from sheet name to rows. Free, no upload, processed in your browser.",
    h1: "Convert Excel to JSON",
    body: [
      "Spreadsheet data and JSON are two different worlds. This tool reads the workbook and writes JSON where each sheet name maps to an array of row objects, header row as keys.",
      "Ready to paste into an app, a script, or an API request. Parsed in your browser, nothing uploaded.",
    ],
    faq: [
      { q: "How are rows structured?", a: "The header row provides the keys, each following row becomes one object." },
      { q: "Are all sheets included?", a: "Yes, keyed by sheet name." },
      { q: "Is the file uploaded?", a: "No, parsing is local." },
    ],
  },
  "json-ke-xlsx": {
    title: "Convert JSON to Excel",
    description:
      "An array of JSON objects becomes a real .xlsx workbook, with sheets from a keyed object. Free, no upload.",
    h1: "Convert JSON to Excel",
    body: [
      "Turn API output into a spreadsheet your team can filter and sort. The tool reads the array, collects all keys as columns, and writes a proper .xlsx workbook.",
      "If the JSON is an object of arrays keyed by name, each key becomes its own sheet. Numbers are stored as numeric cells. Generated in your browser.",
    ],
    faq: [
      { q: "What JSON shape is supported?", a: "An array of objects, or an object whose keys each hold an array of objects." },
      { q: "Are numbers written as numbers?", a: "Yes, numeric strings are converted to numeric cells so formulas work." },
      { q: "Is my data uploaded?", a: "No, conversion is local." },
    ],
  },
  "scan-dokumen": {
    title: "Scan a Document with Your Camera",
    description:
      "Photograph a document: original size and ratio kept, background outside the paper turned white, preview before download. Free, no upload, on your device.",
    h1: "Scan a document",
    body: [
      "No scanner nearby? Use the camera or a gallery photo: this tool detects the paper, turns the table and shadows outside it pure white, and keeps the text sharp. The size and ratio of the file you drop are NOT changed — no crop, so nothing gets cut off. Whiteboard photos work too: the board and glare are flattened to clean white. Before downloading, the result shows up as a preview (page 1, 2, ...) with a scan-line effect.",
      "Multiple pages are supported, each photo becomes a page. The PDF uses A4 pages (landscape for wide photos) with the full image fitted inside a thin margin, so nothing is cropped when opened or printed. Everything runs in your browser, so a signed contract never leaves your phone.",
    ],
    faq: [
      { q: "What makes a good scan?", a: "Shoot flat, fill the frame with the paper, and use even lighting without shadows." },
      { q: "Can I scan several pages?", a: "Yes, add photos one by one and each becomes a page in the PDF." },
      { q: "Is my document uploaded?", a: "No, processing is entirely local." },
    ],
  },
};
