// language: TypeScript, file: lib/registry/seo-texts.ts, runtime: server + client.
// Teks SEO 68 tool iLikePDF (40 legacy + 10 Fase 1 + 7 tool tambahan + 10 tool baru + scan dokumen). SATU sumber buat <title>,
// meta description, H1, konten body, dan FAQPage JSON-LD. Bahasa Indonesia santai,
// tanpa merek di title (template nambah '| iLikePDF').
import type { SeoText } from "./types";

export const SEO: Record<string, SeoText> = {
  "gabung-pdf": {
    title: "Gabung PDF dalam Sekali Klik, Gratis",
    description: "Gabung banyak file PDF jadi satu dokumen. Atur urutan filenya dulu, lalu download hasilnya. Gratis, aman, karena diproses di browser kamu tanpa upload.",
    h1: "Gabung PDF Jadi Satu Dokumen",
    body: [
      "Punya segudang PDF yang harus jadi satu file? Tool ini menggabungkan dua atau lebih file PDF jadi satu dokumen rapi. Urutan hasilnya ngikutin daftar file yang kamu pilih, jadi halaman urutnya persis kayak yang kamu mau. Cocok buat nggabungin invoice bulanan, laporan tim, atau lampiran proposal. File diproses langsung di browser kamu, nggak pernah diunggah ke server.",
      "Setelah digabung, kamu tinggal download hasilnya jadi satu file PDF. Format asli tiap halaman tetap terjaga, mulai dari ukuran, teks, sampai gambar. Nggak perlu instal software, nggak perlu bikin akun, nggak ada watermark sama sekali. Semuanya gratis dan cepat, bahkan buat nggabungin puluhan file sekaligus.",
    ],
    faq: [
      { q: "Apakah file PDF saya diunggah ke server?", a: "Nggak. File diproses sepenuhnya di browser kamu, jadi tidak pernah dikirim ke server mana pun." },
      { q: "Berapa minimal file yang bisa digabung?", a: "Minimal 2 file. Urutan hasilnya ngikutin daftar file yang kamu pilih sebelum tombol gabung ditekan." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas. Konversi berjalan di browser, jadi nggak ada server yang dipakai dan nggak ada biaya." },
    ],
  },
  "pecah-pdf": {
    title: "Pecah PDF Jadi Beberapa File",
    description: "Pecah satu file PDF jadi beberapa file terpisah berdasarkan rentang halaman yang kamu pilih. Hasilnya langsung di-download. Gratis dan diproses di browser.",
    h1: "Pecah PDF Jadi Beberapa File",
    body: [
      "Satu file PDF isinya campuran dan mau dipecah per bagian? Tool ini memotong PDF berdasarkan rentang halaman yang kamu tentukan. Kamu bisa bikin banyak potongan sekaligus, misalnya halaman 1 sampai 5 jadi file A dan halaman 6 sampai 10 jadi file B. Semua potongan langsung bisa didownload, diproses di browser kamu tanpa upload ke server.",
      "Pecah PDF berguna banget kalau kamu harus distribusi dokumen per bagian, misalnya tiap bab laporan dikirim ke orang yang berbeda atau invoice dipisah per klien. Hasilnya tetap PDF utuh dan rapi, sedangkan bagian lainnya nggak berubah sama sekali. Biar arsip kamu jadi lebih tertata.",
    ],
    faq: [
      { q: "Apakah file saya diunggah?", a: "Nggak. Pemotongan terjadi di browser kamu, file tidak pernah dikirim ke server." },
      { q: "Bagaimana cara nulis rentang halamannya?", a: "Tulis pasangan rentang dipisah koma, misalnya 1-5, 6-10. Tiap pasangan jadi satu file PDF terpisah." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena semuanya diproses lokal di browser." },
    ],
  },
  "hapus-halaman": {
    title: "Hapus Halaman PDF Tanpa Repot",
    description: "Hapus halaman tertentu dari file PDF, misalnya halaman kosong atau sampul yang keliru. Ketik nomornya, proses, lalu download hasilnya. Gratis di browser kamu.",
    h1: "Hapus Halaman dari PDF",
    body: [
      "Mau buang halaman yang nggak perlu dari PDF, misalnya cover yang keliru atau halaman kosong di akhir? Tool ini memungkinkan kamu menghapus halaman tertentu dengan spesifik. Cukup ketik nomor halaman yang mau dihapus, dipisah koma atau rentang, lalu proses. File PDF nggak diunggah ke server, semua berjalan di browser kamu.",
      "Hasilnya adalah PDF baru tanpa halaman yang sudah dibuang, sedangkan sisanya tetap utuh. Cocok buat merapikan dokumen sebelum dikirim atau buang iklan, halaman kosong, dan bagian yang nggak relevan dari PDF hasil unduhan. Biar dokumen yang dikirim ke penerima lebih bersih dan profesional.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Penghapusan halaman dilakukan sepenuhnya di browser kamu." },
      { q: "Bisa hapus banyak halaman sekaligus?", a: "Bisa. Ketik nomornya dipisah koma, misalnya 3,7 atau rentang seperti 2-5." },
      { q: "Apakah hasilnya jadi file baru?", a: "Ya, kamu dapat PDF baru yang sudah tanpa halaman tersebut, dan sisanya tidak berubah." },
    ],
  },
  "ambil-halaman": {
    title: "Ambil Halaman Tertentu dari PDF",
    description: "Ambil halaman tertentu dari file PDF dan simpan jadi file PDF baru. Ketik nomornya, sisanya dibuang, hasilnya langsung di-download. Gratis di browser kamu.",
    h1: "Ambil Halaman Tertentu dari PDF",
    body: [
      "Kadang yang kamu butuhkan cuma beberapa halaman dari satu PDF. Tool ini mengekstrak halaman pilihanmu dan menyimpannya sebagai file PDF baru yang terpisah. Ketik nomor halaman yang kamu mau, sisanya otomatis dibuang. Semua diproses di browser, file nggak pernah diunggah ke server.",
      "Sangat berguna kalau kamu perlu bikin PDF kecil dari bagian tertentu dokumen panjang, misalnya ambil satu halaman kontrak atau satu halaman data dari laporan buat dibahas tim. Hasilnya langsung bisa di-download tanpa software tambahan. Pas buat alur kerja yang cepat tiap hari.",
    ],
    faq: [
      { q: "Apakah file saya diunggah?", a: "Nggak. Ekstraksi halaman terjadi di browser kamu tanpa upload ke server." },
      { q: "Bisa ambil halaman yang jauh-jauhan, misal 3 dan 15?", a: "Bisa. Ketik nomornya dipisah koma, misal 3,15, dan semuanya masuk ke satu file PDF baru." },
      { q: "Apakah gratis?", a: "Ya, gratis dan diproses sepenuhnya di browser." },
    ],
  },
  "urutkan-halaman": {
    title: "Atur Urutan Halaman PDF Bebas",
    description: "Atur urutan halaman PDF sesukamu. Pindahkan, tukar, atau susun ulang halaman sebelum di-download. Gratis, tanpa upload, dan diproses langsung di browser kamu.",
    h1: "Atur Urutan Halaman PDF",
    body: [
      "Halaman di PDF kamu urutannya salah atau belum bener? Tool ini memungkinkan kamu menyusun ulang urutan halaman sesuka kamu. Kamu tinggal tulis urutan nomor barunya di kolom urutan, misalnya 3,1,2, terus proses. Setelah puas, download PDF dengan urutan yang sudah dirapikan.",
      "Semua proses terjadi di browser kamu, file nggak diunggah ke server. Fitur ini cocok buat merapikan dokumen sebelum dicetak atau dikirim, misalnya menyusun ulang halaman lampiran atau membetulkan hasil scan yang urutannya kelewat.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Pengurutan halaman diproses sepenuhnya di browser kamu." },
      { q: "Bagaimana cara nulis urutan barunya?", a: "Tulis nomor halaman dipisah koma, misalnya 3,1,2. Tiap nomor cuma boleh muncul sekali supaya hasilnya valid." },
      { q: "Apakah gratis?", a: "Ya, sepenuhnya gratis dan tanpa batas penggunaan." },
    ],
  },
  "putar-pdf": {
    title: "Putar PDF 90 atau 180 Derajat",
    description: "Putar semua halaman PDF searah jarum jam. Pilih sudut 90, 180, atau 270 derajat lalu download. Gratis di browser kamu.",
    h1: "Putar PDF Bebas Sudut",
    body: [
      "PDF yang miring, kebalik, atau orientasinya beda dari yang biasa? Tool ini memutar semua halaman PDF kamu searah jarum jam. Kamu tinggal pilih sudut putarannya di dropdown, tersedia 90, 180, atau 270 derajat, lalu proses. Cocok buat benerin hasil scan yang miring atau orientasi yang salah.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Setelah diputar, download hasilnya dan orientasinya udah bener. Nggak perlu software PDF mahal atau plugin tambahan, cukup buka tool ini dan selesai dalam hitungan detik.",
    ],
    faq: [
      { q: "Apakah file saya diunggah?", a: "Nggak. Rotasi diproses di browser kamu tanpa upload ke server mana pun." },
      { q: "Sudut putarannya berapa aja?", a: "Ada tiga pilihan: 90, 180, dan 270 derajat, semuanya searah jarum jam dan berlaku buat semua halaman." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua konversi berjalan di browser tanpa biaya." },
    ],
  },
  "crop-pdf": {
    title: "Crop PDF, Potong Wilayah Halaman",
    description: "Crop PDF dengan pangkas tiap sisi dalam persen, kiri, atas, kanan, bawah. Gratis dan aman diproses di browser.",
    h1: "Crop PDF: Potong Area Halaman",
    body: [
      "Mau pangkas tepi PDF, misalnya buang margin kosong di sekeliling dokumen? Tool ini memangkas tiap sisi halaman: kiri, atas, kanan, dan bawah. Tiap sisi kamu tentuin sendiri dalam persen dari lebar dan tinggi halaman, dari 0 sampai 45 persen. Satu setting berlaku buat semua halaman.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Hasilnya PDF baru yang lebih rapat tanpa tepian yang nggak perlu. Berguna buat merapikan hasil scan, motong bagian yang nggak relevan, atau pas in dokumen sebelum dicetak.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Crop diproses sepenuhnya di browser kamu." },
      { q: "Berapa persen maksimal tiap sisi?", a: "Tiap sisi bisa dipangkas sampai 45 persen dari lebar atau tinggi halaman." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena diproses lokal di browser." },
    ],
  },
  "nomor-halaman": {
    title: "Tambah Nomor Halaman ke PDF",
    description: "Tambah nomor halaman ke PDF di bawah tiap halaman. Atur nomor awal dan teksnya bebas pakai {n}.",
    h1: "Tambah Nomor Halaman ke PDF",
    body: [
      "Dokumen tanpa nomor halaman itu ribet, terutama kalau isinya banyak. Tool ini nambahin nomor halaman di bawah tiap halaman PDF kamu. Kamu bisa tentuin mulai dari nomor berapa, misalnya langsung mulai dari 5 kalau halamannya bukan bagian awal dokumen.",
      "Teks nomornya juga bisa kamu tulis sendiri pakai pola {n}, misalnya Halaman {n} atau {n} dari 20, jadi hasilnya bebas sesuai gaya dokumenmu. Semuanya diproses di browser kamu, file nggak diunggah ke server. Cocok buat skripsi, laporan kerja, dan dokumen resmi.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Penomoran halaman diproses sepenuhnya di browser kamu." },
      { q: "Bisa ganti teks nomornya?", a: "Bisa. Kamu tulis pola teksnya sendiri, dan {n} bakal diganti nomor halamannya tiap halaman." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua proses berjalan di browser tanpa biaya." },
    ],
  },
  "watermark-pdf": {
    title: "Tambah Watermark ke PDF Gratis",
    description: "Tambah watermark teks ke semua halaman PDF. Atur sudut putarannya dan seberapa transparan. Gratis di browser.",
    h1: "Tambah Watermark ke PDF",
    body: [
      "Watermark bikin dokumen kamu lebih aman dari penyalahgunaan dan keliatan profesional. Tool ini nambahin watermark teks ke semua halaman PDF, misalnya DRAF, RAHASIA, atau nama tim kamu. Kamu bebas nulis teksnya apa aja di kolom yang tersedia.",
      "Selain teksnya, kamu bisa atur sudut putarannya biar nempel diagonal dan opasitasnya biar nggak nutupin konten dokumen. Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat nandain dokumen sebelum final sebelum dibagikan ke banyak orang.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Watermark ditambahkan sepenuhnya di browser kamu." },
      { q: "Watermarknya cuma teks?", a: "Ya, teks bebas yang kamu tulis sendiri, plus aturan sudut putar dan opasitas biar pas sama dokemennya." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua proses berjalan di browser tanpa biaya dan tanpa upload." },
    ],
  },
  "metadata-pdf": {
    title: "Edit Metadata PDF: Judul, Penulis",
    description: "Edit metadata PDF seperti judul, penulis, subjek, dan kata kunci. Simpan lalu download. Gratis di browser.",
    h1: "Edit Metadata PDF",
    body: [
      "Metadata PDF nyimpen informasi tersembunyi kayak judul dokumen, penulis, subjek, kata kunci, dan pembuatnya. Kadang info itu salah, kosong, atau malah memuat data yang nggak mau kamu sebar. Tool ini memungkinkan kamu lihat dan edit metadata langsung di browser tanpa software tambahan.",
      "Setelah disimpan, metadata baru masuk ke file PDF dan langsung bisa di-download. Berguna buat mastiin dokumen rapi, konsisten branding, atau hapus informasi yang nggak relevan sebelum dokumen dibagikan ke banyak orang. Semua diproses di browser kamu. Sekali edit, info yang tampil di file ikut berubah.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Metadata dibaca dan diedit sepenuhnya di browser kamu." },
      { q: "Metadata apa aja yang bisa diedit?", a: "Judul, penulis, subjek, dan kata kunci bisa diperbarui sesuai kebutuhan dokumen kamu." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena diproses lokal di browser." },
    ],
  },
  "flatten-pdf": {
    title: "Flatten PDF, Kunci Isian Form",
    description: "Flatten PDF supaya form dan isian berubah jadi konten tetap. Nggak ada yang bisa edit lagi setelah kamu download. Gratis dan diproses di browser.",
    h1: "Flatten PDF Biar Nggak Bisa Diubah",
    body: [
      "Flatten PDF ngediain elemen interaktif kayak form isian, checkbox, dan tanda tangan jadi konten statis. Setelah di-flatten, orang lain nggak bisa lagi ngisi ulang atau ngedit isian di dokumen itu. Cocok buat kontrak, formulir yang udah dikirim, atau invoice yang udah final.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Hasilnya PDF dengan isian yang terkunci dan tinggal download. Catatannya, setelah di-flatten teks nggak bisa lagi dipilih atau disalin kayak biasa, jadi pastikan isinya udah bener sebelum di-flatten. Biar penerima dokumen cuma bisa lihat, bukan ubah.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Flatten dilakukan sepenuhnya di browser kamu." },
      { q: "Apa gunanya flatten?", a: "Bikin isian form dan tanda tangan jadi permanen, jadi penerima dokumen nggak bisa mengubah isi yang udah terisi." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua proses berjalan di browser tanpa biaya." },
    ],
  },
  "kompres-pdf": {
    title: "Kompres PDF Jadi Lebih Kecil",
    description: "Kompres ukuran file PDF biar lebih ringan buat dikirim atau diunggah. Prosesnya otomatis, tanpa atur apa pun.",
    h1: "Kompres PDF Tanpa Rugi Kualitas",
    body: [
      "File PDF yang gede itu merepotkan, susah dikirim lewat email, makan storage, dan lama dibuka. Tool ini ngekompres PDF kamu secara otomatis dengan nyimpan ulang isi dokumennya lebih rapat. Nggak ada tombol yang harus kamu atur, tinggal proses dan tunggu sebentar.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat ringkas PDF sebelum dikirim via email, diunggah ke website, atau diarsip biar hemat storage. Sebagian besar dokumen turun ukurannya, dan hasilnya tetap enak dibaca.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Kompresi diproses sepenuhnya di browser kamu." },
      { q: "Kualitasnya masih bagus?", a: "Isi teks dan gambarnya tetap ada. Besar penurunan ukurannya tergantung isi dokumen kamu masing-masing." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena semua konversi jalan lokal di browser." },
    ],
  },
  "buka-kunci-pdf": {
    title: "Buka Kunci PDF yang Terbatas",
    description: "Buka batasan PDF supaya bisa dicetak, disalin, dan diedit lagi. Diproses di browser kamu tanpa upload ke server mana pun. Gratis tanpa biaya sama sekali.",
    h1: "Buka Kunci PDF Terbatas",
    body: [
      "Kadang kamu punya PDF yang dibatasi, misalnya nggak bisa dicetak, disalin, atau diedit. Tool ini membuka batasan itu supaya kamu bisa pakai dokumen kembali sesuai kebutuhan. Prosesnya cepat dan jalan langsung di browser kamu, file nggak pernah diunggah ke server mana pun.",
      "Penting: pakai tool ini cuma buat file yang emang punya kamu atau ada izinnya. Ini buat ngebuka batasan edit dan print, bukan buat melewatin password kalau file kamu lupa sandinya. Hasilnya tinggal didownload setelah proses selesai. Batasan yang dibuka antara lain cetak, salin, dan edit.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Pembukaan batasan PDF diproses sepenuhnya di browser kamu." },
      { q: "Kalau PDF-nya ada password login-nya?", a: "Tool ini buat ngebuka batasan cetak dan salin, bukan password. Kalau file nya ada password, kamu harus masukin dulu lewat pembuka PDF." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena diproses lokal di browser." },
    ],
  },
  "pdf-ke-jpg": {
    title: "PDF ke JPG, Halaman jadi Gambar",
    description: "Tiap halaman PDF jadi file JPG. Atur resolusi gambarnya dulu, lalu download semua hasilnya sekaligus. Gratis dan aman karena diproses di browser tanpa upload.",
    h1: "Ubah PDF ke JPG",
    body: [
      "Kadang kamu butuh isi PDF dalam bentuk gambar, misalnya buat diunggah ke sosial media, ditempel di slide, atau diarsip visual. Tool ini ngediain tiap halaman PDF jadi file JPG terpisah. Kamu bisa atur resolusi gambarnya dulu sebelum proses, biar hasilnya pas sesuai kebutuhanmu.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Hasilnya JPG per halaman yang tinggal di-download sekaligus. Cocok buat ambil visual dari PDF, bikin thumbnail, atau simpan halaman PDF sebagai gambar buat berbagai keperluan. Semua halamannya keproses dalam satu kali jalan.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi PDF ke JPG dilakukan sepenuhnya di browser kamu." },
      { q: "Semua halaman bisa jadi JPG sekaligus?", a: "Bisa. Tiap halaman di-export jadi JPG terpisah dan semua hasilnya bisa langsung di-download." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "pdf-ke-png": {
    title: "PDF ke PNG, Gambar Kualitas Penuh",
    description: "Tiap halaman PDF jadi file PNG yang tajam dan mendukung transparansi. Atur resolusinya dulu, lalu download hasilnya. Gratis di browser tanpa upload.",
    h1: "Ubah PDF ke PNG",
    body: [
      "PNG itu format gambar tanpa kompresi lossy, jadi detail teks dan garis tetap tajam, plus mendukung transparansi. Tool ini ngediain tiap halaman PDF jadi file PNG terpisah. Kamu bisa atur resolusi outputnya biar cocok buat desain, cetak, atau keperluan lain.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Hasilnya PNG per halaman yang tinggal di-download. Berguna buat ambil elemen visual dari PDF, bikin aset buat desain, atau simpan halaman PDF jadi gambar kualitas tinggi. Detail garis dan teksnya tetap tajam di hasil PNG.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi PDF ke PNG dilakukan sepenuhnya di browser kamu." },
      { q: "PNG atau JPG yang lebih bagus?", a: "PNG lebih tajam buat teks dan garis karena tanpa kompresi lossy, tapi filenya agak besar dari JPG." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "pdf-ke-webp": {
    title: "PDF ke WebP, Hasil Lebih Ringan",
    description: "Tiap halaman PDF jadi file WebP yang 20 sampai 30 persen lebih kecil dari JPG. Atur resolusinya, lalu download. Gratis di browser tanpa upload.",
    h1: "Ubah PDF ke WebP",
    body: [
      "WebP itu format gambar modern yang jauh lebih efisien dari JPG dan PNG, plus bisa transparan. Tool ini ngediain tiap halaman PDF jadi file WebP yang ringan, cocok buat website yang butuh loading cepat. Resolusi outputnya bisa kamu atur dulu.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Hasilnya WebP per halaman yang tinggal di-download. Pas banget buat percepat loading halaman web atau simpan halaman PDF jadi gambar yang hemat kuota. Buat web, makin kecil gambarnya makin cepat halamannya kebuka.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi PDF ke WebP dilakukan sepenuhnya di browser kamu." },
      { q: "Apa kelebihan WebP?", a: "WebP biasanya 20 sampai 30 persen lebih kecil dari JPG dengan kualitas setara, dan dukung transparansi kayak PNG." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "jpg-ke-pdf": {
    title: "JPG ke PDF, Foto jadi Dokumen",
    description: "Ubah JPG ke PDF langsung di browser kamu. Gabung beberapa foto sekaligus dan urutannya bebas. Gratis tanpa upload.",
    h1: "Ubah JPG ke PDF",
    body: [
      "Punya foto JPG yang harus dikirim jadi satu dokumen? Tool ini mengubah gambar JPG kamu jadi file PDF. Bisa satu file, bisa banyak file sekaligus, dan hasilnya langsung jadi satu dokumen berisi tiap gambar di halamannya. Urutan halaman ngikutin daftar file yang kamu pilih.",
      "Ukuran halaman PDF-nya otomatis ngikutin ukuran gambarnya, jadi nggak ada yang kepotong. Semua diproses di browser kamu, file nggak diunggah ke server. Nggak ada watermark, nggak ada kompresi yang bikin buram, hasilnya cocok buat diunggah atau dicetak.",
    ],
    faq: [
      { q: "Apakah foto saya diunggah ke server?", a: "Tidak. Konversi diproses sepenuhnya di browser kamu." },
      { q: "Banyak foto bisa jadi satu PDF?", a: "Bisa. Pilih banyak file sekaligus, tiap foto jadi satu halaman, urutannya sesuai daftar pilihan kamu." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena semua proses berjalan di browser." },
    ],
  },
  "png-ke-pdf": {
    title: "PNG ke PDF, Gambar jadi PDF",
    description: "Ubah PNG ke PDF dengan cepat. Gambar transparan pun aman diproses jadi PDF. Gratis, langsung di browser kamu.",
    h1: "Ubah PNG ke PDF",
    body: [
      "Gambar PNG biasa dipakai buat logo, screenshot, atau ilustrasi yang kualitasnya wajib jaga. Tool ini mengubahnya jadi file PDF tanpa proses yang ribet. Pilih file PNG kamu, proses, terus download hasilnya. Bisa juga dipilih banyak file sekaligus jadi satu PDF berisi banyak halaman.",
      "Elemen transparan di PNG juga tetap aman dan nggak bikin halaman rusak. Semua diproses di browser kamu, file nggak diunggah ke server. Hasilnya cocok buat laporan, presentasi, atau arsip yang harus dikumpulin dalam satu format.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi diproses sepenuhnya di browser kamu." },
      { q: "PNG yang transparan jadi apa di PDF?", a: "Elemen transparannya tetap utuh pas dirender ke halaman PDF." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua proses berjalan di browser tanpa biaya dan tanpa watermark." },
    ],
  },
  "webp-ke-pdf": {
    title: "WebP ke PDF, Gambar jadi Dokumen",
    description: "Ubah WebP ke PDF gampang banget. Di browser kamu, nggak ada upload ke server, nggak ada watermark. Gratis selamanya.",
    h1: "Ubah WebP ke PDF",
    body: [
      "WebP lagi populer buat website karena ukurannya kecil, tapi banyak tempat yang cuma mau terima PDF. Tool ini mengubah gambar WebP kamu jadi file PDF. Bisa dipilih banyak file sekaligus, tiap gambar jadi satu halaman, urutannya sesuai daftar file.",
      "Gambar WebP di-re-encode dulu biar aman masuk ke dalam PDF, hasilnya tetap tajam. Semua diproses di browser kamu, file nggak pernah diunggah ke server. Cocok buat ngumpulin aset gambar jadi satu dokumen buat dikirim ke klien atau diarsip.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File diproses sepenuhnya di browser kamu." },
      { q: "Apa itu file WebP?", a: "Format gambar modern dari Google yang lebih kecil dari PNG atau JPG. Banyak browser yang udah mendukungnya." },
      { q: "Apakah gratis?", a: "Ya, gratis selamanya karena semua konversi jalan lokal di browser." },
    ],
  },
  "gambar-ke-pdf": {
    title: "Gabung Gambar ke PDF Sekaligus",
    description: "Gabung banyak gambar jadi satu PDF di browser kamu. JPG, PNG, dan WebP bisa langsung masuk. Gratis tanpa upload.",
    h1: "Gabung Gambar jadi Satu PDF",
    body: [
      "Punya deretan foto atau screenshot yang harus jadi satu dokumen? Tool ini menggabungkan beberapa gambar jadi satu file PDF, urut sesuai daftar file yang kamu pilih. Format yang didukung JPG, PNG, dan WebP, jadi nggak perlu konversi dulu satu-satu.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Tiap gambar jadi satu halaman PDF, hasilnya langsung siap dikirim atau dicetak. Cocok buat ngumpulin bukti transaksi, foto dokumentasi, atau materi presentasi dalam satu file rapi.",
    ],
    faq: [
      { q: "Format gambar apa aja yang diterima?", a: "JPG, PNG, dan WebP bisa langsung digabung jadi satu PDF." },
      { q: "Gambarnya nggak kepotong?", a: "Nggak. Tiap gambar jadi satu halaman dengan ukuran halaman ngikutin gambarnya, jadi nggak ada yang kepotong." },
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Semua diproses di browser kamu tanpa upload ke server mana pun." },
    ],
  },
  "csv-ke-pdf": {
    title: "CSV ke PDF, Tabel Rapi Jadi PDF",
    description: "Ubah file CSV jadi PDF berisi tabel rapi di browser kamu. Gratis, tanpa upload, tanpa install software apa pun.",
    h1: "Ubah CSV ke PDF",
    body: [
      "Bikin laporan dari data CSV tapi atasan minta PDF? Tool ini merender isi CSV kamu jadi tabel di halaman PDF. Judul kolom dan baris datanya tetap tersusun rapi kayak tabel aslinya, jadi dokumen langsung enak dibaca dan dikirim.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Nggak perlu Excel atau software lain buat print ke PDF. Cocok buat data penjualan, daftar peserta, atau laporan stok yang berformat tabel.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File CSV diproses sepenuhnya di browser kamu." },
      { q: "Kolomnya jadi rapi di PDF?", a: "Ya, isi CSV dirender jadi tabel dengan judul kolom dan baris yang tetap tersusun rapi." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena prosesnya berjalan di browser." },
    ],
  },
  "json-ke-pdf": {
    title: "JSON ke PDF, Data jadi Dokumen",
    description: "Ubah file JSON jadi PDF dengan isi yang udah dirapikan dulu. Proses di browser kamu, gratis tanpa upload.",
    h1: "Ubah JSON ke PDF",
    body: [
      "Data JSON mentah itu susah dibaca kalau cuma dicetak gitu aja. Tool ini merapikan isi JSON kamu dulu biar strukturnya kebaca jelas, baru dicetak ke halaman PDF. Kunci, nilai, dan indentasinya tetap tersusun rapi.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat nyimpen data API, konfigurasi, atau log aplikasi jadi dokumen yang bisa dibuka siapa aja tanpa perlu editor JSON.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. JSON diproses sepenuhnya di browser kamu." },
      { q: "Apakah gratis?", a: "Ya, gratis karena semua konversi jalan di browser kamu." },
      { q: "File JSON yang gede aman?", a: "Aman, file tetap diproses di browser kamu tanpa diunggah ke server mana pun." },
    ],
  },
  "excel-ke-pdf": {
    title: "Excel ke PDF, Sheet jadi PDF",
    description: "Ubah Excel (.xls atau .xlsx) ke PDF di browser kamu. Semua sheet jadi tabel PDF. Gratis tanpa upload.",
    h1: "Ubah Excel ke PDF",
    body: [
      "Laporan Excel yang harus dikirim jadi dokumen resmi biasanya diminta dalam PDF. Tool ini merender file .xls atau .xlsx kamu jadi PDF. Semua sheet yang ada di workbook ikut dirender jadi tabel di halamannya.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Nggak perlu Excel, Office, atau LibreOffice buat nge-print ke PDF. Cocok buat laporan keuangan, rekap data, atau dokumen yang harus dikunci formatnya.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File Excel diproses sepenuhnya di browser kamu." },
      { q: "Semua sheet masuk ke PDF?", a: "Ya, seluruh sheet di workbook ikut dirender jadi tabel di halaman PDF." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena semuanya berjalan di browser." },
    ],
  },
  "pdf-ke-excel": {
    title: "PDF ke Excel, Tabel jadi Sheet",
    description: "Konversi PDF ke Excel. Tiap halaman PDF jadi sheet Excel tersendiri. Gratis di browser, tanpa upload ke server.",
    h1: "Ubah PDF ke Excel",
    body: [
      "Isi PDF yang isinya tabel itu susah diedit kalau tetap berbentuk PDF. Tool ini mengonversi PDF kamu ke file Excel, dan tiap halaman PDF jadi satu sheet Excel yang tersendiri. Token teksnya disusun jadi kolom, jadi datanya bisa langsung diolah lagi.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat ngolah ulang tabel harga, laporan penjualan, atau data hasil scan biar bisa difilter dan dihitung lagi di spreadsheet.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File PDF diproses sepenuhnya di browser kamu." },
      { q: "Semua isi PDF bisa kebaca?", a: "Hasilnya fokus ngekstrak teks jadi kolom. Bagian yang isinya gambar nggak ikut jadi data." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua proses berjalan di browser tanpa biaya." },
    ],
  },
  "csv-ke-json": {
    title: "CSV ke JSON, Data jadi JSON",
    description: "Ubah CSV ke JSON di browser kamu. Tiap baris jadi satu objek JSON. Gratis, tanpa upload, tanpa install.",
    h1: "Ubah CSV ke JSON",
    body: [
      "Butuh data CSV dalam format JSON biar bisa dipakai di aplikasi atau API? Tool ini mengonversi file CSV kamu jadi JSON. Tiap baris di CSV jadi satu objek JSON, dan nama kolomnya jadi kunci tiap objek. Nggak ada yang perlu kamu atur lagi.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat nyiapin data dummy, migrasi data antar aplikasi, atau nyimpen hasil export tabel ke struktur JSON yang rapi.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File CSV diproses sepenuhnya di browser kamu." },
      { q: "Kolomnya jadi apa di JSON?", a: "Nama kolom jadi kunci tiap objek, dan tiap baris CSV jadi satu objek JSON tersendiri." },
      { q: "Apakah gratis?", a: "Ya, gratis karena semua konversi jalan di browser kamu." },
    ],
  },
  "json-ke-csv": {
    title: "JSON ke CSV, Buka Data di Excel",
    description: "Ubah JSON ke CSV gampang. Array of objek jadi tabel CSV yang rapi. Proses di browser kamu, gratis tanpa upload.",
    h1: "Ubah JSON ke CSV",
    body: [
      "Punya data JSON yang enaknya dibuka di spreadsheet? Tool ini mengonversi array of objek JSON kamu jadi file CSV. Setiap jadi satu baris, dan nama propertinya jadi judul kolom. Hasilnya langsung kebaca rapi di Excel atau aplikasi spreadsheet lain.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat nge-export data API ke tabel, bikin laporan dari data tersimpan, atau ngebagi data ke orang yang lebih nyaman buka CSV.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. JSON diproses sepenuhnya di browser kamu." },
      { q: "JSON yang bersarang gimana?", a: "Nilainya dicetak apa adanya ke kolom CSV, jadi datanya nggak hilang." },
      { q: "Apakah gratis?", a: "Ya, gratis. Semua proses berjalan di browser tanpa biaya." },
    ],
  },
  "csv-ke-xlsx": {
    title: "CSV ke Excel, Jadi File XLSX",
    description: "Ubah CSV ke file Excel .xlsx beneran di browser kamu. Kolomnya tetap rapi. Gratis, tanpa upload, cepat.",
    h1: "Ubah CSV ke Excel XLSX",
    body: [
      "Kadang orang minta file Excel beneran, bukan CSV. Tool ini mengonversi file CSV kamu jadi workbook .xlsx yang bisa langsung dibuka di Excel, Google Sheets, atau aplikasi spreadsheet lain. Kolom dan barisnya tetap tersusun rapi sesuai isi aslinya.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Nggak perlu Office terinstall buat bikin file XLSX. Cocok buat nyiapin data buat dikirim ke klien atau rekan kerja yang biasa kerja di Excel.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File CSV diproses sepenuhnya di browser kamu." },
      { q: "Kotaknya jadi kolom Excel?", a: "Ya, tiap kolom CSV jadi kolom Excel dan tiap barisnya tetap utuh di workbook hasil konversi." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena prosesnya berjalan di browser." },
    ],
  },
  "xlsx-ke-csv": {
    title: "Excel ke CSV, Sheet jadi CSV",
    description: "Ubah Excel ke CSV langsung di browser kamu. Tiap sheet keluar jadi file CSV sendiri. Gratis tanpa upload.",
    h1: "Ubah Excel ke CSV",
    body: [
      "Butuh data Excel dalam format CSV yang lebih ringan atau universal? Tool ini mengonversi file .xls atau .xlsx kamu ke CSV. Kerenya, tiap sheet di workbook keluar jadi file CSV sendiri-sendiri, jadi datanya gampang dipisah per bagian.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat nge-feed data ke sistem lain, impor ke aplikasi web, atau nyimpen versi ringan dari laporan Excel kamu.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File Excel diproses sepenuhnya di browser kamu." },
      { q: "Tiap sheet jadi file sendiri?", a: "Ya, sheet yang berbeda keluar sebagai file .csv masing-masing, nggak jadi satu gabungan." },
      { q: "Apakah gratis?", a: "Ya, gratis karena semua konversi jalan di browser kamu." },
    ],
  },
  "pdf-ke-teks": {
    title: "PDF ke Teks, Ambil Isinya",
    description: "Ambil isi teks dari file PDF dan simpan jadi file teks biasa. Gratis, aman, karena diproses langsung di browser kamu tanpa upload ke server.",
    h1: "Ambil Teks dari PDF",
    body: [
      "PDF susah dicari isinya dan susah diedit. Tool ini ngeekstrak teks dari tiap halaman PDF terus nyimpen hasilnya jadi file teks biasa yang bisa kamu cari, salin, dan edit pakai aplikasi apa aja yang kamu punya. Cocok buat kamu yang mau kutip isi PDF.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat ambil kutipan dari jurnal, nyari kata kunci di dokumen panjang, atau mindahin isi PDF ke catatan kuliah. Catatan, PDF hasil scan tanpa lapisan teks mungkin nggak kebaca sempurna.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. PDF dibaca dan diekstrak sepenuhnya di browser kamu." },
      { q: "PDF hasil scan bisa nggak?", a: "PDF yang isinya teks asli pasti kebaca. PDF hasil scan murni biasanya nggak punya teks buat diekstrak." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "pdf-ke-html": {
    title: "PDF ke HTML, jadi Kode Web",
    description: "Ubah file PDF jadi HTML yang bisa kamu edit kodenya dulu sebelum dipublish. Gratis, aman, dan diproses di browser kamu tanpa upload ke server mana pun.",
    h1: "Ubah PDF ke HTML",
    body: [
      "Mau naro isi PDF ke website tanpa nampilin PDF-nya? Tool ini ngediain file PDF jadi dokumen HTML lengkap sama struktur teksnya, yang bisa kamu edit lagi di code editor mana aja sebelum dipublish. Strukturnya tetap kelihatan, dari paragraf sampai judul bagian.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat arsipkan artikel atau laporan jadi halaman web, atau ambil konten PDF terus integrasiin ke CMS. Struktur teksnya kejaga, jadi kamu tinggal rapiin CSS-nya dikit. Nggak ada konten yang dikirim ke internet.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi dilakukan sepenuhnya di browser kamu." },
      { q: "Hasilnya bisa langsung dipublish?", a: "Bisa. Hasilnya file HTML yang bisa kamu edit dulu biar sesuai styling website kamu." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "pdf-ke-word": {
    title: "PDF ke Word, Bisa Diedit Lagi",
    description: "Ubah PDF jadi file Word yang bisa diedit isinya lagi di Word. Gratis dan aman karena diproses di browser kamu, tanpa upload ke server mana pun.",
    h1: "Ubah PDF ke Word",
    body: [
      "PDF emang bagus buat dibaca, tapi susah diedit. Tool ini ngediain file PDF kamu jadi dokumen Word yang bisa dibuka dan diedit lagi di Microsoft Word, Google Docs, atau LibreOffice tanpa ngetik ulang dari nol. Tinggal lanjut edit di Word tanpa format yang berantakan.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat mahasiswa yang mau revisi laporan dari PDF, HR yang mau update template, atau siapa aja yang harus ubah dikit isi dokumen sebelum dikirim lagi. Dokumen kamu tetap privat karena nggak diunggah.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi PDF ke Word dilakukan sepenuhnya di browser kamu." },
      { q: "Formatingnya kejaga?", a: "Struktur teks utamanya kejaga. Layout yang sangat kompleks mungkin butuh penyesuaian kecil setelah dibuka di Word." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "html-ke-pdf": {
    title: "HTML ke PDF, Halaman jadi PDF",
    description: "Render file HTML ke PDF ukuran A4 di browser kamu. Judul, paragraf, dan daftar tetap kebaca. Gratis tanpa upload.",
    h1: "Simpan HTML jadi PDF",
    body: [
      "Punya file .html yang harus dikirim jadi dokumen? Tool ini me-render isi halaman HTML kamu ke PDF berukuran A4. Struktur halamannya dirender di browser, jadi judul, paragraf, daftar, dan tautan tetap kebaca dengan urutan yang bener.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat ngubah halaman yang tersimpan di komputer, laporan hasil export web, atau konten arsip jadi PDF yang gampang dibuka orang lain.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File HTML diproses sepenuhnya di browser kamu." },
      { q: "CSS-nya kebaca nggak?", a: "Styling dasar dirender ngikutin file HTML kamu, tapi stylesheet eksternal nggak ikut dimuat." },
      { q: "Apakah gratis?", a: "Ya, gratis karena semua proses berjalan di browser kamu." },
    ],
  },
  "markdown-ke-pdf": {
    title: "Markdown ke PDF, Catatan jadi PDF",
    description: "Ubah tulisan Markdown jadi file PDF yang rapi. Judul, daftar, dan kode ikut terbawa. Gratis karena diproses di browser kamu tanpa upload ke server.",
    h1: "Ubah Markdown ke PDF",
    body: [
      "Banyak yang nulis catatan, README, dan dokumentasi pakai Markdown karena ringkas. Tool ini ngediain tulisan Markdown kamu jadi PDF yang rapi, dengan heading, daftar, bold, italic, sampai blok kode yang tetap kebaca rapi. Formatnya berubah jadi teks yang enak dibaca di PDF.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat nyimpen catatan Obsidian jadi PDF, bikin dokumentasi proyek buat klien, atau nyiapin handout tutorial dari tulisan Markdown kamu tanpa repot. Nggak perlu export manual lewat editor Markdown lain.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Markdown diproses dan dikonversi sepenuhnya di browser kamu." },
      { q: "Sintaks Markdown yang didukung apa aja?", a: "Judul, paragraf, daftar, kutipan, tautan, gambar, dan blok kode umumnya terbawa dengan baik ke hasil PDF." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "teks-ke-pdf": {
    title: "Teks ke PDF, Tulisan jadi PDF",
    description: "Ubah file .txt jadi PDF rapi di browser kamu. Gratis, nggak ada upload ke server, nggak ada watermark sama sekali.",
    h1: "Ubah Teks jadi PDF",
    body: [
      "File .txt polos kadang keliatan kurang resmi pas dikirim ke orang lain. Tool ini mengubah file teks kamu jadi PDF A4 yang rapi, teksnya tersusun enak dibaca dengan spasi yang pas. File teksnya tinggal kamu pilih dari penyimpanan.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Nggak perlu aplikasi word processor buat bikin PDF. Cocok buat ngubah catatan, naskah sederhana, atau data mentah jadi dokumen siap kirim.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File teks diproses sepenuhnya di browser kamu." },
      { q: "File teksnya yang mana?", a: "File berekstensi .txt yang ada di penyimpanan kamu, tinggal pilih lewat tombol unggah." },
      { q: "Apakah gratis?", a: "Ya, gratis selamanya karena semua proses berjalan di browser." },
    ],
  },
  "word-ke-pdf": {
    title: "Word ke PDF, Dokumen jadi PDF",
    description: "Ubah dokumen Word jadi file PDF yang tampilannya sama di semua perangkat. Gratis karena diproses di browser kamu tanpa upload ke server mana pun.",
    h1: "Ubah Word ke PDF",
    body: [
      "File Word sering berantakan kalau dibuka di perangkat orang lain karena font atau versi app-nya beda. Tool ini ngediain dokumen Word kamu jadi PDF, jadi tampilannya dijamin sama buat siapa aja yang buka. PDF juga biasanya nggak berubah isinya saat dibuka.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat kirim laporan, proposal, atau surat dalam format yang nggak bisa diubah seenaknya. Dari .docx langsung jadi PDF siap kirim dalam beberapa detik. Prosesnya jalan langsung di browser kamu sendiri.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Dokumen Word dibaca dan dikonversi sepenuhnya di browser kamu." },
      { q: "Tampilan PDF sama persis dengan Word?", a: "Umumnya ya, teks dan gambar terbawa. Font yang sangat khusus bisa sedikit berbeda kalau nggak ada di sistem." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "kompres-gambar": {
    title: "Kompres Gambar JPG dan PNG",
    description: "Kompres ukuran JPG, PNG, dan WebP biar jauh lebih kecil. Atur kualitasnya sendiri. Gratis karena diproses di browser kamu tanpa upload ke server.",
    h1: "Kompres Gambar Biar Ringan",
    body: [
      "Gambar yang gede bikin website lambat, email mentok, dan storage penuh. Tool ini ngekompres JPG, PNG, dan WebP kamu dengan atur kualitas yang bisa kamu geser sendiri, dari kualitas penuh sampai kompresi berat. Geser slider kualitasnya buat cari ukuran yang pas.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Bisa diproses banyak file sekaligus. Cocok buat optimasi gambar website, photo produk toko online, atau kompres foto sebelum diunggah biar hemat kuota dan storage. Nggak ada file yang dikirim ke server.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Kompresi dilakukan sepenuhnya di browser kamu." },
      { q: "Kualitas gambar hilang nggak?", a: "Ada penurunan yang bisa kamu atur sendiri. Geser kualitasnya tinggi kalau mau hasil mendekati asli." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "ubah-ukuran-gambar": {
    title: "Ubah Ukuran Gambar sesuai Piksel",
    description: "Resize gambar ke lebar piksel yang kamu mau, tingginya otomatis ngikut rasio. Gratis di browser tanpa upload.",
    h1: "Ubah Ukuran Gambar",
    body: [
      "Gambar terlalu besar bikin website lemot atau file gampang ditolak pas diunggah. Tool ini mengubah ukuran gambar kamu ke lebar piksel yang kamu tentukan. Tingginya otomatis ngikutin rasio asli gambarnya, jadi hasilnya nggak pernah gepeng atau molor.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat bikin thumbnail, bikin gambar sesuai syarat form pendaftaran, atau kompres visual buat web tanpa instal software editing sama sekali.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File diproses sepenuhnya di browser kamu." },
      { q: "Format apa aja didukung?", a: "JPG, PNG, dan WebP bisa langsung kamu resize pakai tool ini." },
      { q: "Apakah gratis?", a: "Ya, gratis karena semua proses berjalan di browser tanpa biaya." },
    ],
  },
  "jpg-ke-png": {
    title: "JPG ke PNG Convert Gratis",
    description: "Ubah file JPG jadi PNG tanpa kehilangan detail. Bisa banyak file sekaligus. Gratis dan diproses di browser kamu tanpa upload ke server mana pun.",
    h1: "Ubah JPG ke PNG",
    body: [
      "PNG dicari karena nggak kompres lossy, jadi detailnya tajam dan transparansi aman. Tool ini ngediain JPG kamu jadi PNG, dan bisa diproses banyak file sekaligus dalam satu kali jalan tanpa nunggu satu per satu. File aslinya nggak kamu ubah sama sekali.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Cocok buat siapin aset desain, nambahin latar transparan setelah edit, atau kirim gambar ke sistem yang cuma nerima PNG. Tinggal download hasilnya. Tinggal pilih file, proses, terus download semua hasilnya.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi dilakukan sepenuhnya di browser kamu." },
      { q: "PNG-nya bisa transparan?", a: "File JPG aslinya nggak punya data transparan, tapi hasil PNG siap diedit dan dikenain latar transparan sesudahnya." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "png-ke-jpg": {
    title: "PNG ke JPG Convert Gratis",
    description: "Ubah file PNG jadi JPG yang lebih ringan buat dikirim, diunggah, dan dicetak. Bisa banyak file sekaligus. Gratis di browser tanpa upload ke server.",
    h1: "Ubah PNG ke JPG",
    body: [
      "PNG biasanya lebih besar dari JPG karena tanpa kompresi berat. Tool ini ngediain PNG kamu jadi JPG yang jauh lebih ringan, cocok buat foto atau gambar yang nggak butuh transparansi sama sekali. Cocok buat foto yang ukurannya kegedean buat website.",
      "Semua diproses di browser kamu, file nggak diunggah ke server. Bisa diproses banyak file sekaligus. Pas banget buat kompres gambar buat website, email, atau upload yang ada batasan ukurannya. Bebas pilih file mana yang mau diproses dulu, dan nggak ada yang diunggah ke server.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi dilakukan sepenuhnya di browser kamu." },
      { q: "Yang transparan gimana?", a: "Area transparan jadi latar putih karena JPG nggak dukung transparansi." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "svg-ke-raster": {
    title: "SVG ke PNG atau JPG Convert",
    description: "Ubah file SVG ke PNG, JPG, atau WebP pakai browser kamu. Gratis tanpa upload, tanpa software desain.",
    h1: "Ubah SVG ke PNG atau JPG",
    body: [
      "File SVG itu cuma bisa dibuka oleh aplikasi tertentu. Tool ini merender SVG kamu jadi gambar raster, dan kamu bisa pilih format keluarannya: PNG, JPG, atau WebP. Pilih banyak file sekaligus biar hasilnya keluar bareng.",
      "Rendering dilakukan di browser kamu, file nggak diunggah ke server. Cocok buat nyiapin logo, ikon, atau ilustrasi vektor jadi gambar yang bisa dipakai di web, slide, atau media sosial tanpa perlu software desain.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. File SVG dirender sepenuhnya di browser kamu." },
      { q: "Format keluarannya apa aja?", a: "PNG kalau butuh transparan, JPG buat latar solid, atau WebP buat ukuran file yang lebih kecil." },
      { q: "Apakah gratis?", a: "Ya, gratis dan tanpa batas karena prosesnya berjalan di browser." },
    ],
  },
  "heic-ke-jpg": {
    title: "HEIC ke JPG, PNG, atau WebP",
    description: "Ubah foto iPhone .heic ke JPG, PNG, atau WebP. Orientasi EXIF tetap kejaga dan kamu bisa proses banyak file. Gratis di browser, tanpa upload ke server.",
    h1: "Ubah HEIC ke JPG, PNG, atau WebP",
    body: [
      "Foto dari iPhone disimpan format .heic, dan banyak aplikasi atau website belum bisa bukanya. Tool ini ngediain HEIC atau HEIF kamu ke JPG, PNG, atau WebP sesuai pilihanmu. Kamu tinggal pilih format hasilnya, defaultnya JPG, lalu proses. Boleh banyak file sekaligus dalam satu kali jalan.",
      "Setiap foto tetap sesuai orientasi aslinya, jadi nggak ada foto yang kebalik hasilnya. Semua diproses di browser kamu, file nggak pernah diunggah ke server mana pun. Gratis tanpa batas, cocok buat kamu yang sering mindahin foto dari iPhone ke Windows atau Android.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi HEIC diproses sepenuhnya di browser kamu, file tidak pernah dikirim ke server." },
      { q: "Foto saya kebalik nggak hasilnya?", a: "Nggak. Orientasi EXIF dibaca dan diterapkan, jadi hasil konversi tetap sesuai arah foto aslinya." },
      { q: "Bisa banyak file sekaligus?", a: "Bisa. Upload beberapa file .heic sekaligus, tiap file sampai 80 MB, dan hasilnya tinggal di-download." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena semuanya jalan di browser." },
    ],
  },
  "gambar-lain-ke-jpg": {
    title: "AVIF, WebP, BMP ke JPG atau PNG",
    description: "Ubah AVIF, WebP, BMP, GIF, TIFF, dan ICO ke JPG atau PNG. Bisa banyak file sekaligus. Gratis di browser kamu, tanpa upload ke server mana pun.",
    h1: "Gambar Lain ke JPG atau PNG",
    body: [
      "Ada file gambar yang aplikasi kamu belum bisa buka, kayak AVIF, BMP, TIFF, GIF, atau ICO. Tool ini ngediain semuanya ke format universal: JPG atau PNG, tinggal kamu pilih. Format hasilnya bisa kamu ganti sesuai kebutuhan. Hasilnya langsung bisa dibuka aplikasi mana pun.",
      "GIF diambil frame pertamanya aja, dan ICO juga ikut dikonversi. Semua diproses di browser kamu, file nggak diunggah ke server. Boleh banyak file sekaligus, sampai 80 MB per file. Cocok buat nerima gambar dari tool online atau hasil download yang formatnya aneh.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi diproses sepenuhnya di browser kamu." },
      { q: "Format gambar apa aja yang diterima?", a: "AVIF, WebP, BMP, GIF, TIFF, dan ICO bisa masuk, dan hasilnya bisa JPG atau PNG sesuai pilihan kamu." },
      { q: "GIF-nya jadi gimana?", a: "Cuma frame pertamanya yang dipakai, karena tujuannya bikin gambar statis yang gampang dibuka." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "jpg-png-ke-webp": {
    title: "JPG dan PNG ke WebP Gratis",
    description: "Ubah JPG atau PNG ke WebP dengan kualitas yang bisa kamu atur dari 10 sampai 100. Hasilnya lebih kecil dan tetap jernih. Di browser, tanpa upload.",
    h1: "Ubah JPG dan PNG ke WebP",
    body: [
      "WebP bikin gambar website jadi jauh lebih ringan, biasanya 20 sampai 30 persen lebih kecil dari JPG dengan kualitas yang tetap enak. Tool ini ngediain JPG atau PNG kamu ke WebP, dan kamu bisa geser kualitasnya dari 10 sampai 100.",
      "Makin tinggi kualitasnya, makin bagus tampilannya dan makin besar filenya, jadi kamu yang atur sesuai kebutuhan. Boleh banyak file sekaligus, sampai 80 MB per file. Semua diproses di browser kamu, file nggak pernah diunggah ke server mana pun. Hasilnya siap langsung dipasang ke halaman web.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi diproses sepenuhnya di browser kamu." },
      { q: "Kualitas berapa yang recommended?", a: "80 sampai 90 udah enak buat kebanyakan web. Turunin ke 60 sampai 75 kalau mau file lebih kecil lagi." },
      { q: "Ada batas ukuran file?", a: "Ada, sampai 80 MB per file. Boleh proses banyak file sekaligus dalam satu kali jalan." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "jpg-png-ke-avif": {
    title: "JPG dan PNG ke AVIF Kompres",
    description: "Ubah JPG atau PNG ke AVIF, format paling ramping buat web. Atur kualitas dari 10 sampai 100. Gratis di browser kamu, tanpa upload ke server.",
    h1: "Ubah JPG dan PNG ke AVIF",
    body: [
      "AVIF itu format gambar generasi baru yang hasil kompresinya lebih hemat dari WebP, sering 30 sampai 50 persen lebih kecil dari JPG dengan kualitas setara. Tool ini ngediain JPG atau PNG kamu ke AVIF, lengkap sama slider kualitas dari 10 sampai 100.",
      "Makin tinggi kualitasnya, makin besar filenya, jadi kamu bisa cari titik pas antara ukuran dan tampilan. Boleh banyak file sekaligus, sampai 80 MB per file. Semua diproses di browser kamu, file nggak pernah diunggah ke server mana pun. Tampilan gambarnya tetap jernih walau filenya makin kecil.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi diproses sepenuhnya di browser kamu." },
      { q: "AVIF didukung semua browser?", a: "Browser modern kayak Chrome, Edge, Firefox, dan Safari terbaru udah dukung AVIF. Siapin fallback JPG buat browser lama." },
      { q: "AVIF atau WebP yang lebih kecil?", a: "AVIF biasanya lebih kecil lagi, tapi proses kompresinya sedikit lebih lama dari WebP." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "ico-ke-png": {
    title: "ICO ke PNG, Ikon jadi Gambar",
    description: "Ubah ikon Windows .ico jadi PNG transparan siap pakai. Boleh banyak file sekaligus. Gratis dan aman di browser kamu, tanpa upload ke server.",
    h1: "Ubah Ikon ICO ke PNG",
    body: [
      "File .ico nyimpen beberapa ukuran gambar sekaligus buat dipakai Windows dan browser. Tool ini ngediain ikon ICO kamu jadi PNG transparan yang bisa dibuka di aplikasi gambar mana aja, dari yang kecil sampai ukuran paling gede yang ada di file-nya.",
      "Boleh banyak file ICO sekaligus, sampai 30 MB per file. Semua diproses di browser kamu, file nggak pernah diunggah ke server. Cocok buat ambil logo dari file ikon, bikin aset desain, atau arsipin ikon lama format lama. Hasil PNG-nya siap langsung kamu buka dan edit.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Konversi ICO diproses sepenuhnya di browser kamu." },
      { q: "Ukuran mana yang dipakai?", a: "Tool ngambil ukuran terbesar yang ada di file ICO biar hasil PNG-nya paling tajam." },
      { q: "Transparansinya kejaga?", a: "Kejaga. PNG hasil konversi tetap punya latar transparan seperti aslinya." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "png-ke-ico": {
    title: "PNG ke ICO, Bikin Ikon Windows",
    description: "Bikin ikon Windows dari gambar PNG. Pilih ukuran 16 sampai 256 px dan hasilnya masuk satu file ICO. Gratis di browser tanpa upload ke server.",
    h1: "Bikin Ikon ICO dari PNG",
    body: [
      "Butuh ikon buat file exe, website favicon, atau aplikasi kamu? Tool ini ngediain gambar PNG jadi file .ICO. Kamu bisa pilih ukuran yang mau masuk, dari 16, 32, 48, 64, 128, sampai 256 piksel, dan beberapa ukuran bisa dipilih sekaligus jadi satu file ICO.",
      "Boleh banyak file PNG sekaligus, sampai 30 MB per file. Semua diproses di browser kamu, file nggak pernah diunggah ke server. Pastikan PNG kamu udah ukuran persegi biar hasil ikonnya nggak gepeng dan tetap tajam di semua ukuran. Nggak perlu software desain buat bikin ikon.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Pembuatan ICO diproses sepenuhnya di browser kamu." },
      { q: "Bisa masukin beberapa ukuran sekaligus?", a: "Bisa. Pisahkan ukurannya pakai koma, misalnya 16,32,48, dan semuanya masuk ke satu file ICO." },
      { q: "PNG-nya harus ukuran berapa?", a: "PNG persegi dengan ukuran minimal sama dengan ukuran ikon terbesar yang kamu pilih biar hasilnya tajam." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "gambar-ke-base64": {
    title: "Gambar ke Base64, Encode Gambar",
    description: "Ubah gambar jadi teks base64 atau data URI buat ditempel ke HTML dan CSS. Atur lebar barisnya sesukamu. Gratis di browser, tanpa upload ke server.",
    h1: "Encode Gambar ke Base64",
    body: [
      "Buat keperluan tertentu, gambar harus berupa teks base64, misalnya ditempel langsung ke CSS, email HTML, atau file konfigurasi. Tool ini ngediain gambar kamu jadi teks base64. Outputnya bisa teks polos atau data URI lengkap dengan awalan data:image, sesuai pilihan kamu.",
      "Kamu juga bisa atur lebar barisnya, defaultnya 76 karakter, atau 0 biar jadi satu baris panjang tanpa jeda. Boleh banyak file sekaligus, sampai 40 MB per file. Semua diproses di browser kamu, file nggak pernah diunggah ke server mana pun. Hasilnya tinggal kamu tempel ke file kerjaan.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Encoding dilakukan sepenuhnya di browser kamu." },
      { q: "Data URI sama teks polos bedanya apa?", a: "Data URI udah include awalan data:image/...;base64, jadi langsung bisa dipakai di CSS atau HTML." },
      { q: "Kenapa hasilnya lebih besar dari file aslinya?", a: "Base64 itu representasi teks dari biner, dan memang mengembang sekitar 33 persen dari ukuran file aslinya." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "base64-ke-gambar": {
    title: "Base64 ke Gambar, Decode Base64",
    description: "Tempel teks base64 dan hasilnya jadi file gambar. Format gambarnya kebaca sendiri dari isi teksnya. Gratis di browser kamu tanpa upload ke server.",
    h1: "Decode Base64 jadi Gambar",
    body: [
      "Punya teks base64 dari API, email HTML, atau file config dan mau balikin jadi gambar beneran? Tempel aja teksnya ke tool ini. Format gambarnya otomatis kebaca dari isi teks, mau JPEG, PNG, WebP, atau GIF sekalipun tanpa pilih manual. Nggak ada yang perlu kamu hapus manual.",
      "Awalan data:image/...;base64, juga dikenali, jadi kamu nggak perlu hapus manual dulu. Semua diproses di browser kamu, teks nggak pernah dikirim ke server. Hasilnya tinggal di-download sebagai file gambar siap pakai. Format hasilnya kebaca otomatis. Buat gambar kecil, ini cara paling cepat.",
    ],
    faq: [
      { q: "Apakah teks saya diunggah ke server?", a: "Tidak. Teks base64 diproses sepenuhnya di browser kamu." },
      { q: "Formatnya kebaca otomatis?", a: "Ya. Tool mendeteksi jenis gambar dari isi teksnya, jadi kamu nggak perlu milih format manual." },
      { q: "Sekali tempel bisa banyak gambar?", a: "Satu tempelan menghasilkan satu file gambar. Ulangi prosesnya buat teks base64 lainnya." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "hapus-exif": {
    title: "Hapus Metadata EXIF Foto",
    description: "Buang lokasi, kamera, dan tanggal dari foto biar lebih privat. Foto tetap sama, datanya yang hilang. Gratis di browser kamu tanpa upload ke server.",
    h1: "Hapus Metadata EXIF dari Foto",
    body: [
      "Foto kamu nyimpan data EXIF tersembunyi: lokasi GPS, model kamera, tanggal motret, sampai software yang dipakai. Kalau foto mau diunggah publik, data itu sebaiknya dibuang. Tool ini ngehapus metadata EXIF dari JPG, PNG, dan WebP kamu. Setelah dibuang, foto kamu lebih aman dibagikan.",
      "Tampilan fotonya nggak berubah sama sekali, cuma datanya aja yang hilang. Kamu bisa pilih format hasilnya, sama kayak aslinya atau ganti ke JPG, PNG, atau WebP. Semua diproses di browser kamu, file nggak pernah diunggah ke server. Boleh banyak file sekaligus, sampai 80 MB per file.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Penghapusan metadata dilakukan sepenuhnya di browser kamu." },
      { q: "Kualitas fotonya berubah?", a: "Nggak. Tampilan foto tetap sama, yang dibuang cuma lapisan metadata tersembunyi kayak lokasi dan info kamera." },
      { q: "Format apa aja yang didukung?", a: "JPG, PNG, dan WebP bisa diproses, dan kamu bisa milih format outputnya sebelum download." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "ocr-gambar": {
    title: "OCR Gambar ke Teks Bahasa Indonesia",
    description: "Baca tulisan di foto atau screenshot jadi teks yang bisa diedit. Mendukung bahasa Indonesia dan Inggris. Gratis di browser tanpa upload ke server.",
    h1: "OCR Gambar ke Teks",
    body: [
      "Ada tulisan di foto, screenshot, atau hasil scan yang mau kamu salin tapi nggak bisa diklik? Tool ini ngebaca tulisannya pakai OCR dan ngeluarin hasilnya jadi teks biasa yang bisa kamu edit dan copy. Mendukung bahasa Indonesia, Inggris, atau keduanya sekaligus.",
      "Boleh banyak gambar sekaligus, sampai 40 MB per file. Semua diproses di browser kamu, file nggak pernah diunggah ke server. Cocok buat digitalisasi dokumen, mindahin catatan tulis tangan, atau narik teks dari screenshot chat. Hasilnya paling bagus kalau tulisannya jelas dan fotonya nggak burem.",
    ],
    faq: [
      { q: "Apakah file saya diunggah ke server?", a: "Tidak. Pemrosesan OCR berjalan di browser kamu, gambar tidak pernah dikirim ke server." },
      { q: "Bahasa apa aja yang bisa dibaca?", a: "Kamu bisa pilih Indonesia aja, Inggris aja, atau keduanya sekaligus, defaultnya Indonesia dan Inggris." },
      { q: "Seberapa akurat hasilnya?", a: "Tergantung kualitas gambar. Tulisan jelas dan kontras tinggi hasilnya paling akurat, foto burem bisa banyak salah baca." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "lindungi-pdf": {
    title: "Lindungi PDF dengan Password Gratis",
    description: "Kasih password ke PDF biar cuma orang yang tahu sandinya yang bisa buka. Pilih izin cetak atau salin. Gratis, diproses di browser tanpa upload.",
    h1: "Lindungi PDF dengan Password",
    body: [
      "Dokumen rahasia kayak kontrak, laporan keuangan, atau skripsi sebaiknya dikasih kunci sebelum dibagikan. Tool ini mengenkripsi file PDF kamu dengan password, jadi siapa pun yang belum tahu sandinya nggak akan bisa membukanya. Kamu bisa isi password buka saja, atau sekalian password pemilik buat ngatur izin pembaca.",
      "Selain password, kamu bisa milih izinnya: boleh semua (cetak, salin, edit), boleh cetak tapi dilarang salin teks, atau mode ketat di mana file cuma bisa dibuka tanpa bisa diapa-apain. Enkripsinya AES-256, prosesnya jalan di browser kamu, file nggak pernah diunggah ke server mana pun.",
    ],
    faq: [
      { q: "File saya diunggah ke server?", a: "Tidak. Enkripsi password berlangsung di browser kamu, file tidak pernah dikirim ke server." },
      { q: "Kalau passwordnya lupa bisa dibuka lagi?", a: "Nggak bisa. Simpan passwordnya baik-baik, karena nggak ada cara memulihkannya tanpa sandi." },
      { q: "Password berapa karakter minimal?", a: "Minimal 4 karakter, dan sebaiknya campur huruf, angka, dan simbol biar makin kuat." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "grayscale-pdf": {
    title: "Grayscale PDF - Ubah Warna jadi Abu-Abu",
    description: "Ubah seluruh isi PDF jadi abu-abu buat hemat tinta cetak. Atur kualitas dan ketajamannya. Gratis, diproses di browser tanpa upload.",
    h1: "Ubah PDF Jadi Grayscale",
    body: [
      "PDF berwarna boros tinta kalau dicetak banyak halaman. Tool ini mengubah setiap halaman PDF jadi abu-abu: warna-warna diganti dengan tingkat kecerahan yang setara, jadi tampilan dokumen tetap jelas tapi tinta yang keluar jauh lebih sedikit. Cocok buat cetak skripsi, laporan, atau materi kuliah.",
      "Kamu bisa atur kualitas JPEG dan ketajaman render (72 sampai 144 DPI). Semakin tajam hasilnya, semakin besar ukuran filenya. Prosesnya jalan di browser kamu, file nggak pernah diunggah ke server, dan hasilnya bisa langsung di-download.",
    ],
    faq: [
      { q: "File saya diunggah ke server?", a: "Tidak. Render dan konversinya berlangsung di browser kamu." },
      { q: "Teks di PDF-nya berubah jadi gambar?", a: "Ya, tiap halaman dirender jadi gambar abu-abu, jadi teks hasilnya nggak bisa disalin lagi tapi tampilannya tetap sama." },
      { q: "Ketajaman DPI mana yang cocok?", a: "108 DPI buat pemakaian normal, 144 DPI kalau mau hasil lebih tajam, 72 DPI buat file paling ringan." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "heic-ke-pdf": {
    title: "HEIC ke PDF Online Gratis",
    description: "Ubah foto HEIC dari iPhone jadi PDF rapi. Pilih ukuran A4 atau ukuran asli, boleh banyak foto sekaligus. Gratis di browser tanpa upload.",
    h1: "HEIC ke PDF",
    body: [
      "Foto dari iPhone biasanya tersimpan format HEIC yang nggak semua aplikasi bisa buka. Kalau mau dikirim ke kantor atau dicetak, ubah dulu jadi PDF. Tool ini mengubah satu atau banyak foto HEIC sekaligus jadi satu PDF, tiap foto jadi satu halaman.",
      "Pilih ukurannya: A4, Letter, atau ukuran asli foto. Foto yang lebar otomatis dapet halaman landscape, jadi nggak perlu diputar manual. Hasilnya rapi tanpa watermark, prosesnya di browser kamu tanpa upload ke server.",
    ],
    faq: [
      { q: "File saya diunggah ke server?", a: "Tidak. Konversi HEIC ke PDF berlangsung di browser kamu." },
      { q: "Bisa banyak foto sekaligus?", a: "Bisa, sampai 40 file dalam satu kali jalan, urutannya ngikutin daftar file yang kamu pilih." },
      { q: "Ukuran halamannya bisa diatur?", a: "Bisa pilih A4, Letter, atau ukuran asli foto, plus margin tipis atau normal." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "svg-ke-pdf": {
    title: "SVG ke PDF Online Gratis",
    description: "Ubah file vector SVG jadi PDF yang tetap tajam saat di-zoom atau dicetak. Atur ukuran halamannya. Gratis, diproses di browser.",
    h1: "SVG ke PDF",
    body: [
      "SVG adalah format vector yang biasa dipakai buat logo, ikon, dan ilustrasi. Buat dikirim ke klien atau dicetak, formatnya perlu jadi PDF. Tool ini mengubah file SVG kamu jadi PDF per halaman, hasilnya digambar ulang dua kali lebih besar biar tepinya tetap tajam waktu halaman di-zoom.",
      "Ukuran halamannya bisa ngikutin ukuran asli SVG, atau kamu tentuin sendiri lebar dan tingginya dalam piksel. Boleh banyak file sekaligus. Semua diproses di browser kamu, file nggak pernah diunggah ke server.",
    ],
    faq: [
      { q: "File saya diunggah ke server?", a: "Tidak. Render SVG ke PDF terjadi di browser kamu." },
      { q: "Hasilnya bisa di-zoom tanpa buram?", a: "Bisa. SVG dirender ulang 2x, jadi hasilnya tetap tajam buat cetak maupun zoom layar." },
      { q: "Ukuran halaman diatur gimana?", a: "Isi lebar dan tinggi dalam px, atau biarkan 0 supaya ikut ukuran asli SVG-nya." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "avif-ke-jpg": {
    title: "AVIF ke JPG Online Gratis",
    description: "Ubah gambar AVIF jadi JPG yang serbaguna dan gampang dibuka di semua aplikasi. Atur kualitasnya. Gratis, diproses di browser tanpa upload.",
    h1: "AVIF ke JPG",
    body: [
      "AVIF itu ringan dan tajam, tapi belum didukung semua aplikasi. Kalau gambarnya nggak mau buka di Windows atau mau diunggah ke situs yang belum support AVIF, ubah dulu jadi JPG. Tool ini mengkonversi banyak file AVIF sekaligus jadi JPG dengan kualitas yang bisa kamu atur.",
      "Prosesnya cepat karena jalan di browser kamu, file nggak pernah diunggah ke server. Kualitas JPG-nya bisa dipilih dari 40 sampai 100 — makin tinggi makin tajam, makin besar ukuran filenya.",
    ],
    faq: [
      { q: "File saya diunggah ke server?", a: "Tidak. Konversinya berlangsung di browser kamu." },
      { q: "Kualitas JPG-nya bisa diatur?", a: "Bisa, slider kualitas 40 sampai 100, defaultnya 85." },
      { q: "Bisa banyak file sekaligus?", a: "Bisa, boleh pilih banyak AVIF sekaligus dan semua hasilnya bisa di-download satu-satu atau jadi ZIP." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "avif-ke-png": {
    title: "AVIF ke PNG Online Gratis",
    description: "Ubah gambar AVIF jadi PNG tanpa kualitas hilang, cocok buat desain dan screenshot. Gratis, diproses di browser tanpa upload.",
    h1: "AVIF ke PNG",
    body: [
      "PNG nyimpan gambar tanpa kualitas hilang dan mendukung transparansi, jadi cocok buat desain, screenshot, atau aset web. Tool ini mengkonversi file AVIF kamu jadi PNG tanpa kompresi lossy — pikselnya diterusin apa adanya.",
      "Boleh banyak file sekaligus, prosesnya jalan di browser kamu tanpa upload ke server, dan nggak ada watermark. Hasilnya langsung bisa di-download per file atau semua sekaligus jadi ZIP.",
    ],
    faq: [
      { q: "File saya diunggah ke server?", a: "Tidak. Konversinya berlangsung di browser kamu." },
      { q: "Kualitasnya berkurang?", a: "Nggak. PNG format lossless, jadi nggak ada penurunan kualitas dari sisi kompresi." },
      { q: "Format AVIF lain yang didukung?", a: "File berekstensi .avif apa pun bisa diproses, asal isinya beneran gambar AVIF." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },
  "semua-ke-pdf": {
    title: "Gabung Semua File jadi PDF - PDF, Foto, Word",
    description: "Gabung PDF, foto, Word, Markdown, HTML, CSV, Excel jadi satu PDF rapi. Bebas pilih ukuran halaman. Gratis, diproses di browser tanpa upload.",
    h1: "Semua ke PDF",
    body: [
      "Satu proyek biasanya nyimpan campuran file: PDF laporan, foto, dokumen Word, catatan Markdown, tabel CSV, sampai halaman HTML. Tool ini menggabungkan semuanya jadi satu PDF yang rapi dan berurutan, jadi kamu tinggal kirim satu file aja ke siapa pun.",
      "Urutan halaman ngikutin daftar file yang kamu pilih. PDF asli disalin utuh, gambar dan dokumen diubah jadi halaman baru dengan ukuran A4, Letter, atau ukuran asli. Semua diproses di browser kamu, file nggak pernah diunggah ke server, gratis tanpa watermark.",
    ],
    faq: [
      { q: "File apa aja yang bisa digabung?", a: "PDF, gambar (JPG, PNG, WebP, AVIF, HEIC, SVG), Word (.docx), Markdown, HTML, TXT, CSV, JSON, dan Excel (.xlsx)." },
      { q: "File saya diunggah ke server?", a: "Tidak. Penggabungan berlangsung di browser kamu." },
      { q: "Urutannya bisa diatur?", a: "Bisa. Urutan halaman ngikutin urutan file di daftar sebelum tombol ditekan." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa batas karena diproses lokal di browser." },
    ],
  },

  "ppt-ke-pdf": {
    title: "PPT ke PDF - Konversi PowerPoint ke PDF",
    description: "Konversi file PowerPoint (.pptx) jadi PDF langsung di browser. Tiap slide dirender rapi jadi halaman PDF. Gratis, tanpa upload, tanpa watermark.",
    h1: "PPT ke PDF",
    body: [
      "Presentasi memang paling enak diedit di PowerPoint, tapi ngirim hasil akhirnya hampir selalu harus jadi PDF biar isinya nggak bergeser di perangkat orang lain. Tool ini mengubah file .pptx jadi PDF: tiap slide dirender jadi satu halaman PDF dengan ukuran slide yang sama persis kayak aslinya.",
      "Yang ikut dirender: teks lengkap dengan ukuran, warna, bold, dan bullet, gambar, kotak isian warna, tabel dasar, garis penghubung, serta warna latar tiap slide dan placeholder judul/isi yang posisinya ngikutin layout. Prosesnya sepenuhnya di browser kamu — file presentasi nggak pernah diunggah ke mana pun, nggak ada watermark, dan gratis.",
      "Ada dua batas yang perlu diketahui supaya nggak kaget: file .ppt versi lama (format OLE) belum bisa dibaca, jadi buka dulu di PowerPoint lalu simpan ulang jadi .pptx. Sementara animasi, transisi, SmartArt, dan gradien nggak ikut ke PDF (PDF statis memang nggak bisa nyimpen animasi) — isinya diflatten jadi tampilan akhir slide.",
    ],
    faq: [
      { q: "File apa yang didukung?", a: "File .pptx (PowerPoint modern). File .ppt lama harus disave ulang jadi .pptx dulu." },
      { q: "Animasi dan SmartArt ikut nggak?", a: "Animasi/transisi nggak ikut (PDF statis). SmartArt dan gradien diflatten jadi tampilan akhirnya." },
      { q: "File presentasi saya diunggah ke server?", a: "Tidak. Unzip dan rendering slide berlangsung di browser kamu." },
      { q: "Ukuran file maksimal berapa?", a: "80 MB per file. Deck dengan banyak foto biasanya masih aman di bawah itu." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa watermark karena semuanya diproses lokal." },
    ],
  },

  "psd-ke-jpg": {
    title: "PSD ke JPG - Konversi Photoshop ke JPG",
    description: "Konversi file Photoshop .psd jadi JPG tanpa buka Photoshop. Komposit layer diflatten jadi satu gambar, kualitas JPG atur sendiri. Gratis di browser.",
    h1: "PSD ke JPG",
    body: [
      "File .psd itu nyimpan layer-layer terpisah, sementara JPG cuma bisa nyimpan satu gambar datar. Tool ini nge-flatten komposit layer pertama dari Photoshop kamu jadi satu file JPG — cocok kalau cuma butuh hasil akhir gambar buat dikirim, dipasang di web, atau dilampirkan ke email tanpa repot buka Photoshop.",
      "Kualitas JPG-nya bisa diatur dari slider: makin tinggi makin tajam tapi filenya makin besar. Ukuran gambarnya ngikutin kanvas PSD asli. Semua proses jalan di browser kamu, file nggak diunggah ke server mana pun, dan gratis tanpa batas.",
      "Satu syarat dari sisi file: PSD harus disimpan dengan komposit gambar (di Photoshop: centang Maximize Compatibility waktu save). Kalau kompositnya nggak ada, tool ini nggak bisa nebak isi layer dan bakal bilang jujur apa adanya — buka file itu di Photoshop lalu simpan ulang dengan opsi itu.",
    ],
    faq: [
      { q: "Layer-nya jadi gambar terpisah?", a: "Tidak. Yang keluar adalah komposit (tampilan akhir) semua layer jadi satu JPG." },
      { q: "Kenapa error komposit nggak ada?", a: "PSD disimpan tanpa Maximize Compatibility. Buka di Photoshop, centang opsi itu waktu save, lalu coba lagi." },
      { q: "Kualitas JPG bisa diatur?", a: "Bisa, ada slider 40-100. 85 sudah umum dipakai buat hasil seimbang." },
      { q: "File PSD diunggah ke server?", a: "Tidak. Pembacaan PSD terjadi sepenuhnya di browser kamu." },
    ],
  },

  "raw-ke-jpg": {
    title: "RAW ke JPG - Ubah File RAW Kamera jadi JPG",
    description: "Ubah file RAW kamera (CR2, NEF, ARW, DNG) jadi JPG. Mengambil foto JPEG preview yang tertanam di file RAW. Gratis, cepat, tanpa upload.",
    h1: "RAW ke JPG",
    body: [
      "File RAW kayak CR2, NEF, ARW, atau DNG selalu nyimpan satu foto JPEG di dalamnya — itu preview yang dipakai kamera buat nampilin foto di layar LCD. Tool ini mengekstrak JPEG tertanam itu keluar jadi file .jpg mandiri, biasanya langsung jadi foto beresolusi besar yang siap dipakai tanpa proses demosaic yang berat.",
      "Cara kerjanya murni baca struktur TIFF di dalam file RAW: nyari tag JPEG preview di IFD, motong bytenya, terus ngecek apakah browser bisa decode hasilnya. Nggak ada file yang diunggah, nggak ada server yang terlibat, dan hasilnya keluar dalam hitungan detik meski file RAW-nya puluhan megabyte.",
      "Yang belum didukung: CR3 dan RW2 yang strukturnya beda dari TIFF, plus file yang sengaja disimpan tanpa preview. Kalau kena salah satu itu, tool ini bakal bilang jujur apa adanya — alternatifnya simpan ulang jadi DNG dulu. Perlu diingat juga hasilnya = preview dari kamera, bukan hasil demosaic penuh yang biasa dikontrol di Lightroom.",
    ],
    faq: [
      { q: "Format RAW apa aja yang didukung?", a: "CR2, NEF, ARW, DNG, PEF, ORF, SRW, dan RAW berbasis TIFF lainnya. CR3 dan RW2 belum." },
      { q: "Hasilnya resolusi penuh?", a: "Sesuai foto preview yang tertanam kamera — di CR2/NEF/ARW umumnya preview berukuran besar, bukan thumbnail kecil." },
      { q: "File RAW diunggah ke server?", a: "Tidak. Ekstraksi berlangsung lokal di browser kamu." },
      { q: "Kenapa beda sama hasil Lightroom?", a: "Karena ini foto JPEG yang sudah diproses kamera, bukan demosaic mentah dengan editing profil warna." },
    ],
  },

  "cad-ke-png": {
    title: "CAD ke PNG - Render Gambar DXF jadi PNG",
    description: "Render gambar teknis AutoCAD format DXF jadi PNG. Garis, lingkaran, arc, teks, tabel, dan blok dirender otomatis. Gratis di browser.",
    h1: "CAD ke PNG",
    body: [
      "Gambar teknis format DXF itu teks berstruktur yang isinya daftar entitas: garis, lingkaran, arc, polyline, spline, teks, plus blok yang dipanggil lewat INSERT. Tool ini membaca seluruh entitas itu, menghitung batas gambar dari koordinatnya, lalu me-render hasilnya ke PNG putih dengan garis tajam — siap dipasang di dokumen, slide, atau dikirim ke orang yang nggak punya AutoCAD.",
      "Warna ngikutin warna entitas atau warna layer aslinya (dipetakan dari kode ACI AutoCAD), teks ikut tergambar dengan ukuran dan rotasinya, dan blok ditelusuri sampai level bersarang dengan transformasi posisi, rotasi, serta skala yang benar. Hasilnya PNG dengan sisi terpanjang sampai 2200 piksel, cukup tajam buat cetak ukuran kecil.",
      "Yang belum didukung: file DWG karena formatnya biner tertutup — buka di AutoCAD lalu save as DXF. Eksplisit juga: dimensi, hatch, dan isi chart nggak dirender (mereka bakal keliatan kosong kalau cuma digambar seadanya), jadi kalau gambarnya bergantung pada dimensi, tool ini jujur nggak nampilin apa-apa untuk itu.",
    ],
    faq: [
      { q: "File .dwg bisa?", a: "Belum. DWG biner belum didukung — save as DXF dulu dari AutoCAD (Save As → pilih DXF)." },
      { q: "Teks dan blok ikut dirender?", a: "Ya. Teks ikut (sampai rotasi dalam blok), blok INSERT ditelusuri sampai 6 level bersarang." },
      { q: "Warnanya sama kayak aslinya?", a: "Ikut warna entitas atau warna layer (kode ACI AutoCAD). Warna putih dipaksa jadi hitam biar kelihatan di latar putih." },
      { q: "Dimensi dan hatch digambar?", a: "Belum. Dimensi, hatch, dan chart dilewati — hasil render garis dasar tetap akurat." },
    ],
  },

  "jpg-ke-webp": {
    title: "JPG ke WebP - Konversi Gambar ke WebP",
    description: "Re-encode JPG jadi WebP dengan kualitas atur sendiri. File biasanya lebih kecil dengan kualitas mirip, bisa banyak file sekaligus. Gratis.",
    h1: "JPG ke WebP",
    body: [
      "WebP adalah format gambar yang dibuat khusus buat web: pada kualitas yang mirip, ukuran filenya sering lebih kecil dari JPG, jadi halaman website jadi lebih cepat dimuat. Tool ini me-re-encode JPG kamu jadi WebP tanpa nge-resize — dimensi gambar tetap, cuma format kompresinya yang berubah.",
      "Ada slider kualitas 40 sampai 100. Di angka 80-85 biasanya ukuran file sudah turun signifikan sementara mata nggak bisa ngebedain hasilnya sama asli. Kalau pilih banyak file sekaligus, semuanya diproses berurutan dalam satu kali klik.",
      "Prosesnya jalan di browser: file kamu nggak pernah dikirim ke server, nggak ada watermark, dan gratis tanpa batas. JPG nggak punya lapisan transparan, jadi hasil WebP-nya juga gambar datar kayak aslinya.",
    ],
    faq: [
      { q: "Kenapa pindah ke WebP?", a: "Ukuran file biasanya lebih kecil dengan kualitas mirip — bagus buat kecepatan website." },
      { q: "Bisa banyak file sekaligus?", a: "Bisa. Pilih lebih dari satu JPG, semua dikonversi dalam satu kali klik." },
      { q: "Dimensi gambarnya berubah?", a: "Tidak. Cuma format dan kompresinya yang berubah, lebar-tinggi tetap." },
      { q: "Apakah gratis?", a: "Ya, gratis tanpa watermark karena diproses lokal di browser." },
    ],
  },

  "png-ke-webp": {
    title: "PNG ke WebP - Konversi Gambar ke WebP",
    description: "Konversi PNG jadi WebP dengan kualitas atur sendiri. Transparansi tetap dipertahankan dan ukuran file biasanya mengecil. Gratis di browser.",
    h1: "PNG ke WebP",
    body: [
      "PNG itu nyimpan transparansi tapi kompresinya nggak seefisien WebP buat foto dan ilustrasi berwarna banyak. Tool ini mengubah PNG jadi WebP sambil mempertahankan lapisan transparansinya — area yang tadinya bolong tetap bolong di hasil WebP.",
      "Slider kualitas 40-100 ngatur seberapa agresif kompresinya. Buat logo dan ikon, angka 90 ke atas aman; buat ilustrasi besar, 80 biasanya udah cukup. Beberapa file bisa dipilih sekaligus dan semuanya diproses berurutan dalam satu klik.",
      "Semua berlangsung di browser kamu tanpa upload ke server mana pun. WebP sudah didukung semua browser modern (Chrome, Firefox, Safari, Edge), jadi hasilnya aman dipakai langsung di halaman web.",
    ],
    faq: [
      { q: "Transparansinya hilang?", a: "Tidak. Area transparan PNG tetap transparan di WebP." },
      { q: "Browser lama bisa buka WebP?", a: "Browser modern sudah mendukung penuh. Kalau perlu kompatibilitas very lama, pakai JPG." },
      { q: "Bisa banyak file?", a: "Bisa, pilih beberapa PNG sekaligus lalu konversi sekali klik." },
      { q: "File saya diunggah?", a: "Tidak. Konversinya lokal di browser kamu." },
    ],
  },

  "webp-ke-jpg": {
    title: "WebP ke JPG - Konversi WebP ke JPG",
    description: "Ubah gambar WebP jadi JPG yang kompatibel ke mana-mana. Background transparan otomatis jadi putih, kualitas atur sendiri. Gratis di browser.",
    h1: "WebP ke JPG",
    body: [
      "WebP sudah umum di web, tapi masih ada tempat yang cuma nerima JPG: form upload, chat, aplikasi cetak, atau software lama. Tool ini mengubah WebP kamu jadi JPG supaya filenya bisa dipakai di mana aja tanpa ditolak.",
      "Karena JPG nggak punya transparansi, area yang tadinya bolong otomatis diisi putih — sama kayak perilaku converter lain di iLikePDF. Slider kualitas 40-100 ngatur hasil akhirnya, dan beberapa file WebP bisa dikonversi berurutan dalam satu klik.",
      "Sama sekali nggak ada upload: gambar dibaca, di-decode, dan di-encode di browser kamu. Gratis tanpa watermark, tanpa batas jumlah file.",
    ],
    faq: [
      { q: "Transparansinya jadi apa?", a: "JPG nggak mendukung transparansi, jadi area bolong otomatis diisi warna putih." },
      { q: "Kenapa WebP ditolak tempat lain?", a: "Beberapa aplikasi/website lama cuma mengenali JPG/PNG. Hasil JPG ini aman dipakai di situ." },
      { q: "Kualitas bisa diatur?", a: "Bisa, slider 40-100. 85 adalah angka umum buat hasil seimbang." },
      { q: "File diunggah ke server?", a: "Tidak. Semua proses berlangsung di browser kamu." },
    ],
  },

  "webp-ke-png": {
    title: "WebP ke PNG - Konversi WebP ke PNG",
    description: "Ubah gambar WebP jadi PNG tanpa kehilangan transparansi. Cocok buat logo dan aset desain. Gratis, cepat, diproses di browser.",
    h1: "WebP ke PNG",
    body: [
      "Butuh PNG dari gambar WebP — misalnya buat desain yang wajib pakai PNG, upload ke tool yang cuma nerima PNG, atau aset logo yang transparansinya harus awet. Tool ini mengonversi WebP kamu jadi PNG dengan lapisan transparansinya utuh.",
      "PNG adalah format lossless, jadi detailnya nggak nge-drop lagi saat konversi. Karena itu file hasilnya bisa lebih besar dari WebP-nya — itu wajar, karena PNG memang nyimpan lebih banyak data. Dimensi gambar tetap sama persis kayak asli.",
      "Konversinya jalan lokal di browser: nggak ada file yang dikirim ke server, gratis, dan bisa dipakai buat banyak file sekaligus dalam satu klik.",
    ],
    faq: [
      { q: "Transparansinya aman?", a: "Aman. PNG mendukung transparansi dan hasilnya dipertahankan utuh." },
      { q: "Kenapa hasilnya lebih besar?", a: "PNG lossless menyimpan lebih banyak data dibanding WebP — detailnya nggak hilang." },
      { q: "Dimensi berubah?", a: "Tidak. Lebar dan tinggi gambar tetap seperti file aslinya." },
      { q: "Apakah gratis?", a: "Ya, tanpa watermark dan tanpa upload karena diproses di browser." },
    ],
  },

  "xlsx-ke-json": {
    title: "Excel ke JSON - Ubah XLSX jadi JSON",
    description: "Konversi file Excel .xlsx/.xls jadi JSON. Tiap sheet jadi objek JSON sendiri dengan nama sheet sebagai key. Gratis, langsung di browser.",
    h1: "Excel ke JSON",
    body: [
      "Data yang rapi di Excel sering harus masuk ke aplikasi web atau API dalam format JSON. Tool ini membaca file .xlsx atau .xls kamu lalu mengubah tiap sheet jadi array of objects: nama kolom jadi key, tiap baris jadi satu objek. Kalau workbook-nya punya beberapa sheet, hasilnya satu objek JSON berisi nama-sheet: [baris].",
      "Nilai formula sudah diambil sebagai hasil akhirnya (bukan teks rumusnya), jadi kamu nggak perlu mikirin apakah selnya formula atau angka biasa. Sheet kosong tetap muncul sebagai array kosong, dan sel yang kosong jadi null biar struktur objeknya konsisten antar baris.",
      "File Excel diproses sepenuhnya di browser memakai library xlsx lokal — tidak ada upload ke server, gratis, dan hasil .json-nya langsung bisa diunduh.",
    ],
    faq: [
      { q: "Bentuk JSON hasilnya gimana?", a: "Satu objek: { \"Nama Sheet\": [ {kolom: nilai, ...}, ... ] }. Sheet pertama juga ada di dalamnya." },
      { q: "Formula Excel ikut?", a: "Hasil hitungannya yang keluar, bukan teks rumusnya." },
      { q: "File .xls lama bisa?", a: "Bisa, selama masih format Excel biner yang didukung library-nya." },
      { q: "File saya diunggah?", a: "Tidak. Pembacaan workbook terjadi di browser kamu." },
    ],
  },

  "json-ke-xlsx": {
    title: "JSON ke Excel - Ubah JSON jadi XLSX",
    description: "Ubah array objek JSON jadi file Excel .xlsx beneran. Objek multi-key otomatis jadi banyak sheet. Gratis tanpa upload di browser.",
    h1: "JSON ke Excel",
    body: [
      "Respons API, hasil scraping, atau ekspor database biasanya berupa array of objects — format yang susah dibuka orang non-teknis. Tool ini mengubah array itu jadi workbook .xlsx beneran yang bisa langsung dibuka di Excel, Google Sheets, atau Numbers.",
      "Strukturnya otomatis kebaca: array of objects jadi satu sheet dengan key jadi header kolom. Kalau JSON-nya berbentuk objek berisi array per key (misal key hutang: [...], key piutang: [...]), tiap key jadi sheet terpisah — cocok buat data multi-kategori. Objek tunggal juga bisa, keluar jadi satu baris.",
      "Nama sheet dipotong maksimal 31 karakter sesuai batas format Excel. Prosesnya lokal di browser kamu, file JSON nggak pernah diunggah ke server mana pun, dan hasilnya gratis tanpa watermark.",
    ],
    faq: [
      { q: "Format JSON apa yang diterima?", a: "Array of objects (paling umum), objek berisi array per key (jadi banyak sheet), atau objek tunggal." },
      { q: "Bisa multi-sheet?", a: "Bisa. Objek berisi array per key otomatis jadi satu sheet per key." },
      { q: "Kolomnya dari mana?", a: "Dari key tiap objek. Urutan kolom ngikutin kemunculan key pertama." },
      { q: "File JSON diunggah?", a: "Tidak. Konversinya berlangsung di browser kamu." },
    ],
  },

  "scan-dokumen": {
    title: "Scan Dokumen - Foto Jadi PDF Putih ala Scanner",
    description: "Scan dokumen dari kamera atau galeri: ukuran & rasio foto tetap (nggak dipotong), latar luar kertas diputihkan, preview dulu sebelum download. Gratis tanpa upload.",
    h1: "Scan Dokumen",
    body: [
      "Foto kertas dokumen sering keliatan kusam dan latarnya gelap. Tool ini memprosesnya kayak CamScanner: kertasnya dideteksi, latar di luar kertas (meja, bayangan) diputihkan total, dan tulisan tetap tegas. Ukuran dan rasio file yang kamu drop TIDAK diubah — nggak ada crop, jadi nggak ada tulisan yang kepotong. Foto papan tulis juga bisa: papan dan glare lampu diratakan jadi putih bersih. Sebelum download, hasilnya tampil dulu sebagai preview (halaman 1, 2, ...) dengan efek garis scan.",
      "Dua cara masukin foto: langsung lewat kamera HP (tombol \"Ambil foto langsung dari kamera\") atau pilih dari galeri, boleh banyak sekaligus buat dokumen multi-halaman. Foto HEIC dari iPhone juga otomatis kebuka. Semua prosesnya jalan di browser kamu, foto nggak pernah diunggah ke server mana pun.",
      "Ukuran dan rasio file tidak diubah — foto 12 MP tetap 12 MP, cuma warna latarnya yang diputihkan. PDF-nya pakai halaman A4 (landscape kalau fotonya lebar), gambar di-fit utuh dengan margin tipis jadi nggak kepotong waktu dibuka atau dicetak. Kualitas JPEG default 80 biar tulisan tetap tajam; bisa diturunkan kalau butuh file lebih kecil.",
    ],
    faq: [
      { q: "Foto saya diunggah ke server?", a: "Tidak. Pemutihan latar dan kompresi semuanya berjalan di browser kamu." },
      { q: "Hasilnya bisa kecil file-nya?", a: "Bisa. Atur slider kualitas JPEG makin rendah makin kecil; default 60 biasanya cukup buat hasil tajam ratusan KB per halaman." },
      { q: "Foto HP yang miring gimana?", a: "Foto dipakai apa adanya: rasio dan seluruh tepi dokumen tetap utuh, nggak ada auto-crop yang bisa motong tulisan." },
      { q: "Bisa langsung dari kamera?", a: "Bisa, lewat tombol kamera di halaman ini (khusus HP). Dari galeri juga bisa, bahkan banyak file sekaligus." },
      { q: "Foto iPhone format HEIC bisa?", a: "Bisa, otomatis dikonversi ke JPEG dulu selesai diproses." },
    ],
  },
};
