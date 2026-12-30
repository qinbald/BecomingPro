# NetPath Practical — Handover Codex: Content Batch 01 & Final MVP
Tanggal konteks: 30 Desember 2026 (Asia/Jakarta). Status berdasarkan laporan AGY, bukan audit langsung repository Windows.
Pemilik: Stevan. Tujuan: ruang belajar jaringan komputer pribadi berbahasa Indonesia, praktis dan relevan dengan dunia kerja.

## 1. Tugas aktif dan batasan
Tugas Codex sekarang adalah **Content Development Batch 01**: mengintegrasikan 11 naskah OUTLINE yang sudah dikurasi ChatGPT ke Topic existing. Ini bukan fase baru backend, bukan rebuild aplikasi, bukan pengembangan AI tutor.
Final MVP UI/UX Phase 1A/1B masih menunggu penerimaan; AGY bertanggung jawab atas desain visual dan integrasi UI. Jangan mengulang fase 0–1D; jangan mengambil alih desain AGY. Jika AGY telah mengubah file atau menyelesaikan sebagian UI, inspeksi perubahan aktual dan pertahankan. Jangan menyatakan T13/T14 lulus tanpa pengujian nyata. Jika ditemukan bug yang memblokir integrasi, perbaiki minimal sesuai kontrak dan rekam ADR bila perubahan material. Jangan mengerjakan Batch 02 secara otomatis.

## 2. Fakta proyek dari laporan terakhir
Workspace Windows yang sebelumnya dilaporkan: `D:\Data Engineer\ILUSTRASI\JaringanKomputer`. Pastikan root yang dibuka Codex merupakan repo aktual; tidak perlu menggunakan path tersebut bila lokasi berubah.

| Fase | Status dilaporkan | Lingkup |
|---|---|---|
| Phase 0 | VERIFIED | Foundation, konfigurasi, SQLite/Prisma, guard, seed |
| 1A | backend VERIFIED | Dashboard, roadmap, topic, outcome, learning state |
| 1B | backend VERIFIED | Note, Resource, Illustration, Image, search, recentNotes |
| 1C | domain + practice UI VERIFIED | Subnet Lab, Packet Journey, self-check, safe Markdown, practice Note |
| 1D | backend + settings UI VERIFIED | Portable backup v1, preview, restore, recovery, preferences, Markdown export |
| Full MVP | PARTIAL (last report) | Dashboard/roadmap/library/notes/resources/global search UI dan alur T13/T14 belum seluruhnya diterima |
| Content Batch 01 | Curated, not integrated | 11 lesson updates, 33 self-check, 36 URL referensi unik, 11 visual brief |

Baseline laporan Phase 1D: 71 unit, 11 integration, 6 E2E lulus; lint/typecheck/build lulus; 23 rute API. DB personal terakhir dilaporkan tidak tersentuh oleh restore test. 9 model: Module, Topic, Outcome, Note, Resource, Image, Illustration, Preference, AppMeta. DB baru yang telah diseed: 14 modul, 90 topik, 110 outcome, 10 READY, 80 OUTLINE, 10 ilustrasi, 24 sumber. Jangan asumsikan jumlah/progres sekarang sama, karena pemilik atau AGY mungkin sudah mengedit. Fixture legacy pernah menghasilkan 111 outcome dan 9 READY/81 OUTLINE karena topik Phase 0 dipertahankan. Slug modul foundations lama dipertahankan; alias topik perangkat-dan-topologi pernah diremap ke UUID lama di fixture. Batch 01 menargetkan 11 OUTLINE berbeda, tetapi masih memerlukan preflight UUID/moduleId/slug.

