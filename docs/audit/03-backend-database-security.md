# Backend, database dan keamanan

## Inventaris aktual

Ada 23 file route handler. Kolom UI menunjukkan pemakaian yang ditemukan di aplikasi. HTTP GET yang berguna untuk kontrak dan tes dapat tetap tersedia walau halaman membaca service langsung.

| Path di bawah /api | Metode | Pemakaian |
| --- | --- | --- |
| /dashboard | GET | API baca. Dashboard server memakai service |
| /modules | GET, POST | GET API baca. POST Roadmap |
| /modules/:id | PATCH, DELETE | Roadmap, edit dan arsip |
| /topics | GET, POST | GET API baca. POST Roadmap |
| /topics/:id | GET, PATCH | Hub dan Roadmap. Baca detail juga via service |
| /topics/:id/opened | POST | Topic Hub, Continue |
| /topics/:id/outcomes | GET, POST | GET API baca. Tambah di hub |
| /outcomes/:id | PATCH, DELETE | Roadmap/Hub, checklist dan hapus butir |
| /topics/:id/illustrations | GET, POST | GET API baca. Unggah/tambah di hub |
| /illustrations/:id | PATCH, DELETE | API edit. Hub menghapus |
| /images/:id | GET | Hub dan gambar lokal Markdown |
| /notes | GET, POST | Daftar API. Pembuatan Notes, Hub dan Practice |
| /notes/:id | GET, PATCH, DELETE | Draft konflik, edit dan arsip |
| /notes/:id/export | GET | Unduh Markdown |
| /resources | GET, POST | Daftar API. Pembuatan di Resources/Hub |
| /resources/:id | GET, PATCH, DELETE | API baca. UI edit/read/arsip |
| /search | GET | Dialog global |
| /settings | GET, PATCH | Pengaturan lama/kompatibilitas, selektor tema |
| /settings/overview | GET | Ringkasan storage Settings |
| /settings/preferences | PATCH | Tema dan zona waktu Settings |
| /backup/export | GET | Unduh snapshot |
| /backup/preview | POST | Pratinjau Settings |
| /backup/restore | POST | Restore dengan konfirmasi dan digest |

`learning-http.ts` memusatkan UUID/query/body, no-store, envelope dan error umum. API list memakai `data/meta`, detail/mutasi umumnya `data`, binary/export memakai body file, dan no-content memakai 204. Tema lama memiliki error wrapper terpisah. Modul dan catatan arsip menggunakan DELETE, topik menggunakan PATCH ber-versi. POST pembuatan umumnya dapat menghasilkan record kedua ketika dikirim ulang, terutama judul berulang dengan slug hasil suffix. UI mengunci tombol saat menunggu, tanpa idempotency key. CAS melindungi edit Catatan dan Topik. Write gate dibatasi per proses. SQLite WAL, FK dan transaksi melindungi persistensi. Jalankan maintenance saat server berhenti sesuai README.

## Database personal (read-only)

Python sqlite3 dengan `mode=ro&immutable=1` dan `PRAGMA query_only=ON`. WAL 0 byte sebelum dan sesudah. Ukuran dan hash file utama sama sebelum/sesudah. `integrity_check = ok`, `foreign_key_check` kosong. File utama 368.640 byte (90 halaman × 4.096 byte, freelist 0), SHM 32.768 byte, WAL 0 byte. SQLite memiliki sembilan tabel bisnis dan `_prisma_migrations`. Migrasi `20261230000000_foundation` dan `20261230120000_phase1b_capture` tercatat selesai tanpa rollback.

| Module | Topic | Outcome | Note | Resource | Illustration | Image | Preference | AppMeta |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 | 90 | 110 | 0 | 24 | 10 | 0 | 1 | 1 |

10 READY, 80 OUTLINE, seluruh 90 aktif dan NOT_STARTED. IN_PROGRESS, UNDERSTOOD, REVIEW masing-masing 0. Checklist 0/110 tercentang. Module, Topic, Note, Resource masing-masing 0 arsip. Seluruh ilustrasi BUILTIN. BLOB gambar 0 byte. Tidak terdeteksi ID non-UUID pada entitas atau judul topik duplikat dalam satu modul dengan pemeriksaan `lower(title)`. Preference dan AppMeta singleton memakai key `local`. Preferensi terang, Asia/Jakarta, lastOpened terisi dan lolos FK. Seed v3, schema v1, panjang epoch 36. Epoch aktual tidak disalin ke laporan.

PK setiap tabel. Slug Module unik, Topic unik per module. Foreign key RESTRICT pada relasi topik/anak, gambar/referensi, dan lastOpened. Note/Resource opsional. Indeks urutan modul/topik/outcome/ilustrasi, status topik, arsip catatan/sumber, FK topik gambar dan hash gambar. CHECK dari SQL memvalidasi enum, boolean, ukuran dan kombinasi ilustrasi. Runtime memvalidasi UUID, self-check, URLs, waktu, dan aturan aplikasi. Seed dipanggil ulang hanya di fixture dan mempertahankan edit. Dua migrasi menambah tabel tanpa reset. Pemeriksaan Git tidak menemukan file SQLite atau .env personal tracked.

## Keamanan dan safety

- Loopback 127.0.0.1 dan pemeriksaan Host/Origin/forwarded di custom HTTP serta handler privat. Request lintas origin, mode nonlokal, dan epoch basi dicakup suite. Model mengasumsikan OS lokal tepercaya.
- React Markdown tanpa raw HTML, URL ber-allowlist HTTP/HTTPS, gambar hanya URL API lokal, dan query Prisma/SQL tagged template atau pencocokan literal. Audit defensif melalui code review dan suite repo. Tidak ada pemindaian host eksternal.
- Unggahan raster per-byte dan dimensi. Tidak menerima klaim MIME begitu saja. 5 MiB/gambar, 32 MiB total atomik, `nosniff`. Filename sanitasi, UUID untuk akses, BLOB sehingga URL file tidak memakai path pengguna. Pemeriksaan file recovery menjaga path containment, direktori dan penulisan eksklusif.
- Metadata, stream multipart dan snapshot dibatasi sebelum parsing. Gate diambil setelah body diterima. Memori di bawah request sah paralel besar belum diukur. Respons kesalahan umum menyembunyikan stack di jalur yang direview, log menggunakan kode/request ID.
- Backup konsisten membaca transaksi, memvalidasi schema/UUID/FK/hash dan epoch. Restore reverse-FK, rollback dan stale-preview ditest. Recovery dicek byte dan hash, tetapi tidak dicek terhadap batas import. [AUD-01](07-findings-and-priorities.md#aud-01--recovery-dapat-ditolak-oleh-importer) mendokumentasikan kehilangan jalur pemulihan lewat aplikasi pada fixture. Batas jumlah record juga hanya tervalidasi saat pemrosesan snapshot. Penanganan data yang sudah melewati kuota harus didesain sebelum memblokir write baru.
- Search dan daftar terfilter memakai select tanpa BLOB dan tidak menunjukkan loop query per record pada service yang diperiksa. Global search memproses semua teks aktif per query, kemudian menyortir dan baru memotong hasil. Paging API tidak membatasi kerja internal. UI daftar memotong sebelum filtrasi, sehingga ada gap navigasi berbeda.
