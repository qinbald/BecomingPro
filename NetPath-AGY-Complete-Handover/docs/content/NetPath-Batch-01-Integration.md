# NetPath Practical — Batch 01: Networking Fundamentals
Tanggal riset: 30 Desember 2026 (WIB). Paket kurasi materi, bukan perubahan arsitektur.

## Tujuan dan cakupan
Lengkapi fondasi yang sudah tersedia sebelum masuk konfigurasi switching/routing. Paket ini memperbarui 11 topik OUTLINE yang sudah ada dalam tiga modul (Dasar jaringan, Model OSI dan TCP/IP, Pengalamatan IP). Tujuh topik READY di tiga modul tersebut dipertahankan. Modul lain tidak berubah.

| Urutan belajar yang disarankan | Materi | Kegiatan | Durasi indikatif |
|---|---|---|---|
| 1 | Perangkat dan topologi jaringan (existing) | Kenali perangkat | 30 menit |
| 2 | LAN, WAN dan WLAN | Peta dua kantor | 35 menit |
| 3 | Media transmisi dan Ethernet | Inspeksi adapter/link, pilihan media | 45 menit |
| 4 | Topologi fisik dan logis | Peta fisik/logis dan failure domain | 35 menit |
| 5 | Bandwidth, throughput, latency, jitter dan packet loss | Ukur RTT dan hitung goodput | 45 menit |
| 6 | Model OSI dan TCP/IP (existing) | Analisis gejala | 30 menit |
| 7 | Bilangan biner dan desimal | Konversi dan operasi AND | 40 menit |
| 8 | IPv4 dan CIDR (existing) | Mask dan prefix | 40 menit |
| 9 | Subnetting IPv4 (existing) | Subnet Lab | 45 menit |
| 10 | Alamat privat, publik dan alamat khusus | Klasifikasi IANA | 35 menit |
| 11 | MAC, IPv4, ARP dan default gateway (existing) | Next hop | 30 menit |
| 12 | Enkapsulasi dan perjalanan paket (existing) | Packet Journey | 30 menit |
| 13 | TCP, UDP dan three-way handshake (existing) | Transport | 40 menit |
| 14 | Port dan socket | netstat, 5-tuple | 40 menit |
| 15 | ICMP, MTU dan batas paket | Ping dan path MTU | 45 menit |
| 16 | VLSM dan alokasi alamat | Desain subnet kantor | 60 menit |
| 17 | Agregasi prefix dan summarization | Longest prefix match | 45 menit |
| 18 | Pengalamatan IPv6 | Normalisasi dan ND | 50 menit |

Durasi merupakan usulan, bukan estimasi sertifikasi atau waktu wajib. Jalur belajar di atas bukan perubahan sortOrder atau hard prerequisite; gunakan sebagai panduan.

## Struktur paket
Tempatkan file:
- `netpath-fundamentals-batch-01.json` → `content/updates/netpath-fundamentals-batch-01.json` (usulan folder; gunakan convention repo).
- `NetPath-Batch-01-Integration.md` → `docs/content/NetPath-Batch-01-Integration.md`.

Paket JSON memiliki format netpath-content-update, version 1, batchId, researchDate, purpose, updates[]. Setiap update berisi topicId, moduleId, topicSlug, title, expected, replacement, sources, visualBrief. expected adalah nilai persis lima field kurasi dari seed awal yang dibaca dari Library. replacement adalah naskah baru. selfChecksJson berbentuk **string JSON** berisi 3 pertanyaan dan jawaban. sources dan visualBrief bukan kolom Prisma dan tidak masuk langsung ke Topic. Jangan mengimpor paket sebagai snapshot backup, jangan memakai restore replace-all. Tidak ada perubahan data pengguna dari paket ini sampai integrasi eksplisit berlangsung.

11 naskah, 33 soal refleksi, 36 URL referensi unik, diagram teks orisinal, 11 spesifikasi visual yang dapat dirender AGY. Materi berisi tujuan, konsep, cara kerja, ilustrasi, contoh, kesalahan umum, latihan, sumber. READY berarti naskah siap dibaca, bukan telah dikuasai pengguna. Tidak ada penambahan topic, outcome, atau resource otomatis. Diagram teks berfungsi tanpa gambar database.

