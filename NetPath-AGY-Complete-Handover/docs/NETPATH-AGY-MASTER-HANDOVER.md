# NETPATH PRACTICAL — MASTER HANDOVER AGY
**Tanggal konteks:** 30 Desember 2026 WIB. **Owner:** Stevan Immanuel Simbolon.
**Agent penerus:** Antigravity (AGY).
**Tujuan:** melanjutkan seluruh proyek secara mandiri, termasuk riset dan kurasi pembelajaran, integrasi, serta finalisasi UI. Dokumen ini menggantikan pembagian tugas lama ChatGPT/Codex/AGY; tidak menggantikan PRD, AGENTS.md, kontrak backend, atau ADR yang telah disetujui. Tidak diperlukan riwayat chat untuk menjalankan handover ini.

## 1. Visi, keputusan produk, dan scope
Owner ingin menguasai jaringan komputer untuk bersaing sebagai Network Engineer, Network Administrator, NOC Engineer, serta memiliki kemampuan praktik dan troubleshooting. NetPath adalah alat belajar pribadi, bukan proyek software tanpa akhir. Awalnya tracker materi, kemudian dipilih **Practical Hybrid**: tracker + wiki teknis + catatan + sumber + ilustrasi + dua praktik ringan. Bahasa Indonesia, istilah teknis Inggris bila lazim. Aplikasi lokal satu pengguna; tidak ada SaaS, akun, AI tutor, sync cloud, gamification, XP, exam engine, full network simulator. Jangan berpindah ke PRD v1.
Perangkat owner dilaporkan Windows, RAM 8 GB, Intel i5-12450H, integrated GPU. Jaga beban ringan dan gunakan dependency existing. Jangan menginstal tooling berat tanpa kebutuhan.
Mandat AGY sekarang:
- Teruskan finalisasi UI/UX berdasarkan PRD dan kontrak aktual, dengan kebebasan visual; gunakan data nyata.
- Integrasikan paket Batch 01 yang telah diriset. Jangan menulis ulang 11 naskah yang telah dikurasi tanpa alasan.
- Setelah gate dan persetujuan, lanjutkan riset, kurasi dan pembuatan paket konten untuk batch berikutnya dengan metode di bagian 8. AGY sekarang dapat menangani substansi pembelajaran juga, bukan hanya UI.
- Fokus kualitas pembelajaran dan keamanan data; jangan mengembangkan fitur baru sebelum MVP diterima.
- Tidak perlu meminta ChatGPT lama menyusun materi lagi. Gunakan sumber primer yang dapat diperiksa. Jangan mengaku sudah browsing jika tool riset tidak tersedia.
Jika dokumen Codex handover lama sudah ada di repo, gunakan sebagai arsip teknis; instruksi pembagian peran lama tidak lagi berlaku. Tetap baca AGENTS.md dan patuhi batasan repo. Jangan mengubah milestone yang sudah diverifikasi tanpa bukti.

## 2. Fakta proyek dari laporan terakhir
Workspace Windows yang sebelumnya dilaporkan: `D:\Data Engineer\ILUSTRASI\JaringanKomputer`. Pastikan root yang dibuka AGY merupakan repo aktual; tidak perlu menggunakan path tersebut bila lokasi berubah.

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

## 6. Instruksi eksekusi Batch 01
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



