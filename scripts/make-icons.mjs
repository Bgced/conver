// language: JavaScript, file: make-icons.mjs, runtime: node (one-shot build script).
// Sumber tunggal ikon brand: kotak kuningan #e0a526 + border ink #14130f + monogram "i".
// Output: public/favicon.ico (16/32/48 PNG-in-ICO), favicon.svg, apple-icon.png,
// icon-192.png, icon-512.png. Jalankan: node make-icons.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const SRC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="16" fill="#e0a526"/>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="none" stroke="#14130f" stroke-width="4"/>
  <circle cx="32" cy="20" r="6.6" fill="#14130f"/>
  <rect x="24.4" y="30" width="15.2" height="23.5" rx="4" fill="#14130f"/>
</svg>`;

const svg = Buffer.from(SRC);

async function png(size) {
  return sharp(svg, { density: 384 })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Bangun file .ico (ICONDIR + PNG entry). Browser modern + Windows Vista+
 *  baca PNG-in-ICO; nggak perlu encode BMP/DIB manual. */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = icon
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, data } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2); // palette
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // planes
    e.writeUInt16LE(32, 6); // bpp
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

const sizes = [16, 32, 48];
const icoParts = [];
for (const size of sizes) icoParts.push({ size, data: await png(size) });

writeFileSync("public/favicon.ico", buildIco(icoParts));
writeFileSync("public/favicon.svg", SRC);
writeFileSync("public/apple-icon.png", await png(180));
writeFileSync("public/icon-192.png", await png(192));
writeFileSync("public/icon-512.png", await png(512));

console.log("icons written");
