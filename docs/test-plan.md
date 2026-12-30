# Phase 0 verification

## Environment

30 December 2026 on Windows x64, PowerShell 5.1, Node 24.18.0, and pnpm 12.14.0. The initial workspace held the three specification files. The database and browser suites used separate disposable SQLite files under `.test-data`. The browser tests used installed Microsoft Edge with the app bound to an allocated `127.0.0.1` port.

## Command results

| Command | Result | Evidence |
| --- | --- | --- |
| `pnpm install` | PASS | Installed the pinned dependencies and Windows native SQLite binding in the initially empty project. |
| `pnpm install --frozen-lockfile --offline` | PASS | Installed 541 locked packages into a fresh temporary workspace and removed it afterward. |
| `pnpm install --frozen-lockfile` | PASS | The final exact ESLint pin kept the same resolved versions. The updated lockfile passed pnpm supply-chain checks after refreshing registry metadata. |
| `pnpm peers check` | PASS | No unresolved peer dependencies after selecting the ESLint major supported by the Next plugins. |
| `pnpm audit --prod` | PASS | The registry returned no known vulnerabilities for the locked production dependencies. |
| `pnpm db:migrate`, twice | PASS | Applied `20261230000000_foundation` to a fresh isolated database and reported no pending migrations on rerun. |
| `pnpm db:seed`, twice | PASS | Inserted five starter rows, then reported that no changes were needed. |
| `pnpm lint` | PASS | Zero errors or warnings. |
| `pnpm typecheck` | PASS | Generated Prisma and Next route types, then ran strict TypeScript. |
| `pnpm test` | PASS | 30 unit cases for config, Host/Origin validation, JSON limits and decoding, and the bounded write queue. |
| `pnpm test:integration` | PASS | 3 SQLite cases for migration and seed, relational and CHECK constraints, and conflict preservation. |
| `pnpm build` | PASS | Next.js Webpack production build completed. |
| `pnpm test:e2e` | PASS | 2 production-mode tests for the loopback HTTP boundary and the rendered shell. |
| `$env:NETPATH_TEST_SERVER = 'dev'` then `pnpm test:e2e` | PASS | The same 2 tests passed against the development server. |

The migration and seed smoke used `DATA_DIR=.test-data/phase0-fresh` and `DATABASE_URL=file:./foundation.sqlite`. The integration suite confirmed that reseeding preserves edited title, Markdown, status, outcome, theme, and workspace metadata. It also verified restrictive foreign keys, a scoped unique slug, SQLite CHECK constraints, WAL, the 1.5-second busy timeout, and successful `integrity_check` and `foreign_key_check`.

The HTTP test asserts 403 for wrong Host, wrong forwarded host, foreign Origin and missing mutation Origin, 409 for a stale epoch, 413 for oversized declared or streamed JSON, and 503 when a second SQLite connection holds the write lock. It checks private cache headers and the absence of permissive CORS. The browser test checks a visible keyboard focus ring, a labelled theme selector, text contrast of at least 4.5:1 in both palettes, a 390px viewport without horizontal overflow, no third-party requests, and theme persistence across a server restart.

Rendered evidence is stored locally by Playwright. [Desktop 1440px, dark](../test-results/production/foundation-shows-a-keyboar-1db15-ent-light-and-system-themes/desktop-1440.png), [mobile 390px, light](../test-results/production/foundation-shows-a-keyboar-1db15-ent-light-and-system-themes/mobile-390.png).

Initial attempts exposed a Prisma Windows fresh-file error, blocked Turbopack loopback workers, and a production 500 when the native SQLite adapter was bundled. The final runs use exclusive file reservation, Webpack, and native adapter loading. The restricted shell denied loopback client connections, so Playwright was rerun with loopback and headless Edge access. The installed ESLint 9 release is marked deprecated upstream. The current Next lint plugins declare peers through major 9.

## PRD acceptance coverage