## Metode kurasi dan sumber
Kompetensi ditentukan dari roadmap existing dan cakupan CCNA (https://learningnetwork.cisco.com/s/ccna-exam-topics), bukan menyalin kursus. Sumber teknis dipilih dari dokumentasi primer: RFC Editor/IETF, IANA, Cisco, Microsoft Learn dan Wireshark. Naskah merupakan penjelasan Indonesia orisinal. Definisi yang bernuansa diberi pengecualian, contoh sendiri, dan batas interpretasi. RFC bisa diperbarui/diubah status; periksa halaman status/errata saat memperluas domain.
- Dasar jaringan: Cisco LAN, Ethernet, network topology, campus design; RFC IPPM/operasi untuk metrik.
- Transport: RFC 9293, 768, IANA port registry, RFC 9114; RFC 792, 1191, 4443, 8200 untuk ICMP dan MTU.
- IP: RFC 4632, 3021; Cisco subnetting/VLSM; IANA, RFC 1918, 6598; RFC 4291, 5952, 4861, 8504 dan 8200 untuk IPv6.
- Praktik: Microsoft Learn (ipconfig, Get-NetAdapter, ping, netstat, tracert); Cisco Networking Academy Packet Tracer; Wireshark User Guide.
Semua materi menyertakan tautan sumber relevan di bagian Sumber, sehingga tidak perlu fetch otomatis atau menggandakan Resource. Referensi bukan pengganti praktikum.

## Instalasi praktik (di luar aplikasi)
Tidak ada dependensi npm/pnpm/Python baru yang perlu diinstal untuk impor materi atau latihan tertanam. Komputer Windows sudah memiliki ipconfig, ping, netstat, tracert dan PowerShell. Gunakan perintah baca/diagnostik pada jaringan sendiri atau jaringan yang Anda berhak uji.

Untuk praktik lebih lanjut, instal aplikasi desktop berikut secara opsional dari sumber resmi:
1. Cisco Packet Tracer: https://www.netacad.com/courses/getting-started-cisco-packet-tracer/1000 dan https://www.netacad.com/resources/lab-downloads. Ikuti instruksi akun/kursus dan pilih installer Windows yang cocok; umumnya dapat diunduh tanpa biaya melalui NetAcad. Tidak perlu menyimpan installer di repo. Gunakan lab kecil, tidak perlu GNS3/EVE-NG/VM pada Batch 01.
2. Wireshark: https://www.wireshark.org/download.html. Dokumentasi Windows: https://www.wireshark.org/docs/wsug_html_chunked/ChBuildInstallWinInstall.html. Pilih installer sesuai arsitektur OS; Npcap yang disertakan dibutuhkan untuk capture langsung di Windows. Analisis file capture yang sudah ada tidak memerlukan live capture. Jangan menangkap trafik pihak lain tanpa izin.

Pada laptop RAM 8 GB, jalankan satu alat lab pada satu waktu bila perlu. Jangan menambah beban VM tanpa kebutuhan. Semua 11 naskah juga menyediakan latihan kertas/alat existing supaya bisa mulai tanpa instalasi. Jangan installer otomatis tanpa persetujuan pemilik.

## Prompt integrasi untuk Codex / AGY
Baca AGENTS.md, PRD, Implementation, CONTENT-INTEGRATION, docs/phase-1a-api.md, docs/phase-1b-api.md, docs/phase-1d-api.md, schema dan seed aktual. Integrasikan paket kurasi Batch 01 sebagai pembaruan konten eksplisit pada Topic existing, bukan seed ulang yang menimpa data, bukan restore backup.

1. Inspeksi package JSON dan validasi schema ketat: format, versi, UUID, ID unik, expected dan replacement hanya lima field yang diizinkan, contentState OUTLINE→READY, ukuran/limits existing, selfChecksJson string parse array question/answer, dan Markdown aman. Pastikan validator domain mendukung seluruh payload tanpa melonggarkan aturan. sources/visualBrief metadata dokumentasi saja. Jangan membuat endpoint publik baru.
2. Identifikasi tiap Topic melalui UUID dan cocokkan moduleId serta topicSlug. Jika UUID tidak ditemukan, jangan menebak dari title/slug; laporkan untuk mapping eksplisit, termasuk kemungkinan legacy. Existing modul foundations dapat memiliki slug berbeda; gunakan moduleId yang benar. Jangan mengubah identitas, slug, title, order, relasi, arsip.
3. Buat dry-run read-only. Setiap update: apabila seluruh lima field saat ini identik dengan expected → ELIGIBLE; apabila seluruhnya identik dengan replacement → ALREADY_APPLIED; bila berbeda, record hilang, identitas tidak cocok, atau terarsip/induk terarsip → CONFLICT/SKIP dan laporkan bidang berbeda tanpa mencetak isi pribadi. Jangan memutuskan berdasarkan contentState saja. Simpan versi aktual untuk CAS pada saat apply. Jangan mengubah apapun saat dry-run. Tampilkan jumlah dan ringkasan rencana.
4. Uji dahulu pada DB terisolasi, baik fresh seed maupun fixture Phase 0 upgrade. Minta persetujuan pemilik atas hasil dry-run sebelum apply pada data personal. Ekspor snapshot yang tervalidasi melalui mekanisme Phase 1D; pastikan backup dapat dibuka/preview secara aman. Jika backup gagal, berhenti; jangan reset DB atau hapus data.
5. Eksekusi paket secara eksplisit setelah persetujuan. Pakai service domain dan pola version/CAS, write gate, transaksi serta quota yang ada. Bila script maintenance diperlukan, jalankan hanya saat app/penulis lain berhenti sesuai kontrak proyek. Jangan acquire write gate berulang dalam transaksi. Periksa ulang isi expected, archive state dan version di bawah lock/transaksi; jika perubahan terjadi sejak preview, batalkan dan minta preview ulang. Apply seluruh item eligible yang disetujui secara atomik atau rollback. ALREADY_APPLIED tidak menghasilkan write atau kenaikan version. Konflik ditinggalkan tanpa perubahan; jangan paksa overwrite.
6. Ubah hanya summary, prerequisiteText, bodyMarkdown, selfChecksJson, contentState; gunakan updatedAt/version sesuai kontrak mutasi Topic. Pertahankan title/id/slug/order/parent, status, bookmark, seluruh Outcome (termasuk checked), Note, Resource, Image, Illustration, Preference, AppMeta dan data lain. Tidak ada perubahan schema. Tidak ada reset, delete atau reseed over snapshot. Jangan otomatis menaikkan seedVersion; catat batch sebagai changelog dokumentasi. Untuk instalasi baru, dokumentasikan cara menjalankan paket setelah seed; jangan mengubah seed awal sehingga expected kehilangan makna tanpa desain migrasi konten yang disetujui.
7. VisualBrief adalah instruksi pembuatan diagram AGY. Gunakan diagram teks existing terlebih dahulu; jika ingin komponen baru, inspeksi kontrak allowlist diagramKey dan ajukan perubahan terpisah bila perlu. Tidak boleh memasukkan key baru ke DB tanpa dukungan penuh. Jangan mengunduh gambar atau course eksternal otomatis. Jangan menandai materi lain READY.
8. Tes: validasi 11 record/33 self-check; apply pada fresh-seed fixture; apply dua kali (nol perubahan kedua); konflik hasil edit pengguna; race version; salah ID/module/slug; arsip; rollback saat salah satu update gagal; preservasi status/checklist/notes/bookmark/relasi; snapshot/restore round-trip isolated bila relevan; lint/typecheck/test/integration/build, E2E pembaca Markdown bila tersedia. Pastikan panjang konten sesuai limit field dan kuota metadata 12 MiB. Jangan mengecilkan materi secara diam-diam jika ada limit; laporkan.
9. Laporkan jumlah eligible/applied/already/conflict/skip; jumlah READY aktual berdasarkan DB; pengujian aktual, file yang berubah, serta langkah manual yang pending. Jika fresh DB sesuai laporan sebelumnya 10 READY + 80 OUTLINE dan semua 11 eligible, hasil yang diharapkan 21 READY + 69 OUTLINE dari 90 topik, tanpa mengubah 110 outcome. Fixture legacy dapat berbeda; jangan memaksa jumlah. Berhenti setelah acceptance batch.

## Kualitas dan keterbatasan
Paket telah divalidasi JSON, identitas seed, kelengkapan heading, 33 soal, dan contoh IP/VLSM/summarization/IPv6 menggunakan Python ipaddress. Tidak ada akses ke repository Windows untuk memverifikasi DB/validator/service aktual. Latihan belum dijalankan di Packet Tracer atau Wireshark; hasil contoh adalah target pembelajaran, bukan output capture yang telah diukur. Visual brief bukan aset gambar final. 11 topik ini tidak mencakup seluruh karier; materi existing READY dan topik lanjutan masih perlu pendalaman tahap berikutnya. Tidak ada perubahan terhadap data personal.
