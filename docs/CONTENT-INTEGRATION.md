# NetPath — Paket Materi Bahasa Indonesia 1.0
## Panduan integrasi untuk Codex / Antigravity (AGY)

Tanggal penyusunan: 30 Desember 2026 (Asia/Jakarta). Mengikuti kontrak Phase 0 yang diberikan pemilik, bukan hasil akses langsung ke repository Windows. Jangan mengganti schema/loader tanpa inspeksi aktual.

## Isi paket

| File | Fungsi | Tujuan di repo (usulan) |
|---|---|---|
| netpath-curriculum-id.ts | Data seed murni: modul, topik, outcome, sumber dan metadata diagram | prisma/seed/netpath-curriculum-id.ts |
| netpath-practice-logic.ts | Logika murni kalkulator IPv4, latihan dan packet journey | lib/practice/netpath-practice-logic.ts |
| netpath-practice-logic.test.mjs | 7 pengujian independen Node untuk algoritme | tests/unit/ atau tempat sementara bersama file logika; sesuaikan import/adaptasi Vitest |
| NetPath-Content-Integration-Guide.md | Panduan dan acceptance criteria | docs/CONTENT-INTEGRATION.md |

Total record dalam paket (bukan jumlah final DB setelah penggabungan):
- 14 modul (1 menggunakan UUID modul Phase 0 yang diberikan pemilik).
- 90 topik: 10 READY dan 80 OUTLINE.
- 110 outcome: 30 untuk 10 materi READY dan 80 untuk outline.
- 30 pertanyaan dan jawaban JSON (3 per materi siap baca).
- 10 spesifikasi visual builtin, 24 sumber referensi, 10 ID urutan rekomendasi.

Tidak ada status pengguna yang diatur menjadi UNDERSTOOD ataupun outcome checked=true. Default database NOT_STARTED/false harus dipertahankan.

## Kontrak impor Phase 1A

Data TypeScript mengekspor modules: ModuleSeed[], topics: TopicSeed[], outcomes: OutcomeSeed[], illustrationSpecs, sourceCatalog dan recommendedReadyTopicIds. Hanya tiga array pertama masuk langsung ke model Phase 0. Payload topic memakai bodyMarkdown dan selfChecksJson string JSON, bukan array JavaScript; contentState READY/OUTLINE. Outcomes tidak memiliki checked karena schema memberikan false. Jangan memasukkan field metadata visual ke Topic atau mengubah model hanya untuk menampung metadata paket.

Sebelum implementasi:
1. Baca schema.prisma, prisma/seed/foundation.ts dan lib/server/seed.ts aktual. Periksa nama field, constraint, default, ID yang sudah ada, mekanisme transaction dan current data. Jangan menggunakan path Windows yang disebut dalam chat sebagai bukti bahwa file sudah diperiksa.
2. Seed modul Dasar jaringan menggunakan UUID 83010c15-890c-4f40-aebc-32f5e89e9cee, sesuai informasi yang diberikan. Slug usulan dasar-jaringan; konfirmasi slug aktual. Jika UUID sama, pertahankan record; jangan create ulang dengan slug lain. Pastikan pemetaan topic.moduleId menunjuk ke ID sebenarnya.
3. Lakukan preflight semua ID, slug Module dan (moduleId,slug) Topic, serta duplikasi semantik dari topic Phase 0. Contoh record peran-switch-dan-router pada percakapan belum diklaim seed aktual. Jika record yang sudah ada ekuivalen dengan perangkat-dan-topologi atau topik lain, jangan menambahkan duplikat tanpa review. Tentukan mapping eksplisit seed topic ID -> existing topic ID, lalu remap outcome, metadata visual, recommendedReadyTopicIds secara konsisten. Jangan menimpa judul/status/catatan yang ada. Jika same slug berbeda ID atau same ID domain berbeda, laporkan collision dan berhenti sampai ada pemetaan yang benar.
4. Validasi array sebelum menulis: UUID, uniqueness, FK, order, state, JSON string serta struktur self-check. Masukkan Module, Topic, lalu Outcome melalui loader existing dengan transaksi sesuai kebiasaan repo. Hanya insert record yang belum ada (update kosong jika menggunakan upsert); jangan mengubah progres/content pengguna saat seed diulang.
5. Jika topic outline Phase 0 yang telah ada ingin diisi naskah READY: usulkan update konten terpisah yang eksplisit dari seed idempotent. Preview perbedaan, simpan cadangan, hanya update bidang kurasi (summary/bodyMarkdown/contentState/prerequisiteText/selfChecksJson) pada topic yang disetujui dan pastikan version/CAS sesuai backend. Pertahankan status, bookmark dan outcome checked. Jangan mengubah ID/slug secara diam-diam; jangan hapus outline/catatan lama.
6. Tes pada DB kosong terisolasi dan copy/fixture dari bentuk Phase 0 sebelum DB personal. Verifikasi count, FK, seed dua kali, pertahankan edit materi, status dan checklist. Gunakan migration yang ada; paket tidak memerlukan model tambahan untuk 1A. Laporkan hasil aktual.