## 3. Sumber kebenaran dan dokumen yang wajib dibaca
Jangan menimpa atau mengganti dokumen repository yang telah ada. Paket handover ini hanya menambah konteks.
1. Aturan eksekusi: `AGENTS.md` aktual, termasuk instruksi yang lebih spesifik dalam subfolder.
2. Spesifikasi: `docs/PRD.md`, `docs/Implementation.md`, `docs/CONTENT-INTEGRATION.md`.
3. Status: `docs/roadmap.md`, `docs/test-plan.md`, `README.md`, `docs/decisions/` (ADR 0002–0004 dan ADR lain).
4. Kontrak existing: `docs/phase-1a-api.md`, `docs/phase-1b-api.md`, `docs/phase-1c-practice.md`, `docs/phase-1d-api.md`.
5. Kode: `prisma/schema.prisma`, migrations, `prisma/seed/foundation.ts`, `prisma/seed/netpath-curriculum-id.ts`, `lib/server/seed.ts`, `lib/server/seed-data.ts`, `lib/server/learning.ts`, `lib/server/backup.ts`, `lib/server/workspace.ts`, validation schemas, centralized write gate, API route handlers dan test aktual.
6. **Input baru**: `content/updates/netpath-fundamentals-batch-01.json`, `docs/content/NetPath-Batch-01-Integration.md`.
Jika dokumen hilang, laporkan nama/path dan cari padanan aktual; jangan mengarang kontrak. PRD menentukan scope, repo aktual menentukan signature, schema dan test runner; laporkan konflik, jangan melonggarkan invariant untuk memaksa integrasi.

## 4. Arsitektur/invariant yang sudah disepakati
- Next.js App Router + TypeScript + Prisma/SQLite + Zod, single owner, lokal 127.0.0.1. API guard Host/Origin, no permissive CORS. Tidak ada database server, Redis, cloud, auth baru, telemetry, remote fetch.
- Kurikulum Module→Topic→Outcome. Satu bodyMarkdown tiap Topic. Status kesiapan materi OUTLINE/READY dipisahkan dari status belajar NOT_STARTED/IN_PROGRESS/UNDERSTOOD/REVIEW. Outcome boolean independen, tidak ada auto-mastery. UUID/slug/order/relasi dan data personal stabil. Archive bukan hard delete.
- Data steady: seed insert missing, idempotent; tidak mengupdate isi record existing. Topic/Note CAS expectedVersion, 409 VERSION_CONFLICT, centralized withWriteGate, SQLite transaction/FK. Jangan nested lock. Epoch valid untuk mutasi normal; restore merotasi workspaceEpoch, 409 WORKSPACE_RELOADED pada tab lama.
- Ilustrasi BUILTIN/IMAGE/LINK; allowlist diagramKey; PNG/JPEG/WebP, 5 MiB per file, 32 MiB total, metadata 12 MiB, snapshot 64 MiB; jangan ubah quota. Markdown aman, no raw HTML, no remote image otomatis. Visual brief bukan kolom DB.
- Practice pure TypeScript di browser; no score DB; no traffic/device access. Catatan PRACTICE dibuat hanya eksplisit.
- Backup format netpath-practical schemaVersion 1, eksport consistent snapshot, preview validates, incoming/current digest, konfirmasi replace-only, recovery privat verified sebelum transaction restore, no auto seed, data personal jangan dipakai uji restore. Endpoint aktual /api/backup/export, /api/backup/preview, /api/backup/restore; /api/settings/overview, /api/settings/preferences, /api/notes/[id]/export. Pertahankan legacy /api/settings sesuai ADR 0004.
- Bahasa Indonesia untuk seluruh pengalaman pengguna; istilah networking English bila lazim. Materi orisinal dari referensi tepercaya. Sumber di bagian Sumber; tidak perlu menambah Resource records untuk tautan yang sudah ada di naskah.

## 5. Isi paket Batch 01
| Modul | Target slug |
|---|---|
| Dasar jaringan | lan-wan-wlan, media-dan-ethernet, bandwidth-latency, fisik-dan-logis |
| OSI/TCP-IP | port-dan-socket, icmp-dan-mtu |
| Pengalamatan IP | biner-dan-desimal, alamat-ip-khusus, vlsm, agregasi-prefix, ipv6-addressing |