| PRD | Phase 0 evidence | Remaining acceptance |
| --- | --- | --- |
| P01 | The seed stores zero understood topics. | Dashboard, Continue selection, archive-aware counts and status updates in 1A. |
| P02 | Ordered relation, scoped unique slug, restricted deletion, and stable unchecked outcome. | Roadmap UI, CRUD, status/filter behavior, independent checks and archive handling in 1A. |
| P03 | One starter topic stored as OUTLINE. | Topic hub and actual lessons in 1A, safe rendering, images and ten ready lessons by 1B. |
| P04 | Scheduled for 1B. | Note editing, conflicts, search and archival. |
| P05 | Scheduled for 1B. | Reference links, citations, validation and topic linkage. |
| P06 | Scheduled for 1C. | Practice and self-check journeys. |
| P07 | Scheduled for 1B. | Search, ranking, archiving and keyboard behavior. |
| P08 | Dark/light/system selection persists across reload and restart. | Full settings, storage usage, export, restore, and recovery in 1D. |

T01 passed for the Phase 0 seed. T02 and T04 cover database constraints here, with archive and application behavior scheduled for 1A. T09 passed for the shell and settings route, with private file, search, export and restore routes added later. T14 covers the rendered shell only. T03, T05–T08, and T10–T13 have their feature checks scheduled for subsequent slices. Full MVP acceptance remains pending at the Phase 0 gate.

## Phase 1A — Verifikasi backend

| Perintah | Hasil aktual |
| --- | --- |
| `pnpm.cmd lint` | Lulus tanpa error atau warning. |
| `pnpm.cmd typecheck` | Lulus, termasuk tipe rute Next dan Prisma. |
| `pnpm.cmd test` | 41/41 lulus. |
| `pnpm.cmd test:integration` | 4/4 lulus pada SQLite terisolasi. |
| `pnpm.cmd db:seed` dua kali | Lulus, impor pertama menambah 14 modul, 90 topik, 110 outcome. Eksekusi kedua menambah nol. |
| `pnpm.cmd build` | Lulus, rute dashboard, modul, topik, dan outcome tersedia dalam build produksi. |
| `pnpm.cmd test:e2e` | 3/3 lulus terhadap build produksi dengan port loopback terisolasi. Dua tes regresi Phase 0 dan satu perjalanan API pembelajaran. |

| Kondisi database | Modul | Topik | Outcome | READY | OUTLINE |
| --- | ---: | ---: | ---: | ---: | ---: |
| SQLite kosong setelah seed | 14 | 90 | 110 | 10 | 80 |
| Fixture SQLite Phase 0 setelah seed | 14 | 90 | 111 | 9 | 81 |
| Database lokal baru `data/netpath.db` | 14 | 90 | 110 | 10 | 80 |

Ketiganya memiliki satu Preference dan satu AppMeta. Database lokal diinisialisasi setelah pengujian terisolasi dan pemeriksaan bahwa berkas sebelumnya belum ada. Pembacaan ulang mendapati 90 `NOT_STARTED`, nol outcome dicentang, `integrity_check` bernilai `ok`, dan `foreign_key_check` kosong. Paket memuat 30 self-check dalam 10 materi READY. Pengulangan seed pada fixture Phase 0 mempertahankan draf, status, bookmark, versi topik, outcome yang telah dicentang, dan preferensi. Uji slug milik record lain membuktikan seed membatalkan transaksi tanpa menambah record.

Benturan yang dipetakan berasal dari modul UUID `83010c15-890c-4f40-aebc-32f5e89e9cee` dengan slug lama `foundations` dan slug paket `dasar-jaringan`, serta topik `perangkat-dan-topologi` dengan UUID Phase 0 `4d707cb8-ce44-4d68-8a59-c3c804ef5141` dan UUID paket `b57fe5a3-a57a-5096-b53b-1344cc243be8`. Fixture lama mempertahankan kedua identitas lama dan mengaitkan tiga outcome paket ke topik yang sudah ada. Outcome lama ditempatkan bersama outcome paket. Pengisian materi READY pada record lama memerlukan persetujuan dan proses pembaruan eksplisit.

| PRD | Bukti Phase 1A | Penerimaan tersisa |
| --- | --- | --- |
| P01 | Progres awal nol, perubahan status, Continue, dan pengecualian arsip diverifikasi melalui HTTP. | Tampilan dashboard dan interaksi AGY. |
| P02 | Urutan, pencarian literal judul, filter status, perubahan status/checklist independen, arsip modul/topik, dan pemulihan topik lulus. | Tampilan roadmap dan kontrol AGY. |
| P03 | Naskah, bagian diagram teks asli, self-check, penyimpanan edit, dan konflik versi tersedia melalui API. | Pembaca/editor Markdown aman dan uji tampilan AGY. Ilustrasi gambar masuk 1B. |

