# NetPath roadmap

## Phase 0 review gate

The foundation includes a local Next.js App Router shell, a persistent dark/light/system selector, a guarded settings endpoint, and the first Prisma SQLite migration. The starter seed contains one module, one outline topic, and one unchecked outcome. Learning progress starts at zero. The locked dependencies and isolated suites run on the inspected Windows workspace.

The Phase 0 slice contributes storage prerequisites for P01–P03 and theme persistence for P08. The [test record](test-plan.md) maps the rest of the acceptance criteria to their scheduled slices. The [foundation decision](decisions/0001-local-foundation.md) records the phased schema, local request boundary, and Windows implementation choices.

Pemilik menyetujui Phase 1A. Integrasi backend menyediakan kurikulum, dashboard, roadmap, materi, status, dan checklist melalui [kontrak AGY](phase-1a-api.md).

Backend Phase 1B selesai dan terverifikasi pada database terisolasi serta migrasi non-destruktif database lokal. Cakupan Phase 1B mencakup tabel dan API untuk catatan pribadi (dengan konflik versi optimistik), sumber belajar bawaan dan pribadi, ilustrasi (`BUILTIN`, `IMAGE`, `LINK`) beserta inspeksi biner gambar dan kuota atomik 32 MiB, pencarian global literal, serta `recentNotes` pada dashboard. Kontrak untuk integrasi antarmuka AGY terdokumentasi di [kontrak API Phase 1B](phase-1b-api.md) dan keputusan teknis di [ADR 0002](decisions/0002-phase-1b-capture.md).

Phase 1C selesai dan terverifikasi pada domain logic pure TypeScript serta antarmuka latihan (`/practice` dan `/learn/[topicId]` untuk self-check, renderer Markdown aman, dan tautan latihan terkait) tanpa mengubah skema database. Laporan gate dan pemisahan status penerimaan backend vs UI tercatat di [kontrak & gate Phase 1C](phase-1c-practice.md) dan [ADR 0003](decisions/0003-phase-1c-practice.md).

Phase 1D (Data Safety, Portable Backup & Settings) selesai dan terverifikasi pada backend dan halaman `/settings` melalui database uji terisolasi (ekspor/pratinjau/restore JSON portabel dengan validasi ketat, pre-restore recovery atomik + verifikasi checksum, rollback transaksi, `RESTORE_STALE`, rotasi `workspaceEpoch` / `WORKSPACE_RELOADED`, ringkasan penyimpanan nyata, preferensi tema & zona waktu, serta ekspor catatan individual Markdown). Kontrak dan keputusan arsitektur tercatat di [kontrak API Phase 1D](phase-1d-api.md) dan [ADR 0004](decisions/0004-phase-1d-backup-and-settings.md).

Integrasi UI/UX Final MVP telah selesai untuk seluruh 8 rute halaman (`/` Dashboard, `/roadmap`, `/learn` Library, `/learn/[topicId]` Topic Hub 5-tab, `/notes`, `/resources`, `/practice`, `/settings`), pencarian global `Ctrl+K`, serta 10 diagram konseptual SVG orisinal sesuai `illustrationSpecs` tanpa mengubah skema database maupun API backend yang sudah diverifikasi. Seluruh pengujian `P01`–`P08` dan `T01`–`T14` lulus penuh pada build produksi dan database uji terisolasi.

| Slice | Scope | State |
| --- | --- | --- |
| Phase 0 | Local runtime, schema, seed, minimal shell and theme, verification | Verified |
| 1A | P01–P03 kurikulum, dashboard, roadmap, materi, status, checklist (backend + UI) | Verified |
| 1B | P03–P05 dan P07 ilustrasi konseptual & gambar lokal, sumber belajar, catatan, pencarian global (backend + UI) | Verified |
| 1C | P06 self-check, IPv4 Subnet Lab, dan Packet Journey (domain logic + UI) | Verified |
| 1D | P08 settings, storage usage, portable JSON export/preview/restore & recovery (backend + UI) | Verified |
| MVP Release | Integrasi penuh P01–P08 & T01–T14 (desktop 1440px, mobile 390px, aksesibilitas, round-trip terisolasi) | Verified — siap review akhir pemilik |
| Content Batch 01 | Networking Fundamentals, 11 topik existing | Gate 1 — persetujuan sebelum apply personal |

## Penyederhanaan antarmuka belajar

Navigasi utama sekarang berisi Beranda, Roadmap, dan Materi. [Rancangan kartu dan interaksi](learning-ui-design.md) mencatat hierarki tampilan, panel pendamping dan keadaan layar sempit. Peta alur tersedia dari Roadmap. Tema, penyimpanan dan Data & Cadangan dapat ditemukan dari Pengaturan.

| PRD | Cakupan perubahan |
| --- | --- |
| P01–P02 | Lanjut Belajar, progres aktual, review ketika ada isinya, dan pengelolaan modul dari menu kontekstual. |
| P03 | Kartu materi siap baca, daftar outline terpisah, bacaan dengan diagram inline dan panel pendamping. |
| P04–P07 | Catatan dibuka saat dipilih, filter referensi dilipat, kartu latihan terkait, dan pencarian keyboard dalam dialog. |
| P08 | Preferensi dan cadangan dikelompokkan. Cakupan perbaikan ini berada pada antarmuka. |

