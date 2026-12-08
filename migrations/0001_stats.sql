-- language: SQL, file: migrations/0001_stats.sql, target: Cloudflare D1.
-- Penghitung konversi global: satu baris per perangkat anonim (ID lokal "IKP-XXXX-XXXX").
-- Nggak ada nama file, nggak ada isi dokumen, cuma jumlah file yang selesai dikonversi.
CREATE TABLE IF NOT EXISTS converters (
  device_id  TEXT PRIMARY KEY,
  files      INTEGER NOT NULL DEFAULT 0,
  first_seen TEXT NOT NULL,
  last_seen  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_converters_last_seen ON converters (last_seen);