## 7. Final MVP UI/UX (tanggung jawab AGY)
Penerimaan UI 1A/1B masih pending berdasarkan laporan terakhir. Inspeksi aktual dulu karena mungkin sudah ada pengerjaan baru. Lengkapi P01–P08, bukan sekadar mockup:
- P01 Dashboard: continue sesuai prioritas PRD; progress nyata UNDERSTOOD/active, queue review, recent notes max 5; empty state, tidak ada statistik fiktif.
- P02 Roadmap: modul dan topik sesuai order, filter/search, status empat tingkat, checklist independen, create/edit/archive/reorder sesuai API. Archived ancestor tidak ikut progress; note retained.
- P03 Library /learn dan topic hub /learn/[topicId]: materi, visual, catatan, referensi, latihan, status dan outcome; Markdown aman, loading/error/empty yang nyata; editor dan CAS, draf tidak hilang. READY bukan mastery. Ilustrasi trusted BUILTIN menggunakan diagramKey sesuai allowlist; IMAGE raster lokal, LINK safe external. Jangan render remote image otomatis.
- P04 Notes: standalone/topic-linked, GENERAL/PRACTICE, pin/tag/archive/search, edit-preview, version conflict 409 dan draf. Ekspor Markdown individual. Jangan mengubah status karena catatan.
- P05 Resources: global/topic-linked, URL/citation, type, status SAVED/READ, search/filter, safe links tanpa scraping.
- P06 Practice: pertahankan IPv4 Subnet Lab, Packet Journey, Self Check existing; jangan hitung algoritme ulang di UI; save note eksplisit, tanpa penyimpanan skor. Gunakan accessible text alternative.
- P07 Search: grouped search, actual API, hasil aktif, max 25/grup sesuai kontrak, navigasi keyboard, no fake result, quick capture.
- P08 Settings: theme/timezone/storage info, export/import preview, konfirmasi penggantian, recovery, stale preview, stale epoch, reload dan error. Jangan ubah mekanisme restore atau guard.
Desain: workspace belajar yang tenang, jelas, nyaman dibaca, navigasi cepat, desktop-first dan mobile responsive. Gunakan typography hirarki natural, monospace IP/CLI, status semantik dengan label; hindari admin-template, decorative KPI, badge tanpa arti, filler, fitur mati. Dark/light/system, reduced motion, keyboard/focus/label, kontras AA. Visual orisinal sesuai data, bukan salinan desain proprietary. UX, layout, animasi, iconography ditentukan AGY berdasarkan PRD.
Acceptance T13: dashboard→roadmap→topic→check/status→note/resource/visual→search→practice→backup/restore, dengan DB isolated dan persist/restart. T14: actual desktop/mobile (390px dan desktop 1440 sesuai PRD), keyboard access, focus, labels, contrast, dialog, empty/error/loading, semua kontrol berfungsi. Screenshot aktual dan evidence. Jangan klaim full MVP jika satu bagian belum tersedia. Jalankan T01–T14 yang relevan dan regresi; test data personal dilarang untuk restore.
Kerjakan UI dan kurasi sebagai workstream terpisah; jangan memperluas API/skema semata untuk desain. Jika API kurang, inspeksi dan usulkan perubahan kecil yang sesuai PRD. Jangan menimpa pekerjaan paralel. Jangan merilis publik.