Verifikasi antarmuka memakai Edge dan SQLite terisolasi. `pnpm.cmd lint`, `pnpm.cmd typecheck`, `pnpm.cmd build`, 81 unit test, dan 8 Playwright E2E lulus. Perjalanan browser mencakup materi, checklist, gambar, catatan, referensi, pencarian, latihan, backup/restore, fokus keyboard, dan cek overflow di 390, 768, 1280, serta 1440 px. [Pratinjau hasil render](learning-ui-design.md#pratinjau-yang-dirender-aplikasi).

Integrasi SQLite lulus 16/16 dengan `pnpm.cmd test:integration --maxWorkers=1`. Konfigurasi worker default menghasilkan 15/16 karena skenario migrasi dan seed ulang melewati timeout 30 detik. Build produksi berhasil setelah cache Webpack dipindahkan ke direktori uji dan build diulang.

Gate berikutnya adalah review tampilan dengan pemilik. Risiko jalur recovery pada workspace yang melampaui batas metadata memerlukan pekerjaan data safety terpisah.

P03 / T14 — Panel Visual diperlebar dan panel pendamping mendukung layar penuh. Lint, build produksi, dan E2E `mvp-journey` lulus. Diagram topologi diuji tanpa geser horizontal pada 768 dan 1280 px, serta pada 390 px dalam mode layar penuh. [Pratinjau topologi](learning-ui-preview/topologi-panel-lebar.png).

## Phase 1 · P03 — Ilustrasi outline dan panduan penggunaan

[README](../README.md) memuat instalasi, contoh sesi, navigasi P01–P08 dan pemulihan. Visual tambahan ditentukan dari ID dan slug topik bawaan pada halaman belajar. Tidak ada migrasi, penulisan ilustrasi ke SQLite atau perubahan status konten.

| Kriteria | Bukti |
| --- | --- |
| P03 · Visual awal dan pemisahan outline | Uji unit mencocokkan 90 topik dengan 10 ilustrasi seed, 79 diagram alur atau perbandingan, dan satu oktet interaktif. |
| P03 · Interaksi bacaan dan panel | E2E `concepts` di Edge menguji [DHCP relay](learning-ui-preview/relay.png), pilihan rute, keyboard, hasil konversi dan lebar 390 serta 1440 px. |
| P01–P08 · Regresi perjalanan belajar | E2E `mvp-journey` lulus dengan SQLite terisolasi. |

Lulus pada perubahan ini — `pnpm.cmd lint`, `pnpm.cmd test` (82/82), `pnpm.cmd build` termasuk TypeScript dan `pnpm.cmd test:e2e concepts mvp-journey --reporter=list` (2/2). Tautan berkas lokal README valid. Typecheck terpisah, suite integrasi dan E2E lain tidak dijalankan ulang. Langkah berikutnya adalah meninjau isi ilustrasi per modul sebelum mengembangkan outline menjadi pelajaran lengkap.

## Phase 1 · P03 dan P06 — Sebelum praktik

P03 menampilkan alat opsional dan satu pengingat per topik dari `lib/learning/practice-reminders.ts` untuk 90 topik bawaan. Topik pribadi mendapat pengingat umum. P06 memakai tautan ke bagian latihan untuk 12 topik yang sudah memiliki latihan terkait. Tidak ada migrasi atau perubahan data pengguna.

Lulus — `pnpm.cmd lint`, `pnpm.cmd test` (83/83), `pnpm.cmd build` termasuk TypeScript, dan `pnpm.cmd test:e2e concepts practice.spec --reporter=list` (2/2, Edge dan SQLite terisolasi). Pemeriksaan meliputi pengingat DHCP relay, lebar 390 px, navigasi ke latihan, Packet Journey dan penyimpanan catatan latihan. Suite integrasi dan E2E lainnya tidak dijalankan ulang. Berikutnya tinjau rekomendasi alat saat memperbarui isi tiap modul.

## Phase 1 · P03 — Kartu bacaan berurutan

Halaman topik membentuk kartu dari judul Markdown tingkat 1 dan 2. Kartu berdampingan pada desktop dan tersusun vertikal pada layar sempit. Panah menautkan bagian berikutnya sesuai urutan dokumen. Ilustrasi mendapat satu baris penuh. Isi tersimpan dan skema tetap sama.

Lulus — lint setelah perbaikan arah panah, 83 uji unit, build produksi termasuk TypeScript, E2E Edge terisolasi `concepts` dan `mvp-journey` (2/2), serta pengulangan `concepts` dengan tema terang (1/1). Pengujian mencakup posisi kartu, fokus keyboard, lebar diagram dan overflow halaman. Suite integrasi dan E2E lainnya tidak diulang. Berikutnya tinjau kenyamanan membaca pada [desktop](learning-ui-preview/reading-flow-1440.png), [tablet](learning-ui-preview/reading-flow-768.png) dan [ponsel](learning-ui-preview/reading-flow-390.png).
