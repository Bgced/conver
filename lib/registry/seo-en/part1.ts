// language: TypeScript, file: lib/registry/seo-en/part1.ts, runtime: server + client.
// Teks SEO Inggris bagian 1: Atur PDF (gabung, pecah, hapus/ambil halaman, urut, putar,
// crop, nomor halaman, watermark, metadata, flatten, kompres, buka kunci).
import type { SeoText } from "../types";

export const PART1: Record<string, SeoText> = {
  "gabung-pdf": {
    title: "Merge PDF in One Click, Free",
    description:
      "Combine several PDF files into one document. Arrange the order first, then download the result. Free and safe, processed in your browser with no upload.",
    h1: "Merge PDF files into one document",
    body: [
      "Got a pile of PDFs that has to become a single file? This tool joins two or more PDFs into one tidy document. The output follows the order of the files you pick, so pages land exactly where you want them. Handy for combining monthly invoices, team reports, or proposal attachments. Everything runs in your browser and is never uploaded to a server.",
      "Once merged, download the result as one PDF. Each page keeps its original size, text, and images. No software to install, no account to create, no watermark at all. It is free and fast, even for dozens of files at once.",
    ],
    faq: [
      { q: "Is my PDF uploaded to a server?", a: "No. Everything runs in your browser, so the file is never sent anywhere." },
      { q: "How many files do I need at minimum?", a: "At least 2 files. The output order follows the list you arrange before pressing merge." },
      { q: "Is it free?", a: "Yes, free without a limit. Conversions run on your device, so no server cost is involved." },
    ],
  },
  "pecah-pdf": {
    title: "Split a PDF into Several Files",
    description:
      "Split one PDF into separate files using the page ranges you type. Results download right away. Free, and processed in your browser.",
    h1: "Split PDF into several files",
    body: [
      "One PDF, several parts? This tool cuts a PDF by the page ranges you define. You can make many chunks at once, for example pages 1-5 as file A and pages 6-10 as file B. Every chunk downloads immediately and is processed in your browser with no upload.",
      "Splitting is useful when a document has to be shared section by section: one chapter per person, or one invoice per client. The result stays a proper PDF, and the rest of the document is untouched.",
    ],
    faq: [
      { q: "Is my file uploaded?", a: "No. The split happens in your browser, the file is never sent to a server." },
      { q: "How do I write the ranges?", a: "Write comma separated ranges, e.g. 1-5, 6-10. Each range becomes its own PDF file." },
      { q: "Is it free?", a: "Yes, free and unlimited because everything runs locally in your browser." },
    ],
  },
  "hapus-halaman": {
    title: "Delete PDF Pages Without Fuss",
    description:
      "Remove specific pages from a PDF, such as blank pages or a wrong cover. Type the numbers, process, then download. Free in your browser.",
    h1: "Delete pages from a PDF",
    body: [
      "Want to drop pages you don't need, like a wrong cover or blank pages at the end? This tool removes the exact pages you name. Type the page numbers separated by commas or as ranges, then process. The PDF is never uploaded, it all runs in your browser.",
      "The result is a new PDF without those pages while everything else stays intact. Perfect for tidying a document before sending it, or stripping ads, blank pages, and irrelevant sections from a downloaded PDF.",
    ],
    faq: [
      { q: "Is my file uploaded to a server?", a: "No. Removing pages happens entirely in your browser." },
      { q: "Can I delete many pages at once?", a: "Yes. Type the numbers separated by commas, e.g. 3,7 or a range like 2-5." },
      { q: "Do I get a new file?", a: "Yes, you get a new PDF without those pages and the rest is unchanged." },
    ],
  },
  "ambil-halaman": {
    title: "Extract Specific Pages from a PDF",
    description:
      "Pull the pages you want out of a PDF and save them as a new file. Type the numbers, the rest is dropped, the result downloads instantly. Free.",
    h1: "Extract specific pages from a PDF",
    body: [
      "Sometimes you only need a few pages out of a long PDF. This tool extracts the pages you pick and saves them as a separate PDF. Type the page numbers, everything else is dropped. Processed in your browser, never uploaded.",
      "Great for making a small PDF from part of a long document: one contract page, or one data page from a report to discuss with the team. Download it right away, no extra software needed.",
    ],
    faq: [
      { q: "Is my file uploaded?", a: "No. Extraction happens in your browser without any upload." },
      { q: "Can I pick pages that are far apart, like 3 and 15?", a: "Yes. Type them comma separated, e.g. 3,15, and both go into one new PDF." },
      { q: "Is it free?", a: "Yes, free and processed entirely in your browser." },
    ],
  },
  "urutkan-halaman": {
    title: "Reorder PDF Pages Freely",
    description:
      "Arrange PDF pages however you like. Move, swap, or rebuild the order before downloading. Free, no upload, processed right in your browser.",
    h1: "Reorder PDF pages",
    body: [
      "Pages out of order? This tool lets you rebuild the sequence any way you want. Type the new order in the field, for example 3,1,2, then process. Download the PDF with the order already fixed.",
      "Everything runs in your browser, the file is never uploaded. Useful before printing or sending a document, like rearranging appendix pages or fixing a scan whose pages ended up shuffled.",
    ],
    faq: [
      { q: "Is my file uploaded?", a: "No. Reordering happens in your browser." },
      { q: "How do I write the new order?", a: "Type page numbers separated by commas, each number only once, e.g. 3,1,2." },
      { q: "Is it free?", a: "Yes, free and processed entirely in your browser." },
    ],
  },
  "putar-pdf": {
    title: "Rotate PDF Pages Clockwise",
    description:
      "Turn every page of a PDF clockwise by 90, 180, or 270 degrees. Fix sideways scans in seconds. Free, no upload, processed in your browser.",
    h1: "Rotate a PDF",
    body: [
      "A scan that came out sideways? This tool rotates every page of the PDF clockwise by the angle you choose. Pick 90, 180, or 270 degrees and the whole document turns at once.",
      "The rotation is written into the PDF itself, so it stays correct in any viewer, printer, or phone. Free, no account, and the file never leaves your browser.",
    ],
    faq: [
      { q: "Can I rotate only some pages?", a: "This tool rotates all pages with the same angle. To handle a single page, split it first, rotate, then merge back." },
      { q: "Is the file uploaded?", a: "No. Processing happens in your browser." },
      { q: "Is it free?", a: "Yes, free and unlimited." },
    ],
  },
  "crop-pdf": {
    title: "Crop PDF Margins on Every Side",
    description:
      "Trim the edges of a PDF by a percentage on each side. Remove scan borders and empty margins. Free, no upload, processed in your browser.",
    h1: "Crop a PDF",
    body: [
      "Scans often carry a black border or a wide empty margin. This tool trims the PDF from each side using a percentage of the page width or height, so you can set left, top, right, and bottom independently.",
      "Cropping keeps the original resolution and text, it only changes the visible page area. Files are processed in your browser and never uploaded to a server.",
    ],
    faq: [
      { q: "What does the percentage mean?", a: "Each value is a percentage of the page width or height. 5 means five percent of that dimension is cut away." },
      { q: "Is the text quality affected?", a: "No. Cropping only changes the page box, the content stays identical." },
      { q: "Is my file uploaded?", a: "No, everything runs locally in your browser." },
    ],
  },
  "nomor-halaman": {
    title: "Add Page Numbers to a PDF",
    description:
      "Stamp page numbers at the bottom of every page, with the starting number and text format you choose. Free, no upload, done in your browser.",
    h1: "Add page numbers to a PDF",
    body: [
      "Numbering a document by hand is tedious. This tool adds a page number to the bottom of every page, starting from the number you set, so an appendix can start at 1 even if the main report ends at 40.",
      "You can also change the text format: \"Page {n}\" becomes \"Page 1\", \"Page 2\", and so on. The whole PDF is processed in your browser, nothing is uploaded.",
    ],
    faq: [
      { q: "Can numbering start from a specific number?", a: "Yes. Set the start number, and the first page gets that number." },
      { q: "Can I use my own format?", a: "Yes. Put {n} anywhere in the text and it is replaced with the page number." },
      { q: "Is the file uploaded?", a: "No. The PDF stays in your browser." },
    ],
  },
  "watermark-pdf": {
    title: "Add a Diagonal Watermark to a PDF",
    description:
      "Stamp diagonal text such as DRAFT or CONFIDENTIAL across every page, with adjustable angle and opacity. Free, processed in your browser.",
    h1: "Add a watermark to a PDF",
    body: [
      "Mark a document before it leaves your desk. This tool stamps diagonal text across every page, with the wording, angle, and opacity you choose. DRAFT, RAHASIA, CONFIDENTIAL, or a client name.",
      "Because the watermark is drawn into the page, it survives printing and re-sharing. Rendered locally in your browser, so a confidential draft never leaves your device.",
    ],
    faq: [
      { q: "Can I change the angle?", a: "Yes. The angle field accepts anything from -90 to 90 degrees, -45 gives the classic diagonal." },
      { q: "Is the watermark removable?", a: "It is drawn into the page content, so it is not a simple layer you can switch off." },
      { q: "Is my file uploaded?", a: "No, all processing happens in your browser." },
    ],
  },
  "metadata-pdf": {
    title: "Edit PDF Title, Author, and Keywords",
    description:
      "Change the title, author, subject, and keywords shown in file properties. Clean up metadata before sharing. Free, no upload, in your browser.",
    h1: "Edit PDF metadata",
    body: [
      "Every PDF carries a properties block with title, author, subject, and keywords, and that block is often wrong or reveals more than you want. This tool lets you rewrite it in seconds.",
      "Fill only the fields you care about; empty fields stay empty. The file is rewritten in your browser, so internal documents never get uploaded.",
    ],
    faq: [
      { q: "What can I edit?", a: "Title, author, subject, and keywords. They appear in the reader's document properties." },
      { q: "Does it change the content?", a: "No. Only the metadata block is rewritten, pages and text stay the same." },
      { q: "Is the file uploaded?", a: "No, the PDF is processed in your browser." },
    ],
  },
  "flatten-pdf": {
    title: "Flatten PDF Forms Permanently",
    description:
      "Bake form fields into the page so nobody can edit them again. Free, no upload, handled in your browser.",
    h1: "Flatten a PDF",
    body: [
      "A filled form is still editable, and one accidental keystroke can wipe an answer. Flattening bakes every field into the page content, so the document looks and behaves like a plain PDF.",
      "Use it before sending signed forms, invoices, or applications. The file is processed locally in your browser and never uploaded.",
    ],
    faq: [
      { q: "Can I still edit the fields afterwards?", a: "No. Flattening turns the field values into page content, so they are final." },
      { q: "Does flattening reduce file size?", a: "Sometimes slightly, since the form layer is dropped. It depends on the original file." },
      { q: "Is the file uploaded?", a: "No, everything runs in your browser." },
    ],
  },
  "kompres-pdf": {
    title: "Compress a PDF Without Uploading It",
    description:
      "Re-save a PDF with object streams to trim overhead. Results depend on the file, no dramatic promises. Free, processed in your browser.",
    h1: "Compress a PDF",
    body: [
      "Large PDFs often carry redundant objects and uncompressed streams. This tool rewrites the file using object streams, which can shrink the overhead a lot without touching the visible content.",
      "How much you save depends on the source file: a PDF exported from a heavy tool shrinks nicely, a file that is already optimized barely changes. No dramatic promises, and your file never leaves the browser.",
    ],
    faq: [
      { q: "Will the file always get smaller?", a: "No. Object streams remove structural overhead. Already optimized files may stay nearly the same." },
      { q: "Does the image quality drop?", a: "Not with this tool. Images are not re-encoded, only the PDF structure is rewritten." },
      { q: "Is the file uploaded?", a: "No. Compression runs locally in your browser." },
    ],
  },
  "buka-kunci-pdf": {
    title: "Unlock a PDF You Own",
    description:
      "Remove the editing lock (owner password) from a PDF you own so it can be changed again. Free, no upload, processed in your browser.",
    h1: "Unlock a PDF",
    body: [
      "PDFs from banks, schools, or online forms often come with an owner password that blocks editing, copying, or printing. This tool removes that restriction on a file you have the right to modify.",
      "The page content is untouched, only the permission flag is cleared. Everything happens in your browser, so the document is never sent anywhere.",
    ],
    faq: [
      { q: "Do I need the password?", a: "No. The owner password locks permissions, not opening. If the file needs a password to open, this tool cannot help." },
      { q: "Can I use this on any PDF?", a: "Only on documents you own or are allowed to modify." },
      { q: "Is the file uploaded?", a: "No, the whole process runs in your browser." },
    ],
  },
};