T01–T04 mencakup penyimpanan inti dan T09 mencakup batas HTTP untuk rute 1A. Pemeriksaan visual Phase 1A belum dijalankan. Cakupan dan permintaan untuk AGY tercatat di [kontrak API Phase 1A](phase-1a-api.md).

## Phase 1B — Verifikasi backend

| Perintah | Hasil aktual |
| --- | --- |
| `pnpm.cmd lint` | Lulus tanpa error atau warning. |
| `pnpm.cmd typecheck` | Lulus, termasuk tipe rute Next dan Prisma Client 9 model. |
| `pnpm.cmd test` | 54/54 lulus (mencakup unit test Phase 0, 1A, dan 10 suite Phase 1B untuk keamanan URL/Markdown, skema, inspeksi biner PNG/JPEG/WebP, multipart berbatas, dan peringkat pencarian literal). |
| `pnpm.cmd test:integration` | 8/8 lulus pada SQLite terisolasi (termasuk simulasi upgrade non-destruktif Phase 1A → 1B, CHECK/FK constraint, idempotensi seed ilustrasi & sumber, uji balapan kuota gambar 32 MiB atomik bersamaan, pembersihan orphan gambar, kemandirian catatan, konflik versi 409, retensi arsip, dan pencarian). |
| `pnpm.cmd build` | Lulus, seluruh 17 rute API (Phase 0, 1A, dan 1B) terkompilasi dalam build produksi Webpack. |
| `pnpm.cmd test:e2e` | 4/4 lulus terhadap build produksi dengan port loopback terisolasi (termasuk `tests/e2e/capture.spec.ts` yang memverifikasi ilustrasi `BUILTIN`/`LINK`/`IMAGE`, unggah/unduh PNG/JPEG/WebP, penolakan SVG/HTML palsu, sumber belajar, catatan + konflik versi, dashboard `recentNotes`, pencarian global, penjagaan Host/Origin, dan persistensi setelah restart server; dijalankan dengan akses browser headless Edge). |
| `pnpm.cmd db:migrate` lalu `pnpm.cmd db:seed` dua kali pada `data/netpath.db` | Lulus non-destruktif. Migrasi `20261230120000_phase1b_capture` diterapkan tanpa mengubah data Phase 1A. Seed pertama menambah 10 ilustrasi bawaan dan 24 sumber katalog (`modules: 0, topics: 0, outcomes: 0`). Seed kedua menambah nol pada seluruh tabel. `integrity_check` bernilai `ok` dan `foreign_key_check` kosong. |

| PRD | Bukti Phase 1B | Penerimaan tersisa |
| --- | --- | --- |
| P03 | 10 ilustrasi `BUILTIN` terseed dari `illustrationSpecs`; dukungan `BUILTIN`, `IMAGE` (PNG/JPEG/WebP, ≤5 MiB/berkas, ≤32 MiB total atomik, inspeksi biner), dan `LINK`; metadata dan tautan catatan/sumber tersedia di `GET /api/topics/:id`; 10 materi READY tetap utuh. | Komponen visual diagram & renderer Markdown aman pada antarmuka AGY. |
| P04 | CRUD catatan pribadi (`GENERAL`/`PRACTICE`, `tagText`, `pinned`, `topicId` opsional), konflik versi optimistik `409 VERSION_CONFLICT`, arsip mempertahankan isi, retensi catatan saat topik diarsipkan, tidak memengaruhi status/checklist/materi, dan `recentNotes` pada dashboard. | Editor catatan, autosave/dirty guard, dan dialog konflik pada antarmuka AGY. |
| P05 | 24 rujukan resmi `sourceCatalog` terseed sebagai referensi global (`origin: "BUILTIN"`), CRUD sumber pribadi (`origin: "USER"`) global atau per topik, validasi URL `http/https` tanpa kredensial atau sitasi wajib, tanpa fetch/scraping otomatis. | Halaman daftar/filter referensi dan kontrol tautan aman pada antarmuka AGY. |
| P07 | `GET /api/search` mengelompokkan topik, catatan, dan sumber belajar dengan peringkat exact/prefix/contains/body, cuplikan teks polos, pencocokan literal aman wildcard/SQL, dan filter arsip. | Kotak pencarian global dan navigasi keyboard pada antarmuka AGY. |

