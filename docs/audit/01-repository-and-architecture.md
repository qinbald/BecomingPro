# Repositori dan arsitektur

Basis audit `main` di `7871b22` (recons cod), setelah `3549ca0` (MateriV1) dan `c2a12e0` (F). Working tree bersih pada awal audit. Baseline normatif [PRD v2](../PRD.md) dan [AGENTS](../../AGENTS.md), dengan kontrak [1A](../phase-1a-api.md), [1B](../phase-1b-api.md), [1C](../phase-1c-practice.md), [1D](../phase-1d-api.md), serta keputusan historis [ADR](../decisions/).

| Lapisan | Implementasi | Penilaian |
| --- | --- | --- |
| Runtime | Next 16.5.3 App Router, React 19.3.1, custom Node HTTP, TS strict, Tailwind 4.3.5 dan CSS | Cocok untuk satu pengguna lokal. Server render data sebelum hidrasi, client menangani interaksi. |
| Domain | `lib/server` untuk data, `lib/learning` untuk progres/pencarian, `lib/practice` untuk latihan murni | Akses DB di sisi server. Dashboard dan hub memakai service. Roadmap dan Library merakit query Prisma sendiri sehingga aturan urut/proyeksi tersebar. |
| Validasi dan persistensi | Zod 4.6.7, Prisma 7.10.1 + adapter better-sqlite3, dua migration SQLite | Sembilan model bisnis. Transaksi dan CHECK DB melengkapi validasi runtime. Kuota backup dan mutasi belum memakai invariant yang sama. |
| Konten | `prisma/seed`, `content/updates`, renderer Markdown React dan diagram SVG inline | Materi terpisah dari domain, aset tidak membutuhkan CDN. Parser Markdown khusus membawa biaya pemeliharaan. |
| Pengujian | Vitest 5.1.2, Playwright 1.66.1, fixture migrasi + seed | Baik untuk alur utama. Skenario koleksi panjang, recovery lewat kuota, dan Topic Hub mobile belum dicakup suite historis. |

Tidak terlihat kebutuhan microservice, state global, mesin pencarian eksternal, atau backend per latihan. Lockfile cocok dengan versi langsung di [package.json](../../package.json). Review import dan konfigurasi menunjukkan peran bagi dependency inti, adapter, build, lint, dan tes. Tidak ada dasar menghapus dependency dari audit ini. Rute pembacaan kompatibilitas API yang jarang dipanggil UI didokumentasikan di laporan backend. Arsip ZIP handover, salinan direktori handover, dan arsip logika practice adalah artefak tracked di luar jalur runtime yang diperiksa. Bundel membuat ruang pencarian repositori lebih berisik, khususnya karena ada beberapa salinan paket konten.

## Dokumentasi dan kesinambungan

[README](../../README.md) menjelaskan bootstrap, loopback, lokasi database, opsi environment, backup/recovery, dan tes. [Panduan konten](../CONTENT-INTEGRATION.md) serta [Batch 01](../content/NetPath-Batch-01-Integration.md) membantu agent memahami batas data dan prosedur dry-run. [Implementation](../Implementation.md) adalah prompt rencana dengan kontrak awal dan perlu dibaca bersama kontrak yang diimplementasikan. [Roadmap](../roadmap.md), [test plan](../test-plan.md), [status sesi](../SESSION-STATUS.md), dan kedua handover merekam milestone berbeda. Angka lama seperti jumlah tes dan berkas screenshot di jalur ignored adalah catatan historis. Klaim seluruh halaman bebas overflow dan aksesibilitas penuh terlalu luas. Laporan ini menjadi bukti audit terbaru. Ketika dokumentasi ditata kembali, tandai snapshot historis dan tautkan laporan ini dari status aktif. Lihat [temuan](07-findings-and-priorities.md).
