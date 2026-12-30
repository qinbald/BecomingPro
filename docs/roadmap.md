# NetPath roadmap

## Phase 0 review gate

The foundation includes a local Next.js App Router shell, a persistent dark/light/system selector, a guarded settings endpoint, and the first Prisma SQLite migration. The starter seed contains one module, one outline topic, and one unchecked outcome. Learning progress starts at zero. The locked dependencies and isolated suites run on the inspected Windows workspace.

The Phase 0 slice contributes storage prerequisites for P01–P03 and theme persistence for P08. The [test record](test-plan.md) maps the rest of the acceptance criteria to their scheduled slices. The [foundation decision](decisions/0001-local-foundation.md) records the phased schema, local request boundary, and Windows implementation choices.

Pemilik menyetujui Phase 1A. Integrasi backend menyediakan kurikulum, dashboard, roadmap, materi, status, dan checklist melalui [kontrak AGY](phase-1a-api.md).

Backend Phase 1B selesai dan terverifikasi pada database terisolasi serta migrasi non-destruktif database lokal. Cakupan Phase 1B mencakup tabel dan API untuk catatan pribadi (dengan konflik versi optimistik), sumber belajar bawaan dan pribadi, ilustrasi (`BUILTIN`, `IMAGE`, `LINK`) beserta inspeksi biner gambar dan kuota atomik 32 MiB, pencarian global literal, serta `recentNotes` pada dashboard. Kontrak untuk integrasi antarmuka AGY terdokumentasi di [kontrak API Phase 1B](phase-1b-api.md) dan keputusan teknis di [ADR 0002](decisions/0002-phase-1b-capture.md).

Phase 1C selesai dan terverifikasi pada domain logic pure TypeScript serta antarmuka latihan (`/practice` dan `/learn/[topicId]` untuk self-check, renderer Markdown aman, dan tautan latihan terkait) tanpa mengubah skema database. Laporan gate dan pemisahan status penerimaan backend vs UI tercatat di [kontrak & gate Phase 1C](phase-1c-practice.md) dan [ADR 0003](decisions/0003-phase-1c-practice.md).

Phase 1D (Data Safety, Portable Backup & Settings) selesai dan terverifikasi pada backend dan halaman `/settings` melalui database uji terisolasi (ekspor/pratinjau/restore JSON portabel dengan validasi ketat, pre-restore recovery atomik + verifikasi checksum, rollback transaksi, `RESTORE_STALE`, rotasi `workspaceEpoch` / `WORKSPACE_RELOADED`, ringkasan penyimpanan nyata, preferensi tema & zona waktu, serta ekspor catatan individual Markdown). Kontrak dan keputusan arsitektur tercatat di [kontrak API Phase 1D](phase-1d-api.md) dan [ADR 0004](decisions/0004-phase-1d-backup-and-settings.md). Antarmuka penuh Phase 1A/1B (Dashboard, Roadmap, Library, Notes, Resources, Search) belum dibangun sehingga MVP penuh (`T13`–`T14`) belum diklaim selesai.

| Slice | Scope | State |
| --- | --- | --- |
| Phase 0 | Local runtime, schema, seed, minimal shell and theme, verification | Verified and at owner review |
| 1A | P01–P03 integrasi kurikulum dan API alur belajar | Backend lulus gate; antarmuka penuh belum dibangun |
| 1B | P03–P05 dan P07 ilustrasi, gambar, sumber belajar, catatan, pencarian | Backend terverifikasi; renderer Markdown aman tersedia; antarmuka penuh belum dibangun |
| 1C | P06 self-check, IPv4 Subnet Lab, dan Packet Journey | Domain logic & UI latihan terverifikasi |
| 1D | P08 settings, storage usage, portable JSON export/preview/restore & recovery | Backend & UI `/settings` terverifikasi (`P08`, `T11`, `T12`); berhenti di gate 1D menunggu persetujuan pemilik & pelengkapan UI 1A/1B sebelum klaim MVP penuh (`T13`–`T14`) |