JSON format netpath-content-update, version 1, batchId fundamentals-batch-01. Setiap update memuat topicId, moduleId, topicSlug, title, expected, replacement, sources, visualBrief. Expected adalah nilai lima field kurasi seed awal yang dibaca; replacement adalah materi baru (summary, prerequisiteText, bodyMarkdown, selfChecksJson, contentState). selfChecksJson **string JSON** array 3 objek {question, answer}. Sumber dan visualBrief tidak dimasukkan sebagai field Topic. Paket bukan snapshot backup.
Naskah memiliki Tujuan/Konsep/Cara kerja/Ilustrasi/Contoh/Kesalahan umum/Latihan/Sumber, diagram teks, 33 soal, 36 referensi unik. Riset: IETF/RFC Editor, IANA, Cisco, Microsoft Learn, Wireshark. Contoh subnet/VLSM/IPv6 telah diuji dengan Python ipaddress di lingkungan pembuat paket; praktik eksternal dan validasi DB belum dijalankan di repo Windows. Jangan mengklaim capture/latihan benar-benar executed jika tidak. Tidak ada file gambar final.

## 6. Instruksi eksekusi Codex
### Tahap A — Audit read-only
- Inspeksi git status, lingkungan, root, docs, package scripts, schema/seed dan DB path existing. Jangan revert pekerjaan AGY atau user. Jangan mengubah file tidak terkait.
- Pastikan package dan guide ada pada path di atas. Validasi format/versi, nilai expected/replacement strict whitelist, UUID/uniqueness, Markdown, self-check, panjang field, metadata quota. Gunakan schema/domain validators yang sudah ada.
- Untuk setiap target, verifikasi identitas UUID+moduleId+slug, active parent/topic. Bandingkan lima field kurasi aktual byte/value exact dengan expected/replacement, bukan sekadar contentState. Record missing/mismatch atau archive → conflict/skip; jangan tebak mapping. Semua replacement sama → ALREADY_APPLIED (no write); exact expected dan active → ELIGIBLE; perubahan lain → CONFLICT. Rekam versi aktual dan identitas snapshot rencana. Hanya tampilkan field yang berbeda, bukan isi pribadi.
- Dry-run tidak boleh menulis DB, lastOpened, status, preference atau epoch. Jika validator menolak materi, laporkan, jangan silently truncate/relax.

### Tahap B — Implementasi kecil dan test isolated
- Gunakan service yang sudah ada jika cukup. Bila perlu, tambahkan satu util/script offline maintenance yang reusable untuk paket content update berformat sama, bukan endpoint publik/import arbitrary DB. Gunakan tooling existing, Zod, write gate, transaction, CAS. CLI harus berjalan hanya ketika app dan writer lain berhenti. Jangan memakai perubahan schema.
- Terapkan pada fixture isolated fresh seed dan Phase 0 legacy; uji konflik edit, missing UUID/slug/module, archive, already-applied, simulasi stale version/two writes, invalid data dan batas quota, failure di tengah apply, rollback utuh. Test preservasi status/progres/outcome checked/notes/bookmark/relasi/preference/image/resource/epoch. Tidak menghapus atau reset DB personal.
- Bila Batch 01 dapat diterapkan semua dan baseline sesuai 10 READY/80 OUTLINE, target fresh 21 READY/69 OUTLINE dari 90; jumlah modul/outcome/ilustrasi/resource tetap. Angka aktual bisa berbeda. Rerun zero writes/zero version increments. Jangan menambah topik/outcome/resource/illustration otomatis.
- Jalankan lint, typecheck, unit, integration, build, e2e sesuai package.json. Pada Windows gunakan pnpm.cmd bila PowerShell membatasi pnpm.ps1. Test restore hanya DB terisolasi. Jika blocked, nyatakan tidak dijalankan; jangan mengklaim pass.

### Gate 1 — Persetujuan sebelum data personal
Berhenti setelah preflight personal read-only + implementasi/test terisolasi. Laporkan rencana apply, eligible/already/conflict/skip, status tes dan lokasi backup yang akan digunakan. Minta persetujuan pemilik. Persetujuan untuk mengerjakan kode tidak berarti persetujuan menimpa data. Jangan apply personal otomatis.