T01, T02, T05, T06, T07, T08, dan T09 untuk cakupan backend Phase 1B seluruhnya lulus. Kontrak untuk integrasi antarmuka tercatat di [kontrak API Phase 1B](phase-1b-api.md).

## Phase 1C — Verifikasi Interactive Practice

| Perintah | Hasil aktual |
| --- | --- |
| `pnpm.cmd lint` | Lulus tanpa error atau warning. |
| `pnpm.cmd typecheck` | Lulus, mencakup tipe rute Next (`/practice`, `/learn/[topicId]`) dan Prisma Client. |
| `pnpm.cmd test` | 65/65 lulus (termasuk 11 kasus pada `tests/unit/practice.test.ts` yang mem-port seluruh 7 kasus `netpath-practice-logic.test.mjs`, `/0`/`/24`/`/26`/`/30`/`/31`/`/32`, batas unsigned 32-bit, input invalid, biner, generator & pengecek jawaban, `SAME_SUBNET`/`CROSS_SUBNET`, perubahan MAC/TTL, navigasi langkah, jalur fisik ARP, dan `selfChecksJson` rusak). |
| `pnpm.cmd test:integration` | 9/9 lulus pada SQLite terisolasi (termasuk `tests/integration/practice.test.ts` yang membuktikan latihan tidak mengubah data pengguna, simpan catatan `PRACTICE` menjaga status/versi/outcome topik, dan `readTopic` tidak crash saat `selfChecksJson` rusak). |
| `pnpm.cmd build` | Lulus, termasuk halaman `/practice`, `/learn/[topicId]`, dan seluruh 17 rute API. |
| `pnpm.cmd test:e2e` | 5/5 lulus pada build produksi dengan port loopback terisolasi dan headless Edge (`capture.spec.ts`, `foundation.spec.ts` ×2, `learning.spec.ts`, dan `practice.spec.ts` yang menguji interaksi nyata Self-Check, Safe Markdown anti-XSS & gambar terhapus/jarak jauh, tautan topik→latihan, IPv4 Subnet Lab kalkulator & latihan, simpan catatan `PRACTICE`, Packet Journey `CROSS_SUBNET`/`SAME_SUBNET` + integritas edge SVG + prev/next/reset, serta responsivitas mobile 390px tanpa error atau request eksternal). |

| PRD | Bukti Phase 1C | Penerimaan tersisa |
| --- | --- | --- |
| P06 | IPv4 Subnet Lab (`/0`–`/32`, biner, pengecualian `/31` & `/32`, catatan `/0`, mode latihan), Packet Journey (`SAME_SUBNET`/`CROSS_SUBNET`, SVG sesuai `edges`, pemisahan ARP/frame/IPv4, navigasi/reset), Self-Check manual reveal & tahan JSON rusak, tautan dari topik terkait, serta simpan eksplisit ke Note `PRACTICE` semuanya lulus di unit, integrasi, dan E2E browser. | Terintegrasi penuh ke navigasi antarmuka Phase 1A/1B ketika halaman Dashboard/Roadmap/Library/Notes/Resources dibangun. |

`T10` lulus penuh; regresi `T01`–`T09` lulus. Dokumentasi gate dan keterbatasan simulasi tercatat di [kontrak & gate Phase 1C](phase-1c-practice.md).

## Phase 1D — Verifikasi Data Safety, Backup & Settings