## 8. Metode kurasi pembelajaran bagi AGY (berlaku semua batch)
**Goal:** pemula mengerti *mengapa*, *bagaimana*, dan *kapan*; kemudian mampu praktik dan mendiagnosis masalah. Ringkas tanpa menyembunyikan detail penting maupun pengecualian. Bukan ringkasan AI dari satu blog.
1. Inspeksi roadmap/seed dan status aktual; pilih satu domain kecil, 5–12 topik yang saling berkaitan. Jangan menambah topic jika sudah ada konsep ekuivalen. Pilih existing OUTLINE dahulu; deepening konten READY yang disunting hanya dengan approval.
2. Buat research log per topik: judul sumber, penerbit, URL spesifik, section/RFC number, tanggal akses, konsep yang mendukung, status verified/unverified. Prioritaskan standar dan vendor resmi. Buka halaman aktual, baca bagian relevan, periksa updates/errata dan versi platform. Jangan mengarang judul, link, sertifikasi, output CLI atau akses artikel. Jika tidak dapat browse, tandai OUTLINE/research pending untuk fakta yang belum terverifikasi. Jangan gunakan text kursus/protected image tanpa hak; tulis ulang orisinal. Hindari mengutip panjang. Tautan saja cukup; tidak perlu scrape/download massal.
3. Gunakan sumber yang relevan: RFC Editor/IETF (https://www.rfc-editor.org/), IANA (https://www.iana.org/), Cisco CCNA exam topics (https://learningnetwork.cisco.com/s/ccna-exam-topics), Cisco docs/NetAcad (https://www.cisco.com/ dan https://www.netacad.com/), Wireshark (https://www.wireshark.org/docs/), MikroTik (https://help.mikrotik.com/docs/), Linux man pages (https://man7.org/linux/man-pages/), Microsoft Learn (https://learn.microsoft.com/), Ansible (https://docs.ansible.com/), AWS VPC (https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html). Ini titik awal, bukan klaim halaman dan versi telah diverifikasi untuk batch baru.
4. Untuk setiap naskah gunakan delapan heading wajib: **Tujuan, Konsep, Cara kerja, Ilustrasi, Contoh, Kesalahan umum, Latihan, Sumber**. Definisikan istilah; analogi diikuti batas analogi; jelaskan alur secara bertahap; sertakan contoh IP, tabel, diagram, CLI bila tepat. Penjelasan Bahasa Indonesia yang natural, jargon English diberi arti saat pertama digunakan. Pertahankan kedalaman dengan kotak/rincian opsional (tanpa perlu schema).
5. Latihan harus menyebut prasyarat, topologi, parameter, langkah, verification command, expected result (label hipotetis jika belum diuji), gejala failure, dan cara diagnosis. Bedakan hasil aktual vs ilustratif. Jangan memalsukan pcap, output CLI, config, timestamp, atau hasil uji. Gunakan hanya lab sendiri/berizin, jangan mengubah jaringan produksi atau melakukan scanning pihak lain. Untuk Windows mulai dari read-only ipconfig/Get-NetAdapter/netstat/ping gateway; Packet Tracer dan Wireshark opsional. Jangan membuat aksi client interface nyata dari web app.
6. Self-check 2–3 soal dengan pembahasan yang menguji mengapa/cara kerja, keputusan konfigurasi, salah kaprah; bukan sekadar definisi. Outcome existing tidak dihapus; usulan tambahan wajib eksplisit dan terpisah, tidak mengubah checked atau status. Buat daftar kompetensi yang dapat dibuktikan lewat satu latihan.
7. Visual: gunakan diagram ASCII/Markdown yang aman dan dapat dibaca, lalu visualBrief title/alt/notes untuk renderer AGY. Jika perlu membuat diagram key baru, gunakan allowlist end-to-end dan approval; jangan memasukkan SVG user ke upload. Topologi harus menunjukkan link fisik vs logis, arah, layer, IP/MAC/TTL hanya sesuai data. Tandai asumsi (mis. tanpa NAT, cache awal kosong). Jangan gunakan gambar eksternal yang tidak diverifikasi sebagai bukti.
8. Validasi numerik: contoh IP/subnet/IPv6 dengan kalkulator existing dan test independen; cek range, overlap, alignment, gateway, broadcast, /0, /31, /32; jangan menyatakan semua alamat bisa dirutekan. Untuk switching/routing, verifikasi skenario lab jika tersedia, misalnya show vlan, trunk, STP, MAC, route; perintah disesuaikan platform dan versi. Bedakan simulator dari hardware nyata. Untuk protokol, cek RFC standar (TCP RFC 9293, UDP RFC 768, IPv6 RFC 8200 dsb).
9. Paket data mengikuti format Batch 01 (format/version/batchId/researchDate/updates, expected/replacement). Simpan file baru per batch, mis. content/updates/netpath-switching-batch-02.json, docs/content/NetPath-Batch-02-Integration.md, research log. Jangan overwriting paket lama. READY hanya setelah naskah lengkap dan fakta didukung sumber. Gunakan alur dry-run/backup/CAS/transaction dari bagian 6; jangan membuat duplikasi seed, record, source atau UI fake.
10. Acceptance: jumlah naskah, self-check, sumber unik, bukti validasi, coverage konsep/praktik, konflik, hasil test, limitations. Minta review pemilik sebelum update personal; stop jika sumber tidak bisa diverifikasi atau data conflict. Selesai satu batch, catat progres dan lanjut hanya atas persetujuan.

## 9. Roadmap substansi (usulan, cocokkan dengan existing 90 topik)
| Batch | Fokus | Keluaran kompetensi |
|---|---|---|
| 01 | Networking Fundamentals (sedang aktif) | LAN/WAN, Ethernet media, topologi, metrik, port, ICMP/MTU, biner, alamat khusus, VLSM, agregasi, IPv6 |
| 02 | Ethernet Switching & VLAN | MAC learning/aging/flood, broadcast/collision domain, access/trunk 802.1Q, STP/RSTP, LACP, LLDP; lab VLAN dan diagnosis; existing VLAN overview tidak diduplikasi |
| 03 | Routing | route table, longest prefix, static/default, routing loop, OSPF intro, metrics/AD, BGP intro; lab dua/lebih subnet |
| 04 | Services | DHCP relay, DNS existing, NAT/PAT, HTTP/TLS, SSH/NTP, SNMP/AAA, QoS; lab layanan dan verifikasi |
| 05 | Linux & Virtualization | Linux CLI, IP config, route, logs, tcpdump, VM/vswitch; lab ringan/opsional |
| 06 | Troubleshooting & Operations | Wireshark, layer-based diagnostic, monitoring, Zabbix, SLA/RCA, backup/documentation; studi kasus |
| 07 | Network Security | ACL/firewall, segmentation, DMZ, VPN, TLS, 802.1X, hardening; defensive labs |
| 08 | Wireless & MikroTik/ISP | channel/interference/SNR/WPA, RouterOS, bridge/VLAN, routes/DHCP/firewall/queue/PPPoE/fiber; cek vendor version |
| 09 | Cloud & Automation | VPC, networks, peering, security groups, containers, SDN/MPLS/VRF intro, Python/Git/API/JSON/YAML/Netmiko/Ansible; tanpa paid cloud wajib |
| 10 | Professional Projects | Small office, multi-site, NOC, mini ISP, automation, documentation; topologi, config, test plan, RCA dan artefak portofolio |
Roadmap bukan daftar sertifikasi atau jaminan pekerjaan. 14 modul tetap, tidak duplikasi materi antar batch. Jangan mengubah sortOrder/UUID tanpa kebutuhan. 80 OUTLINE baseline, setelah batch 01 target 69 tersisa jika all eligible. Recount aktual tiap batch. Pembelajaran konsep dan praktik lebih penting dari menyelesaikan semua 90 topik sekali jalan.

## 10. Instalasi dan operasi
Tidak ada dependensi baru yang wajib untuk Batch 01. Gunakan README/lockfile/runtime existing (pnpm.cmd pada Windows bila PS policy). Jangan upgrade versi/opportunistic dependency. Jika user memilih praktik lokal: Cisco Packet Tracer (https://www.netacad.com/resources/lab-downloads), Wireshark (https://www.wireshark.org/download.html), manual install dari situs resmi; tidak ditaruh di repo, tidak diunduh/diinstal tanpa persetujuan. Alat ini bukan backend dependency. Laptop 8 GB jalankan lab kecil dan satu program berat per waktu. Jangan tambah GNS3/EVE-NG/VM/CHR/Docker sampai batch memerlukannya.
Simpan data personal, snapshot, recovery, secrets dan capture pribadi di lokasi non-public, jangan push Git. Jangan log note/body/snapshot/capture; redaksi hasil personal. Ekspor backup berkala ke media terpisah oleh owner.

## 11. Continuity dan gate
- Mulai dari audit workspace, docs dan git status. Jangan revert perubahan user/agent. Jika Batch 01 sudah diterapkan oleh Codex, verifikasi REPLACEMENT dan status aktual, jangan apply ulang.
- Track A: Batch 01 tahap A/B, dry-run isolated; gate 1 sebelum personal writes. Track B: Final MVP UI dengan API existing dan T13/T14 isolated. Pisahkan commit/diff bila repo mendukung, jangan push tanpa izin. Tidak perlu menunggu UI selesai untuk riset konten; jangan jalankan batch 02 apply sebelum approval.
- Setelah Gate 1 owner setuju, buat backup valid dan apply; hasil terverifikasi dengan read-only checks. Jika user belum setuju, stop sebelum data personal. Jangan claim full MVP hanya karena backend pass.
- Perbarui docs/roadmap.md, docs/test-plan.md dan README dengan bukti aktual. Buat changelog per batch, source log, dan ringkasan next steps. Catat exact command PASS/FAIL/NOT RUN; bukti, properti/constraint, count aktual, konflik dan mitigasi. Screenshot UI aktual jika sudah tersedia. Jangan mengarang keberhasilan.
- Buat handover pendek setelah setiap gate: scope, file, test, data, risiko, tindakan berikutnya. Tujuan mengurangi token dan memastikan agent berikutnya tidak membaca riwayat chat. Stop sebelum langkah berisiko yang belum diizinkan.
- Jangan menambah fitur sebelum MVP selesai. Prioritaskan materi bermutu, praktik lab, visual yang tepat, lalu maintenance. Aplikasi dipakai untuk belajar, bukan sekadar diperluas.

## 12. Prompt awal untuk AGY
> Baca docs/NETPATH-AGY-MASTER-HANDOVER.md secara penuh dan semua dokumen/kode yang ditunjuk. Anda kini agent penerus NetPath Practical secara menyeluruh: UI/UX, integrasi materi, riset resmi, kurasi, dan quality control. Phase 0–1D dilaporkan VERIFIED; jangan rebuild. Audit kondisi aktual, kerjakan Batch 01 tahap A/B dan laporkan Gate 1 sebelum mengubah DB personal. Lengkapi UI/UX MVP P01–P08 sesuai kontrak dan PRD tanpa mock data; lakukan T13/T14 pada DB terisolasi. Setelah approval, apply Batch 01 secara atomik dan tervalidasi; lanjutkan kurasi Batch 02 hanya setelah persetujuan dengan metode riset di bagian 8. Gunakan bahasa Indonesia. Semua laporan harus berbasis hasil aktual; dokumentasikan blocker dan keterbatasan. Pertahankan seluruh data pengguna.