### Tahap C — Apply setelah pemilik setuju
- Buat/validasi portable snapshot Phase 1D dari DB personal; pastikan file valid, private, dapat dipakai recovery. Jangan log payload; jika backup gagal, berhenti. Koordinasikan satu writer, jangan melakukan CLI write bersamaan dengan aplikasi.
- Di dalam write gate/transaction, reevaluasi identity, archived state, expected values dan CAS version seluruh item yang disetujui; batalkan batch jika plan berubah. Update hanya lima field whitelist + updatedAt/version sesuai domain. Jangan overwrite conflict atau reset. Apply seluruh item approved eligible atomik, rollback jika satu gagal. ALREADY_APPLIED zero mutation.
- Periksa integrity/FK, counts, isi konten, JSON, progress dan data yang harus dipertahankan. Jalankan dry-run ulang; eligible yang telah sukses harus ALREADY_APPLIED.
- Dokumentasikan workflow instalasi baru (seed awal, apply paket explicit), catat batch tanpa otomatis menaikkan seedVersion/manipulasi AppMeta. Perbarui test-plan/roadmap/README dengan status aktual.

## 7. UI/UX dan alur MVP
AGY tetap pemilik desain. Codex cukup memastikan data dan kontrak backend tetap kompatibel. Bila tampilan telah ada, lakukan read-only smoke test pembaca materi baru dan self-check; jangan mengganti desain.
Kriteria penuh MVP T13/T14 belum boleh diklaim berdasarkan backend. T13: dashboard→roadmap→topic→status/checklist→note/resource/visual→search→practice→backup/restore isolated. T14: desktop/mobile, keyboard, focus, contrast, error/loading/empty state, no dead controls. Bila ada UI belum tersedia, catat sebagai pending untuk AGY. Jangan mengerjakan batch konten berikutnya sebelum laporan acceptance.

## 8. Instalasi
Tidak ada package npm/pnpm/Python atau database baru yang wajib untuk batch ini. Gunakan lockfile, runtime dan dependency yang sudah ada; bila node_modules hilang, ikuti setup README dan lockfile. Jangan upgrade dependency secara oportunistik.
Opsional untuk belajar (bukan dependency proyek): Cisco Packet Tracer via https://www.netacad.com/resources/lab-downloads ; Wireshark via https://www.wireshark.org/download.html . Pengguna dapat menginstal keduanya di Windows secara manual. Jangan unduh installer ke repo atau menginstal tanpa persetujuan. PowerShell/ipconfig/ping/netstat/tracert ada pada Windows. Tidak perlu GNS3/EVE-NG/VM atau Docker untuk batch 01, terutama laptop 8 GB RAM.

## 9. Format laporan akhir
- Root repo, commit/branch (jika ada), status phase berdasarkan bukti aktual, docs yang ditemukan/hilang.
- File yang berubah dan alasan; tidak ada perubahan schema kecuali keputusan baru yang disetujui.
- Dry run, eligible/already/conflict/skip dan versi/identitas rencana tanpa isi pribadi.
- Hasil setiap perintah test: PASS/FAIL/NOT RUN dan alasan; DB isolated versus personal dibedakan.
- Backup personal yang valid (jika apply disetujui), jumlah applied, jumlah READY/OUTLINE aktual, preservasi data, idempotensi.
- Kekurangan/risiko, langkah owner approval yang masih perlu, status penerimaan UI oleh AGY.
- Berhenti di gate. Jangan push, deploy, reset atau melompat ke batch lain tanpa arahan.

## 10. Instruksi pendek untuk menugaskan agent
"Baca docs/NETPATH-CODEX-HANDOVER.md secara penuh, lalu seluruh dokumen yang diwajibkan di sana. Jalankan Content Development Batch 01 tahap A dan B dengan paket JSON dan panduan kurasi existing. Jangan mulai ulang fase backend yang telah berjalan; jangan mengambil alih desain AGY. Kerjakan inspeksi, implementasi integrasi aman dan pengujian di fixture terisolasi, lalu berhenti di Gate 1 untuk persetujuan sebelum menyentuh isi database personal. Laporkan hasil aktual dan jangan mengarang."