| Perintah | Hasil aktual |
| --- | --- |
| `pnpm.cmd lint` | Lulus tanpa error atau warning. |
| `pnpm.cmd typecheck` | Lulus, termasuk seluruh rute baru (`/settings`, `/api/backup/*`, `/api/settings/overview`, `/api/settings/preferences`, `/api/notes/[id]/export`). |
| `pnpm.cmd test` | 71/71 lulus (termasuk 6 suite pada `tests/unit/backup.test.ts`: skema snapshot, serialisasi kanonis, digest deterministik, base64 kanonis & checksum, relasi/keunikan, batas ukuran UTF-8, versi skema tidak didukung, MIME/SVG spoof, timestamp/enum/UUID invalid, dan stream berbatas). |
| `pnpm.cmd test:integration` | 11/11 lulus pada SQLite terisolasi (termasuk 2 suite `tests/integration/backup.test.ts`: round-trip export & restore dengan kesetaraan penuh seluruh 9 model + arsip + timestamp + versi + SHA-256 gambar PNG/JPEG/WebP + batas kuota tepat + ekspor catatan Markdown + file recovery valid di disk; serta uji gagal: backup rusak, gagal recovery `500 RECOVERY_FAILED`, injeksi kegagalan tengah transaksi dengan rollback utuh, `409 RESTORE_STALE`, `409 WORKSPACE_RELOADED`, dan balapan mutasi bersamaan vs restore di bawah write gate). |
| `pnpm.cmd build` | Lulus, build produksi Webpack mencakup 23 rute API dan halaman `/`, `/practice`, `/learn/[topicId]`, `/settings`. |
| `pnpm.cmd test:e2e` | 6/6 lulus pada build produksi dengan DB terisolasi & headless Edge (`backup.spec.ts`, `capture.spec.ts`, `foundation.spec.ts` ×2, `learning.spec.ts`, `practice.spec.ts`; memverifikasi alur `/settings` ekspor, file rusak, pratinjau, batal, `RESTORE_STALE`, konfirmasi `REPLACE MY DATA`, restore, pesan recovery, reload, `WORKSPACE_RELOADED`, simpan preferensi tema/zona waktu, ekspor catatan Markdown, dan responsivitas mobile 390px tanpa overflow). |

| PRD / Test | Bukti Phase 1D | Penerimaan tersisa |
| --- | --- | --- |
| `P08`, `T11`, `T12` | Lulus penuh pada unit, integrasi SQLite terisolasi, dan E2E `/settings`. Database personal `data/netpath.db` tidak disentuh untuk pengujian restore. | — |
| `T13`, `T14` | Teruji untuk shell `/`, `/practice`, `/learn/[topicId]`, dan `/settings`. | Belum diklaim tuntas sampai antarmuka lengkap Phase 1A/1B (Dashboard, Roadmap, Library, Notes, Resources, Global Search) selesai dibangun dan diuji end-to-end. |

Kontrak lengkap terdokumentasi di [kontrak API Phase 1D](phase-1d-api.md) dan [ADR 0004](decisions/0004-phase-1d-backup-and-settings.md).

## Final MVP UI/UX Integration — Verifikasi `P01`–`P08` & `T01`–`T14`

| Perintah | Hasil aktual |
| --- | --- |
| `pnpm.cmd lint` | Lulus tanpa error atau warning. |
| `pnpm.cmd typecheck` | Lulus untuk seluruh 8 halaman, komponen UI, layanan domain, dan Prisma Client. |
| `pnpm.cmd test` | 71/71 unit test lulus (`local`, `learning`, `capture`, `practice`, `backup`). |
| `pnpm.cmd test:integration` | 11/11 tes SQLite terisolasi lulus (`foundation`, `capture`, `practice`, `backup`). |
| `pnpm.cmd build` | Lulus, build produksi Webpack mencakup 8 halaman (`/`, `/roadmap`, `/learn`, `/learn/[topicId]`, `/notes`, `/resources`, `/practice`, `/settings`) dan 23 rute API. |
| `pnpm.cmd test:e2e` | 7/7 tes Playwright lulus pada build produksi & headless Edge (`backup`, `capture`, `foundation` ×2, `learning`, `practice`, dan `mvp-journey` yang menguji penuh `T13` dan `T14`). |

Bukti screenshot aktual hasil Playwright (`test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/`):
- [Dashboard 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/01-dashboard-desktop-1440.png)
- [Roadmap 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/02-roadmap-desktop-1440.png)
- [Topic Hub & Diagram Konseptual 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/03-topic-visual-desktop-1440.png)
- [Catatan 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/04-notes-desktop-1440.png)
- [Referensi 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/05-resources-desktop-1440.png)
- [Packet Journey 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/06-practice-desktop-1440.png)
- [Pengaturan & Cadangan 1440px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/07-settings-desktop-1440.png)
- [Dashboard Mobile 390px](../test-results/production/mvp-journey-T13-T14-perjal-c5b7f-onsif-dan-screenshot-aktual/08-dashboard-mobile-390.png)