Contoh integrasi konseptual (nama fungsi bergantung loader asli):
~~~ts
import { modules, topics, outcomes } from "./netpath-curriculum-id";
// Sesuaikan dengan Prisma dan fungsi transaksi repository yang sudah ada.
// await seedLayer.insertMissingModules(modules)
// await seedLayer.insertMissingTopics(remappedTopics)
// await seedLayer.insertMissingOutcomes(remappedOutcomes)
// Tidak ada perintah reset DB atau overwrite konten di paket ini.
~~~

## Pembelajaran dan urutan rekomendasi

Roadmap tetap 14 modul. Untuk pengguna pemula, rekomendasikan urutan berikut pada 10 materi READY (opsional, tanpa memblokir materi):
1. Perangkat dan topologi jaringan
2. Model OSI dan TCP/IP
3. IPv4 dan CIDR (pengantar biner di materi)
4. Subnetting IPv4
5. MAC, IPv4, ARP dan default gateway
6. Enkapsulasi dan perjalanan paket
7. TCP, UDP dan three-way handshake
8. DHCPv4 dan DORA
9. DNS dan resolusi nama
10. VLAN dan dasar inter-VLAN routing

Urutan ini terpisah dari pengelompokan modul. Prasyarat berupa teks, bukan dependency graph atau hard gate. Gunakan recommendedReadyTopicIds bila pengguna meminta jalur rekomendasi khusus; jangan mengganti aturan dashboard PRD tanpa persetujuan. READY = naskah siap dibaca, bukan pengguna memahami materi. OUTLINE = arah belajar, sumber awal dan satu tujuan; belum pelajaran lengkap. Persentase roadmap tetap berdasarkan status UNDERSTOOD/semua topik aktif sesuai PRD.

## Phase 1B — Spesifikasi visual, sumber, dan catatan

illustrationSpecs adalah metadata/kebutuhan visual AGY, bukan file gambar final. Naskah READY sudah memiliki diagram teks orisinal yang bekerja tanpa ilustrasi database. Jangan menciptakan gambar yang bertentangan dengan naskah. Render visual baru dengan diagramKey yang dikenali allowlist backend; daftar keys topology, osi, packet, arp, subnet, tcp, dns, dhcp, vlan. Dua topik memakai subnet; desain component dapat membedakan berdasarkan topicId (IPv4/CIDR bit mapping vs pembagian /24). Tidak perlu menambah field database. Alt dan caption bahasa Indonesia; label teknis Inggris hanya bila membantu pemahaman.

sourceCatalog memuat 24 rujukan yang dipilih dari sumber yang ditelusuri, bukan salinan kursus atau URL resource seed. Setiap materi READY memiliki link yang relevan pada bagian Sumber. Outline mempunyai sumber awal tingkat modul, bukan referensi per-claim yang telah dikurasi penuh. Dalam 1B, bila ingin memasukkan Resource records, gunakan sourceCatalog melalui tautan yang relevan dengan topic aktual. Jangan gandakan rujukan tanpa alasan; karena model Resource hanya satu topicId opsional, boleh simpan sebagai global reference dan link dari bodyMarkdown. Jangan mengunduh kursus/video, fetch metadata remote atau menyalin teks protected.

Rujukan utama:
- Cisco Learning Network: https://learningnetwork.cisco.com/s/ccna-v2-exam-topics (cakupan kompetensi profesional; bukan jaminan kerja).
- Cisco Networking Academy: https://www.netacad.com/courses/networking-basics dan https://www.netacad.com/courses/getting-started-cisco-packet-tracer.
- RFC 4632 dan RFC 3021 untuk CIDR dan /31; IANA IPv4 Special-Purpose Address Registry untuk pengecualian alamat.
- RFC 826 dan RFC 1812 untuk ARP/forwarding; RFC 4861 untuk perbedaan IPv6 ND.
- RFC 9293/768 untuk TCP/UDP; RFC 9114 untuk pengecualian HTTP/3.
- RFC 1034, RFC 3596, RFC 7766 untuk DNS; RFC 2131 untuk DHCPv4; RFC 4291 dan RFC 2328 sebagai rujukan IPv6 dan OSPFv2.
- Cisco inter-VLAN guidance, Wireshark User Guide, MikroTik RouterOS Manual, Ansible Network Getting Started, AWS VPC (dokumentasi bahasa Indonesia tersedia).
- RFC lama dapat diperbarui. Halaman RFC Editor menyediakan status/updates/errata; periksa saat memperluas materi mendalam. Referensi bukan klaim bahwa semua standar dan vendor/platform telah diaudit menyeluruh.

