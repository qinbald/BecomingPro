# NetPath Practical

NetPath adalah ruang belajar jaringan lokal untuk satu pengguna. **Beranda** menampilkan topik untuk dilanjutkan dan progres. **Roadmap** menampilkan urutan modul dan peta alur yang bisa dibuka sesuai kebutuhan. **Materi** menampilkan kartu pelajaran siap baca, outline dan jalur pemula. Di halaman topik, checklist, visual, catatan dan referensi dibuka sebagai panel pendamping. Menu **Alat** membuka Catatan, Referensi, dan Latihan. Gunakan **Ctrl+K** untuk pencarian global dan ikon **Pengaturan** untuk tema, waktu, penyimpanan serta Data & Cadangan.

[Rancangan antarmuka](docs/learning-ui-design.md) · [Kontrak 1A](docs/phase-1a-api.md) · [Kontrak 1B](docs/phase-1b-api.md) · [Kontrak 1C](docs/phase-1c-practice.md) · [Kontrak 1D](docs/phase-1d-api.md)

## Run locally

Use Node.js 24 and pnpm 12.14.0. Run the following commands from the directory containing this README.

~~~powershell
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
pnpm dev
~~~

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). On Windows, use the `pnpm.cmd` launcher if PowerShell blocks `pnpm.ps1`. To run a production build locally, stop the dev server, then run `pnpm build` and `pnpm start`.

Defaults work without an environment file. Copy [.env.example](.env.example) to `.env` to customize them. `APP_ORIGIN` accepts canonical HTTP on `127.0.0.1` with an explicit non-default port. Set it to a free port if 3000 is occupied, then open that exact address. The startup scripts validate the configuration and print the address. Use one serving process and stop it before running migrations or seeding.

## Database and recovery

The default SQLite path resolves to `D:\Data Engineer\ILUSTRASI\JaringanKomputer\data\netpath.db` in this workspace. `DATA_DIR` can name a private local directory relative to the project or an absolute path. `DATABASE_URL=file:./netpath.db` names the file directly within that directory. Keep the directory and its SQLite sidecars private. On Windows, filesystem permissions come from the parent directory's ACL.

`pnpm db:migrate` menerapkan migrasi dan menghasilkan Prisma Client. Pada jalur baru, proses ini mencadangkan berkas kosong secara eksklusif untuk kompatibilitas Prisma CLI di Windows. `pnpm db:seed` memvalidasi paket kurikulum, mencocokkan dua identitas Phase 0 yang diketahui, dan menambah record yang belum ada dalam satu transaksi. Eksekusi ulang mempertahankan materi, progres, dan checklist pengguna. Konflik identitas lain membatalkan transaksi dan dilaporkan oleh perintah seed. Untuk paket pembaruan materi kurasi eksplisit (mis. Batch 01), jalankan `pnpm content:dry-run <paket.json>` secara read-only, tinjau `planDigest` dan ringkasan `ELIGIBLE`/`CONFLICT`, lalu terapkan secara eksplisit saat aplikasi berhenti melalui `pnpm content:apply <paket.json> --plan-digest <planDigest>` (otomatis membuat dan memverifikasi cadangan Phase 1D di `data/recovery/` sebelum transaksi). Hentikan aplikasi sebelum menjalankan migrasi, seed, atau apply konten.

Phase 1D menyediakan ekspor dan pemulihan snapshot JSON portabel melalui `/settings` serta endpoint `/api/backup/export`, `/api/backup/preview`, dan `/api/backup/restore` (batas: 5 MiB/gambar, 32 MiB total gambar, 12 MiB metadata non-biner, 64 MiB total snapshot). Sebelum mengganti data (replace-only dengan konfirmasi `REPLACE MY DATA`), server otomatis menulis dan memverifikasi cadangan pra-restore di `<DATA_DIR>/recovery/pre-restore-*.json`. Berkas recovery dipertahankan secara permanen (tidak dihapus otomatis) agar pemilik dapat memulihkan keadaan sebelumnya secara manual lewat `/settings` bila diperlukan. Untuk salinan offline penuh, hentikan NetPath beserta perintah maintenance lalu salin seluruh direktori data privat beserta berkas sidecar SQLite.

The loopback listener and Host/Origin checks enforce the local deployment boundary. Access assumes a trusted local machine. Application requests and the normal startup path run offline after setup. The locked dependency install can download the native SQLite binding and Prisma migration engine.

## Checks

Untuk memeriksa paket materi Batch 01 pada database yang dikonfigurasi, jalankan `pnpm content:dry-run content/updates/netpath-fundamentals-batch-01.json` setelah Prisma Client tersedia. Perintah membuka SQLite read-only dan menampilkan UUID, versi topik, klasifikasi, kuota, serta digest rencana tanpa menampilkan isi materi pengguna. [Panduan paket](docs/content/NetPath-Batch-01-Integration.md)

~~~powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
pnpm test:e2e
~~~

Tests create isolated databases under `.test-data`. The E2E command requires the production build. Playwright uses installed Microsoft Edge on Windows. Elsewhere, install Chromium with `pnpm exec playwright install chromium`. Set `NETPATH_BROWSER_CHANNEL=chrome` for installed Google Chrome. Set `NETPATH_TEST_SERVER=dev` to run the same smoke tests against the dev server.

The direct versions and lockfile pin Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.5, Prisma 7.10.1, Zod 4.6.7, Vitest 5.1.2, and Playwright 1.66.1. ESLint 9.39.5 matches the peer ranges of the Next.js lint plugins. See the [test record](docs/test-plan.md) for results and the [foundation decision](docs/decisions/0001-local-foundation.md) for the runtime and schema choices.