Seluruh acceptance criteria MVP (`P01`–`P08` dan `T01`–`T14`) telah lulus pada pengujian terisolasi dengan `0` page error, `0` request eksternal, kontras AA ≥ 4.5:1 (tema gelap & terang), navigasi keyboard, dialog konfirmasi, serta responsivitas mobile 390px bebas overflow di seluruh halaman.

## Content Batch 01 — Gate 1

Basis repo `main@c2a12e0` di `D:\Data Engineer\ILUSTRASI\JaringanKomputer`. Handover, panduan, dan JSON ditemukan di folder ekstraksi paket lalu disalin ke jalur yang disebut handover. UI dan kontrak MVP yang ada tetap digunakan.

Dry-run read-only pada `data/netpath.db` menghasilkan 11 `ELIGIBLE`, 0 `ALREADY_APPLIED`, 0 `CONFLICT`, dan 0 `SKIP`. Sebelas target berstatus aktif dan berversi 1. Database berisi 90 topik dengan 10 `READY` dan 80 `OUTLINE`. Proyeksinya 21 `READY` dan 69 `OUTLINE` dengan 226.830 byte metadata dari batas 12.582.912 byte.

- Digest paket tervalidasi `239f14840a66cd9821f3d7f4bdb47dedff07f2348d10f7efb725540e5bf341c5`
- Digest rencana personal `693d00fb8f172111e9c80feccbe65d4f7c73c5792529b11f2441baa6e3f9f24c`
- Perintah `pnpm.cmd content:dry-run content/updates/netpath-fundamentals-batch-01.json`

Apply pada fixture seed baru menghasilkan 21 `READY` dan 69 `OUTLINE`. Fixture upgrade Phase 0 menghasilkan 20 `READY` dan 70 `OUTLINE`. Masing-masing memperbarui 11 topik, lalu menghasilkan nol perubahan dan nol kenaikan versi pada pengulangan. Uji SQLite membandingkan snapshot sebelum dan sesudah, termasuk progres, catatan, checklist, bookmark, referensi, byte gambar, ilustrasi, preferensi, dan epoch. Uji tambahan meliputi edit pengguna, UUID hilang, slug/induk salah, arsip, versi basi, batas metadata, input berbahaya, dan rollback saat pembaruan kedua dipaksa gagal.

| Perintah | Hasil aktual |
| --- | --- |
| `pnpm.cmd lint` | Lulus (0 error, 0 warning). |
| `pnpm.cmd typecheck` | Lulus. |
| `pnpm.cmd test` | 71/71 lulus. |
| `pnpm.cmd test:integration` | 16/16 lulus, termasuk 5 kasus Batch 01 (fixture fresh & legacy, konflik/arsip/rollback, validasi/kuota, dan uji CLI `scripts/content-apply.ts` pada DB terisolasi dengan backup tervalidasi). |
| `pnpm.cmd build` | Lulus pada Next.js Webpack produksi (8 halaman + 23 rute API). |
| `pnpm.cmd test:e2e` | 8/8 lulus penuh dalam satu eksekusi di build produksi & headless Edge (`backup`, `capture`, `content-batch`, `foundation` ×2, `learning`, `mvp-journey` T13/T14, dan `practice` termasuk perbaikan hidrasi SSR `SafeInternalImage`). |

Apply personal menunggu persetujuan Gate 1. Setelah disetujui, jalankan `pnpm.cmd content:apply content/updates/netpath-fundamentals-batch-01.json --plan-digest 693d00fb8f172111e9c80feccbe65d4f7c73c5792529b11f2441baa6e3f9f24c` (dengan aplikasi berhenti) yang otomatis mengekspor & memvalidasi cadangan Phase 1D ke `data/recovery/netpath-backup-fundamentals-batch-01-<UTC>-<id8>.json` sebelum transaksi atomik. Database personal baru dibuka read-only dalam tahap ini. Praktik Packet Tracer dan Wireshark tidak dijalankan.
