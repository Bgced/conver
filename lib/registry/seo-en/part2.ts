// language: TypeScript, file: lib/registry/seo-en/part2.ts, runtime: server + client.
// Teks SEO Inggris bagian 2: PDF ke gambar, gambar/data ke PDF, dan konversi Excel.
import type { SeoText } from "../types";

export const PART2: Record<string, SeoText> = {
  "pdf-ke-jpg": {
    title: "Convert PDF Pages to JPG Images",
    description:
      "Turn every PDF page into a high quality JPG. Pick the resolution, download the images one by one or as a ZIP. Free, processed in your browser.",
    h1: "Convert PDF to JPG",
    body: [
      "Need a PDF page as a picture for a slide, a chat, or a website? This tool renders each page into a JPG at the resolution you pick: standard, high, or super.",
      "Wide documents get landscape output automatically, and multiple pages come out as separate files you can download individually or as one ZIP. Rendering happens in your browser, the PDF is never uploaded.",
    ],
    faq: [
      { q: "What resolution should I pick?", a: "2x is a good default for screens and printing. Use 3x when you need to zoom in on fine detail." },
      { q: "Can I get all pages at once?", a: "Yes. Every page becomes its own JPG, and you can grab the whole set as a ZIP." },
      { q: "Is the PDF uploaded?", a: "No. Rendering runs locally in your browser." },
    ],
  },
  "pdf-ke-png": {
    title: "Convert PDF Pages to PNG",
    description:
      "Every PDF page becomes a lossless PNG at the resolution you choose. Free, no upload, rendered in your browser.",
    h1: "Convert PDF to PNG",
    body: [
      "PNG keeps text edges and diagrams crisp, which makes it the better choice for screenshots of documents, charts, and anything with sharp lines. This tool renders each page to PNG at standard, high, or super resolution.",
      "All pages come out as separate files, ready to download as a ZIP. No upload, everything is rendered inside your browser.",
    ],
    faq: [
      { q: "Why PNG instead of JPG?", a: "PNG is lossless, so text and lines stay sharp. JPG is better for photos with smooth gradients." },
      { q: "Can I choose the size?", a: "Yes, pick 1x, 2x, or 3x. Higher means more pixels per page." },
      { q: "Is the file uploaded?", a: "No, rendering happens in your browser." },
    ],
  },
  "pdf-ke-webp": {
    title: "Convert PDF Pages to WebP",
    description:
      "PDF pages become WebP images, smaller than PNG for the same visual quality. Free, no upload, rendered in your browser.",
    h1: "Convert PDF to WebP",
    body: [
      "WebP gives you smaller files than PNG while keeping sharp text, which is ideal for putting document pages on a website without slowing it down.",
      "Each page is rendered separately at the resolution you choose. Files are produced in your browser and never uploaded to a server.",
    ],
    faq: [
      { q: "Is WebP supported everywhere?", a: "All modern browsers support it. Very old software might need JPG or PNG instead." },
      { q: "Can I pick the resolution?", a: "Yes, 1x, 2x, or 3x." },
      { q: "Is the PDF uploaded?", a: "No, all rendering is local." },
    ],
  },
  "jpg-ke-pdf": {
    title: "Convert JPG Images to PDF",
    description:
      "Turn JPG photos into a PDF with the page size following the image. Free, no upload, processed in your browser.",
    h1: "Convert JPG to PDF",
    body: [
      "A single photo, a scanned page, a screenshot: JPG files become a proper PDF in one step. Choose the page size and margin, and the tool handles orientation automatically for wide photos.",
      "The image keeps its original quality, it is only wrapped into a PDF page. Everything runs locally, no upload.",
    ],
    faq: [
      { q: "Can I combine several JPGs?", a: "Yes, add multiple files and the order in the list becomes the page order." },
      { q: "What page size should I pick?", a: "A4 for printing, Letter for US paper, or original to keep the image size." },
      { q: "Is the file uploaded?", a: "No, conversion happens in your browser." },
    ],
  },
  "png-ke-pdf": {
    title: "Convert PNG to PDF",
    description:
      "Turn PNG images, including transparent ones, into a PDF. Free, no upload, processed in your browser.",
    h1: "Convert PNG to PDF",
    body: [
      "PNG is great for screenshots and graphics with transparency, and this tool turns those files into a PDF without losing detail. Transparent areas are composited on white so the result prints predictably.",
      "Pick the page size and margin, add several images if you want a multi-page document, and download the PDF. Processed in your browser, never uploaded.",
    ],
    faq: [
      { q: "What happens to transparency?", a: "Transparent pixels become white, which is what a printed page looks like." },
      { q: "Can I use several PNGs?", a: "Yes. Each file becomes a page in the order you list them." },
      { q: "Is the file uploaded?", a: "No, everything runs in your browser." },
    ],
  },
  "webp-ke-pdf": {
    title: "Convert WebP Images to PDF",
    description:
      "Turn WebP images into a PDF, re-encoded to PNG first so nothing is lost. Free, no upload, processed in your browser.",
    h1: "Convert WebP to PDF",
    body: [
      "WebP files downloaded from the web are not accepted by many office tools. This tool decodes them, re-encodes to PNG, and places each image on a PDF page.",
      "Page size and margins are up to you, and multiple images become a multi-page PDF. Processed locally, no upload.",
    ],
    faq: [
      { q: "Does the quality drop?", a: "No. WebP is decoded to PNG before being placed in the PDF, so there is no extra lossy step." },
      { q: "Can I add several images?", a: "Yes, each one becomes its own page." },
      { q: "Is the file uploaded?", a: "No, conversion runs in your browser." },
    ],
  },
  "gambar-ke-pdf": {
    title: "Combine JPG, PNG, and WebP into One PDF",
    description:
      "Several JPG, PNG, or WebP files merged into a single PDF, in list order. Free, no upload, processed in your browser.",
    h1: "Convert images to PDF",
    body: [
      "A set of photos becomes one document. Add JPG, PNG, or WebP files, arrange the order, and the tool builds a PDF with one image per page.",
      "Page size follows A4, Letter, or the original image, and wide photos get landscape pages automatically. No upload, everything runs in your browser.",
    ],
    faq: [
      { q: "Can I mix formats?", a: "Yes. JPG, PNG, and WebP can be combined in the same job." },
      { q: "How do I change the page order?", a: "Use the arrow buttons next to each file to move it up or down before converting." },
      { q: "Is the file uploaded?", a: "No, the PDF is built in your browser." },
    ],
  },
  "csv-ke-pdf": {
    title: "Convert CSV Tables to PDF",
    description:
      "Render a CSV table as a proper table inside a PDF, ready for printing or sharing. Free, no upload, processed in your browser.",
    h1: "Convert CSV to PDF",
    body: [
      "CSV is easy for machines and awkward for people. This tool reads the file, detects the header row, and renders the rows as a clean table inside a PDF.",
      "Long tables continue across pages, and wide tables get a smaller font so columns stay readable. Everything is parsed and rendered in your browser, the data is never uploaded.",
    ],
    faq: [
      { q: "Is my data uploaded?", a: "No. The CSV is parsed locally, the server never sees the rows." },
      { q: "What if the file has no header?", a: "The first row is treated as the header. Add one if the output looks off." },
      { q: "Can I convert Excel instead?", a: "Yes, there is a separate Excel to PDF tool that keeps every sheet." },
    ],
  },
  "json-ke-pdf": {
    title: "Convert JSON to a Readable PDF",
    description:
      "Prettify JSON, then print it to a PDF that is easy to read and share. Free, no upload, processed in your browser.",
    h1: "Convert JSON to PDF",
    body: [
      "Raw JSON is hard to review on screen. This tool prettifies the structure with proper indentation, then renders it into an A4 PDF with a monospace font that keeps keys and values aligned.",
      "Perfect for attaching an API response to a report or printing a config for review. The data stays in your browser, nothing is uploaded.",
    ],
    faq: [
      { q: "Is my JSON uploaded?", a: "No, it is parsed and rendered in your browser." },
      { q: "Does it validate the JSON?", a: "It has to be valid JSON to be prettified. Invalid input shows an error." },
      { q: "Is it free?", a: "Yes, free and unlimited." },
    ],
  },
  "excel-ke-pdf": {
    title: "Convert Excel Workbooks to PDF",
    description:
      "Render every Excel sheet as a table inside a PDF. Free, no upload, processed in your browser.",
    h1: "Convert Excel to PDF",
    body: [
      "Spreadsheets are meant for editing, PDFs are meant for sending. This tool reads the workbook and renders each sheet as a table, with a page break when a sheet runs long.",
      "Sheet names are kept as headings so the reader knows which table they are looking at. Your workbook is read and rendered locally, never uploaded.",
    ],
    faq: [
      { q: "Are all sheets included?", a: "Yes, each sheet becomes its own section in the PDF." },
      { q: "What about formulas?", a: "Rendered values are used, formulas themselves are not printed as text." },
      { q: "Is the file uploaded?", a: "No, the workbook is processed in your browser." },
    ],
  },
  "pdf-ke-excel": {
    title: "Convert PDF Tables to Excel",
    description:
      "Each PDF page becomes an Excel sheet, text tokens become columns. Free, no upload, processed in your browser.",
    h1: "Convert PDF to Excel",
    body: [
      "When a PDF holds table-like data, this tool extracts the text tokens per page and lays them out as columns in an Excel workbook. Each PDF page becomes its own sheet.",
      "It works best on documents with clear columns, like invoices or reports exported to PDF. Extraction happens in your browser, the file is never uploaded.",
    ],
    faq: [
      { q: "Will the columns be perfect?", a: "It depends on the PDF. Clean, evenly spaced tables convert best; complex layouts need manual cleanup." },
      { q: "Is it scanned PDF support?", a: "No. Scanned pages have no text layer. Run OCR first, then convert." },
      { q: "Is the file uploaded?", a: "No, extraction happens locally." },
    ],
  },
  "csv-ke-json": {
    title: "Convert CSV to JSON",
    description:
      "Each CSV row becomes one JSON object, ready to paste into code or an API. Free, no upload, processed in your browser.",
    h1: "Convert CSV to JSON",
    body: [
      "Turn a spreadsheet export into structured data. The first row becomes the keys, every following row becomes an object, and numbers are detected automatically.",
      "Copy the output or download it as a .json file. The CSV is parsed in your browser, so internal data never leaves your device.",
    ],
    faq: [
      { q: "How are numbers handled?", a: "Values that look numeric are written as numbers, everything else stays a string." },
      { q: "What if my CSV uses semicolons?", a: "The delimiter is detected automatically, including semicolons and tabs." },
      { q: "Is my data uploaded?", a: "No, parsing is fully local." },
    ],
  },
  "json-ke-csv": {
    title: "Convert JSON Arrays to CSV",
    description:
      "An array of JSON objects becomes a CSV table with a header row. Free, no upload, processed in your browser.",
    h1: "Convert JSON to CSV",
    body: [
      "Paste an array of objects and get a CSV that opens cleanly in Excel or Google Sheets. Keys become the header, nested values are flattened with dot notation.",
      "Values containing commas or quotes are escaped properly, so the table never breaks. Everything runs in your browser.",
    ],
    faq: [
      { q: "What input shape is supported?", a: "An array of objects. A single object is wrapped into a one-row table." },
      { q: "How are nested objects handled?", a: "They are flattened into dotted keys such as address.city." },
      { q: "Is my data uploaded?", a: "No, conversion happens locally." },
    ],
  },
  "csv-ke-xlsx": {
    title: "Convert CSV to a Real Excel File",
    description:
      "A CSV becomes a genuine .xlsx workbook with proper cell types, not just renamed text. Free, no upload, processed in your browser.",
    h1: "Convert CSV to Excel",
    body: [
      "Renaming a .csv to .xlsx does not make it an Excel file. This tool builds a real workbook, mapping numbers to numeric cells and the rest to text, so Excel formulas and sorting work right away.",
      "The workbook is generated in your browser, so the data never leaves your device.",
    ],
    faq: [
      { q: "Are numbers stored as numbers?", a: "Yes, numeric-looking values become numeric cells, so SUM and sorting work." },
      { q: "Can I add more sheets?", a: "This tool produces one sheet from one CSV. Convert several files and merge them in Excel." },
      { q: "Is my file uploaded?", a: "No, the workbook is built locally." },
    ],
  },
  "xlsx-ke-csv": {
    title: "Convert Excel Sheets to CSV",
    description:
      "Export every sheet of a workbook as its own CSV file, ready for scripts and imports. Free, no upload, processed in your browser.",
    h1: "Convert Excel to CSV",
    body: [
      "CSV is the lingua franca of data imports. This tool reads the workbook and exports each sheet as a separate .csv file, named after the sheet.",
      "Formulas are replaced by their values, which is exactly what an import needs. The workbook is processed locally in your browser.",
    ],
    faq: [
      { q: "Do I get one file per sheet?", a: "Yes, each sheet is exported as its own CSV." },
      { q: "Are formulas exported?", a: "No, the computed values are exported instead." },
      { q: "Is my file uploaded?", a: "No, everything runs in your browser." },
    ],
  },
};