## Phase 1C — Logika latihan, bukan UI

Integrasikan netpath-practice-logic.ts setelah 1B diizinkan; tidak ada network traffic, external package, React, DB atau skor di dalam modul. AGY menggunakan fungsi, return data dan teks bahasa Indonesia. Jangan menghitung ulang dengan rumus lain di UI.

- calculateIPv4(ip, prefix): validasi IPv4 dan prefix 0–32; hasil mask/network/lastAddress/broadcast nullable/firstUsable/lastUsable/totalAddresses/usableAddresses/context/explanation. Angka /31 dan /32 harus diberi konteks; jangan tampilkan broadcast 0.0.0.0 saat null. /0 adalah hasil aljabar, bukan blok yang seluruhnya dapat dialokasikan ke host.
- createIPv4Exercise(rng?): soal konvensional /24–/30. checkIPv4Exercise(exercise, submitted): kebenaran per-field dan langkah jawaban. UI mengonversi input jumlah host ke number setelah validasi, tidak menyimpan skor. Pengguna dapat membuat catatan PRACTICE bila perlu.
- createPacketJourney(mode): SAME_SUBNET (A-S1-B) dan CROSS_SUBNET (A-S1-R-S2-B), nodes, physical edges, ordered steps, ARP/frame/packet metadata, asumsi. ARP dipisahkan dari IPv4 payload; ARP step menunjukkan komunikasi logis, bukan link fisik tambahan. Pada router frame berubah MAC, IP tetap tanpa NAT dan TTL berkurang. AGY menyediakan next/previous/reset dan tekstual fallback; tidak auto-update mastery.
- selfChecksJson harus diparse dengan schema array question/answer; tampilkan pertanyaan dulu dan jawaban setelah pengguna membuka. Tidak ada exam engine.

Uji mandiri: file test .mjs mengimpor file logic .ts pada folder sama. Jika Node mendukung strip-types, jalankan:
~~~bash
node --experimental-strip-types --test netpath-practice-logic.test.mjs
~~~
Di repo, pindahkan modul dan sesuaikan import atau port test ke Vitest sesuai Phase 0. Jangan menambah package berat. Saat file disusun, Node 24.24.0 menjalankan 7/7 tes berhasil; TypeScript typecheck seluruh repo, integrasi Prisma dan browser belum dijalankan karena repo aktual belum tersedia.

## Prompt integrasi bagi coding agent

> Baca AGENTS.md, docs/PRD.md, docs/Implementation.md, docs/CONTENT-INTEGRATION.md dan schema/seed actual. Gunakan paket kurikulum Indonesia sebagai sumber konten utama: import modules/topics/outcomes melalui loader existing tanpa mengubah status atau data user. Preflight ID/slug dan duplikasi Phase 0; map secara eksplisit jika ada, jangan overwrite atau reset DB. Validasi selfChecksJson dan seluruh FK, test seed idempotence pada DB terisolasi, laporkan count aktual dan collision. ContentState READY untuk 10 naskah dalam paket, 80 outline jangan ditandai ready. Semua UI, error, soal dan materi berbahasa Indonesia; istilah teknis English sesuai kebutuhan. AGY menangani desain UI/UX berdasarkan visual metadata dan logika, bukan mengarang ulang konsep. Phase 1A hanya core study flow. Simpan visual metadata untuk 1B; implementasikan logika latihan teruji pada 1C setelah approval. Jangan mengubah scope atau backend contract tanpa keputusan yang tercatat. Jalankan lint/typecheck/test/build dan berhenti pada gate 1A.

## Batasan

Paket sesuai informasi model/field yang diberikan di percakapan, belum diverifikasi terhadap source code schema dan loader Windows langsung. 90 topik bukan jaminan kelengkapan seluruh profesi; cakupan adalah roadmap awal. READY adalah materi pengantar original, bukan kursus lengkap profesional. Diagram visual final di luar tanggung jawab paket. Outline memerlukan kurasi per-topik sebelum READY. Tidak ada aplikasi atau perubahan DB personal dilakukan.
