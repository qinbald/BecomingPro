# Performa dan pengujian

## Lingkungan dan hasil ulang

Windows build 26300, Intel Core i5-12450H, sekitar 7,70 GiB RAM terlapor oleh Node, Node.js 24.18.0, pnpm 12.14.0, Edge headless. Suite mutatif menggunakan direktori unik `.test-data/suite-*`. Bukti browser tambahan menggunakan server produksi pada port loopback sementara. Lint, typegen, build, Prisma generate dan screenshot menghasilkan artefak build/tes lokal. Sandbox awal menolak penulisan Prisma generated dengan EPERM. Perintah berhasil setelah izin eksekusi. Unit dan lint berhasil pada eksekusi awal.

| Perintah | Hasil audit |
| --- | --- |
| `pnpm.cmd lint` | PASS, exit 0 |
| `pnpm.cmd typecheck` | PASS, exit 0 setelah Prisma generate dan Next typegen |
| `pnpm.cmd test` | PASS, 71/71, 5 file, Vitest 1,98 s |
| `pnpm.cmd test:integration` | PASS, 16/16, 5 file, Vitest 55,52 s |
| `pnpm.cmd build` | PASS, Webpack compile 32,7 s. Trace Next 73,03 s, 8 halaman dan 23 route handler |
| `pnpm.cmd test:e2e` | PASS, 8/8, 1,8 menit |
| `PRAGMA integrity_check` / `foreign_key_check` | PASS, personal read-only. `ok` dan hasil FK kosong |
| Browser tambahan 32 navigasi, data growth, dan regresi | FAIL untuk gap pada matriks. 32/32 HTTP 200, overflow pada 1 kombinasi |
| Oracle IPv4 | PASS, 132 kasus dibandingkan dengan Python `ipaddress` pada mask, network, alamat terakhir, broadcast, rentang usable dan dua hitungan |

Suite E2E lulus untuk backup, capture, Batch 01, foundation (dua tes), learning, MVP journey, dan practice. Empat kegagalan acceptance berasal dari observasi tambahan. Nama suite atau jumlah assertions tidak digunakan sebagai bukti cakupan otomatis.

## T01–T14

| ID | Status | Bukti dan cakupan |
| --- | --- | --- |
| T01 | PASS | Foundation dan capture integration, migrasi ulang dan seed idempoten, edit/legacy tetap ada. Setup install dari nol tidak diulang karena dependency locked sudah tersedia. |
| T02 | PASS | FK, CHECK, uniqueness, arsip induk, retensi catatan mandiri. Personal `foreign_key_check` kosong. |
| T03 | PASS | Unit prioritas Continue dan denominator kosong, HTTP progres/archive, E2E restart dan pembaruan Dashboard. |
| T04 | PASS | HTTP status, checklist independen, validasi dan konflik topik diuji pada skenario learning. Kelengkapan badge READY adalah gap terpisah pada P03. |
| T05 | FAIL | Persistensi, CAS, arsip dan validasi lulus suite. Browser tambahan membuktikan draf berubah hilang saat reload tanpa prompt. |
| T06 | FAIL | Ranking, literal match, hasil kosong, arsip dan pencarian isi lulus pada cakupan suite. Untuk record di luar 100 hasil daftar, hasil tidak membuka record tujuan. |
| T07 | PASS | Unit Markdown/URL, allowlist dan snippet. Tes HTTP/UI renderer dan URL invalid. Tidak ada uji penetrasi eksternal. |
| T08 | PASS | MIME raster, dimensi, ukuran, limit stream, kuota total atomik dan orphan cleanup di suite. |
| T09 | PASS | Loopback dan Origin/Host/forwarded, request invalid, mode, epoch basi. Konfigurasi lokal resmi yang diuji. |
| T10 | PASS | Unit generator, checker, edge case, Packet Journey dan self-check. 132 perbandingan IPv4 independen. E2E practice. |
| T11 | PASS | Round-trip fixture yang sesuai kuota dan kesetaraan SHA-256 gambar di integration. |
| T12 | FAIL | Rollback, stale preview, konkurensi dan error recovery lulus suite. Kasus workspace di atas kuota berhasil replace tetapi recovery ditolak importer. |
| T13 | PASS | E2E perjalanan utama Dashboard, Roadmap, Hub, capture, Search, Practice serta restore ke DB terpisah. Save PRACTICE diuji di spec tersendiri. |
| T14 | FAIL | 7 halaman utama 390 px lulus suite, focus/theme dan enam pasangan kontras per tema ≥ 4,5:1 pada shell. Audit menyertakan topic detail, menemukan 640/390 px dan fokus lepas dari modal. |

## Pengukuran produksi

Satu sesi browser yang sama, fixture seed plus 101 catatan sintetis dan koleksi referensi tambahan, satu kunjungan per kombinasi. Waktu navigasi mengukur dari sebelum `page.goto` hingga event load. TTFB memakai `performance.navigation.responseStart`. Cache browser dan server mulai hangat setelah rute pertama. Angka adalah rentang sampel dari satu sesi.

| Lebar | Navigasi min–maks | TTFB min–maks | Catatan |
| ---: | ---: | ---: | --- |
| 1440 | 309–1283 ms | 95–726 ms | Dashboard pertama 1283 ms. Halaman lain 309–439 ms. |
| 1280 | 199–298 ms | 59–96 ms | 8 respons HTTP 200. |
| 768 | 244–332 ms | 63–129 ms | 8 respons HTTP 200. |
| 390 | 244–500 ms | 56–208 ms | Notes 500 ms. Satu halaman overflow. |

Startup sampai `/api/settings` siap 2.864 ms. Empat request search loopback 26–73 ms (subnet 26 ms, query kosong hasil 45 ms, dua record lama 38/73 ms). `.next/static/chunks` berisi 52 berkas JavaScript berjumlah 1.233.366 byte mentah. Angka mencakup seluruh direktori chunk. Transfer awal per halaman belum diukur. Database personal 368.640 byte, tanpa BLOB gambar. Diagram orisinal dirender inline dari modul TSX.

Peningkatan koleksi menambah proyeksi Server Components yang dibawa ke client, biaya scan teks per pencarian, dan kerja serialisasi snapshot dengan image base64. Tidak terlihat pola query di dalam loop ranking. Belum diukur: konsumsi RAM/puncak heap dan GPU browser, ukuran transfer terkompresi per rute, rerender React, latency percentile/kuota gambar penuh paralel, screen reader, touch fisik, rekam profil bundle, cold install bersih, dan jaringan/alat vendor eksternal. Tidak ada stress test pada database personal.
