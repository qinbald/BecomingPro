# Kurikulum dan pengalaman belajar

Basis data aktif berisi 14 modul, 90 topik, 10 READY dan 80 OUTLINE. Inspeksi struktural semua READY menemukan delapan heading yang diminta, satu diagram BUILTIN, tiga self-check, tiga outcome dan teks prasyarat tiap topik. Semua 10 memiliki sumber dalam Markdown dan nol Resource yang terhubung di database. Ada 24 sumber katalog global. OUTLINE berguna untuk peta belajar tetapi perlu pendalaman sebelum dipakai sebagai pelajaran lengkap.

| READY | Isi yang dapat dipakai | Verifikasi dan catatan |
| --- | --- | --- |
| Perangkat dan topologi | Peran perangkat, LAN lokal, gateway dan latihan gambar jaringan | Bedakan perangkat rumahan gabungan. Latihan tidak punya hasil konfigurasi tervalidasi. |
| Model OSI dan TCP/IP | Tabel tujuh lapisan, pemetaan konseptual dan diagnosis | Pemetaan eksplisit berupa pendekatan. Ping tidak membuktikan layanan aplikasi. |
| Enkapsulasi dan perjalanan paket | Header/trailer, frame baru dan IP tetap di model tanpa NAT | TTL pada routing masuk akal dalam skenario satu hop. [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812) |
| MAC, IP, ARP dan gateway | ARP next hop, broadcast link lokal, cache | Next-hop MAC berbeda dari IP tujuan akhir dan ARP tetap di link. [RFC 826](https://www.rfc-editor.org/rfc/rfc826) |
| IPv4 dan CIDR | Prefix, mask dan perhitungan alamat | Perlu membedakan rentang numerik dan alamat layak penugasan. [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632) |
| Subnetting IPv4 | Contoh /26, /31 dan /32, tautan lab | /31 diberi konteks point-to-point. [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021) |
| TCP, UDP dan handshake | Perilaku transport, handshake dan pemilihan protokol | Handshake dasar cocok dengan urutan SYN, SYN-ACK dan ACK. [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293) |
| Resolusi DNS | Resolver, cache, lookup dan resource record | Rujukan membedakan format DNS, transport dan perilaku resolver. [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035) |
| DHCP DORA | Pertukaran awal, parameter dan lease | DORA adalah jalur awal sederhana. Renewal dan relay penting untuk troubleshooting lanjutan. [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131) |
| VLAN dan inter-VLAN | Domain broadcast, access/trunk dan routing antar-VLAN | Berguna untuk orientasi. Contoh vendor belum dijalankan pada simulator. [Panduan inter-VLAN Cisco](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html) |

Empat kategori kebutuhan belajar terlayani. Roadmap dan urutan pemula membantu memilih topik serta melihat prasyarat. Hub menggabungkan bacaan, diagram, checklist, referensi, catatan, dan ulang materi dengan status Review. Self-check menyediakan umpan balik segera. Latihan IPv4/Packet membantu menghubungkan konsep dengan keputusan forwarding, tetapi pekerjaan profesional seperti konfigurasi perangkat, troubleshooting dari bukti capture dan validasi konfigurasi masih membutuhkan latihan eksternal. Banyak soal READY adalah latihan recall konseptual. Satu tugas konfigurasi dengan output yang diharapkan akan lebih berguna daripada menambah formulir evaluasi. Contoh kualitas referensi outline: topik STP/LACP/LLDP merujuk halaman konfigurasi inter-VLAN yang kurang spesifik terhadap topiknya.

## Batch 01 (paket kurasi belum diterapkan pada personal)

| Kelompok | Topik diperiksa |
| --- | --- |
| Dasar jaringan | LAN/WAN/WLAN, Media dan Ethernet, Bandwidth/Latency, Topologi fisik/logis |
| OSI dan TCP/IP | Port dan Socket, ICMP dan MTU |
| Pengalamatan IP | Biner/desimal, Alamat khusus, VLSM, Agregasi prefix, IPv6 |

Seluruh 11 replacement punya delapan heading, masing-masing tiga self-check, 2–8 entri sumber dan visual brief. Visual brief adalah rancangan, dengan ilustrasi teks di lesson. Script apply mengubah field kurasi topik dengan identity/version guard dan backup, tidak membuat aset final/Resource baru. Coverage sumber fokus pada fakta yang ditinjau. Validitas semua tautan, akurasi teknis baris demi baris, hasil capture, dan konfigurasi vendor belum terverifikasi penuh. Review ilustrasi piksel-per-piksel semua sepuluh READY juga belum dilakukan. Paket dan handover memiliki salinan tracked, gunakan [paket kanonis](../../content/updates/netpath-fundamentals-batch-01.json) dan [panduan Batch 01](../content/NetPath-Batch-01-Integration.md).

## Algoritme belajar

`calculateIPv4` memakai aritmetika Number yang presisi pada rentang tersebut, menghindari overflow signed 32-bit. Unit meliputi /0, /24, /26, /27, /30, /31, /32, input ambigu/invalid dan batas unsigned. Seluruh 132 kasus (4 alamat × 33 prefix) cocok dengan oracle Python `ipaddress` pada delapan bidang keluaran. Generator melatih /24–/30, reproducible dengan RNG injeksi. Checker per bidang dan pembahasan tersedia. /31 dan /32 didukung kalkulator. /0 merupakan perhitungan rentang, perhatikan penafsiran limited broadcast. [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021), [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812)

Packet Journey mencakup ARP host/gateway, link Layer 2, IP endpoint tetap tanpa NAT, TTL 64→63 pada router, MAC frame baru dan ARP segmen tujuan. Reset dan previous/next di UI. Model skenario tunggal tanpa expiry cache, fragmentasi, routing dinamis, retransmisi atau capture. Cukup untuk tujuan pengantar. Self-check memvalidasi JSON dan mengembalikan flag saat rusak, reveal di UI, terpisah dari progres. Skill konfigurasi atau sertifikasi tidak dapat disimpulkan dari status UNDERSTOOD.
