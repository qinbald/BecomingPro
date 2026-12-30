// NetPath Practical — Paket kurikulum bahasa Indonesia v1.0
// Data only. No database access, side effects, or external dependencies.
// Module first ID reuses Phase 0. Verify slug and semantically overlapping legacy topics before integration.
// Import only modules/topics/outcomes at Phase 1A. illustrationSpecs/sourceCatalog are metadata for 1B.
// Never overwrite existing user progress/content automatically; preflight unique conflicts first.

export type ModuleSeed = { id: string; slug: string; title: string; summary: string; sortOrder: number };
export type TopicSeed = { id: string; moduleId: string; slug: string; title: string; summary: string; sortOrder: number; contentState: "READY" | "OUTLINE"; prerequisiteText: string; bodyMarkdown: string; selfChecksJson: string };
export type OutcomeSeed = { id: string; topicId: string; text: string; sortOrder: number };
export type IllustrationSpec = { topicId: string; topicSlug: string; kind: "BUILTIN"; diagramKey: string; title: string; alt: string; caption: string; source: string };

export const modules: ModuleSeed[] = [
  {
    "id": "83010c15-890c-4f40-aebc-32f5e89e9cee",
    "slug": "dasar-jaringan",
    "title": "Dasar jaringan",
    "summary": "Perangkat, media, topologi, dan ukuran performa.",
    "sortOrder": 100
  },
  {
    "id": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "osi-tcp-ip",
    "title": "Model OSI dan TCP/IP",
    "summary": "Lapisan, aliran data, transport, serta pengalamatan link.",
    "sortOrder": 200
  },
  {
    "id": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "pengalamatan-ip",
    "title": "Pengalamatan IP",
    "summary": "IPv4, subnetting, agregasi, alamat khusus dan IPv6.",
    "sortOrder": 300
  },
  {
    "id": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "layanan-jaringan",
    "title": "Layanan jaringan",
    "summary": "Layanan yang memungkinkan konektivitas dan pengelolaan jaringan.",
    "sortOrder": 400
  },
  {
    "id": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "switching",
    "title": "Switching Layer 2",
    "summary": "Segmentasi, forwarding, redundansi dan pengamanan LAN.",
    "sortOrder": 500
  },
  {
    "id": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "routing",
    "title": "Routing Layer 3",
    "summary": "Pemilihan rute, konektivitas antarjaringan dan protokol routing.",
    "sortOrder": 600
  },
  {
    "id": "36c5a1e0-2e70-5ef7-9fca-abb6d087c9da",
    "slug": "wireless",
    "title": "Jaringan nirkabel",
    "summary": "Prinsip Wi-Fi, cakupan, interferensi dan pengamanan.",
    "sortOrder": 700
  },
  {
    "id": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "keamanan-jaringan",
    "title": "Keamanan jaringan",
    "summary": "Segmentasi, kontrol akses, VPN dan hardening.",
    "sortOrder": 800
  },
  {
    "id": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "linux-virtualisasi",
    "title": "Linux dan virtualisasi",
    "summary": "Administrasi dasar, jaringan host dan lingkungan lab.",
    "sortOrder": 900
  },
  {
    "id": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "operasi-jaringan",
    "title": "Operasi dan troubleshooting",
    "summary": "Monitoring, diagnostik, dokumentasi dan perubahan aman.",
    "sortOrder": 1000
  },
  {
    "id": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "mikrotik-isp",
    "title": "MikroTik dan ISP",
    "summary": "RouterOS, layanan pelanggan, dan pengantar jaringan ISP.",
    "sortOrder": 1100
  },
  {
    "id": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "otomatisasi-jaringan",
    "title": "Otomatisasi jaringan",
    "summary": "Programming, API dan perubahan konfigurasi yang teruji.",
    "sortOrder": 1200
  },
  {
    "id": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "cloud-lanjutan",
    "title": "Cloud dan jaringan lanjutan",
    "summary": "Jaringan virtual, hybrid dan pengantar arsitektur skala besar.",
    "sortOrder": 1300
  },
  {
    "id": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "proyek-karier",
    "title": "Proyek dan kesiapan kerja",
    "summary": "Penerapan desain, validasi dan dokumentasi.",
    "sortOrder": 1400
  }
];

export const topics: TopicSeed[] = [
  {
    "id": "b57fe5a3-a57a-5096-b53b-1344cc243be8",
    "moduleId": "83010c15-890c-4f40-aebc-32f5e89e9cee",
    "slug": "perangkat-dan-topologi",
    "title": "Perangkat dan topologi jaringan",
    "summary": "Memahami fungsi perangkat jaringan dan membaca topologi sederhana.",
    "sortOrder": 100,
    "contentState": "READY",
    "prerequisiteText": "Tidak ada.",
    "bodyMarkdown": "## Tujuan\n- Mengenali perangkat jaringan dan menjelaskan perannya.\n- Membedakan komunikasi lokal dan antarjaringan.\n\n## Konsep\nJaringan komputer menghubungkan perangkat agar dapat bertukar data. Endpoint adalah perangkat yang memakai atau menyediakan layanan, seperti komputer dan server. NIC (network interface card) adalah antarmuka perangkat ke jaringan. Switch Layer 2 menghubungkan endpoint dan meneruskan frame Ethernet dengan memeriksa alamat MAC tujuan. Router meneruskan paket IP antarjaringan dengan melihat tabel routing. Sebagian switch multilayer juga dapat melakukan routing. Access point menghubungkan client Wi-Fi ke jaringan yang dilayaninya; firewall menerapkan kebijakan terhadap trafik, tidak selalu berupa perangkat terpisah.\n\n## Cara kerja\nMisalkan dua komputer berada pada LAN dan VLAN yang sama, dengan IP satu subnet. Jika alamat tetangga telah diketahui, komputer mengirim frame kepada MAC tetangga melalui switch. Untuk tujuan di subnet berbeda yang dicapai melalui default route, komputer menggunakan router sebagai next hop. Router memilih interface keluar dan membuat frame baru untuk link selanjutnya. Perangkat rumahan dapat menggabungkan fungsi router, switch, access point, firewall dan NAT dalam satu kotak. Nama fisik perangkat tidak selalu menunjukkan satu fungsi saja.\n\n## Ilustrasi\n~~~text\nPC A ─┐\n      ├── Switch LAN ── Router ── Jaringan lain\nPC B ─┘\n      └── Access point ))) Client Wi-Fi\n~~~\nDalam contoh ini PC A dan PC B berada di satu LAN. Router diperlukan untuk komunikasi antar-subnet, bukan untuk setiap frame lokal.\n\n## Contoh\nKantor kecil memiliki lima PC, satu printer jaringan, satu AP, dan satu internet gateway. Switch menyediakan konektivitas Ethernet untuk PC dan printer. AP memberi akses nirkabel; gateway menghubungkan jaringan lokal ke jaringan lain. Firewall membatasi trafik yang diizinkan. Topologi fisik menggambarkan kabel/radio, sedangkan topologi logis menggambarkan jalur komunikasi dan segmentasi.\n\n## Kesalahan umum\n- Menganggap switch selalu hanya Layer 2; switch multilayer dapat menjalankan fungsi Layer 3.\n- Menganggap internet identik dengan Wi-Fi; Wi-Fi adalah akses nirkabel, sedangkan internet adalah jaringan antarsistem.\n- Menganggap setiap perangkat yang memakai nama router memiliki semua fitur setara.\n\n## Latihan\nGunakan Packet Tracer atau gambar manual: buat dua PC, satu switch, satu router dan LAN kedua. Tandai jalur PC ke PC dalam LAN dan jalur ke LAN kedua. Sebutkan perangkat yang meneruskan frame dan perangkat yang memutuskan rute. Tidak perlu mengubah jaringan rumah.\n\n## Sumber\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[{\"question\":\"Apa beda tugas utama switch Layer 2 dan router?\",\"answer\":\"Switch meneruskan frame sesuai MAC tujuan dalam konteks VLAN; router meneruskan paket IP antarjaringan sesuai tabel routing.\"},{\"question\":\"Apakah dua PC pada VLAN dan subnet yang sama selalu membutuhkan router untuk berkomunikasi?\",\"answer\":\"Tidak, umumnya keduanya dapat bertukar frame langsung melalui jaringan Layer 2.\"},{\"question\":\"Apakah access point selalu menyediakan routing dan internet?\",\"answer\":\"Tidak. Access point memberi konektivitas nirkabel; routing/internet bergantung pada perangkat dan konfigurasi lain.\"}]"
  },
  {
    "id": "db5da97e-d2d4-5f9b-a0fd-49b138e64f07",
    "moduleId": "83010c15-890c-4f40-aebc-32f5e89e9cee",
    "slug": "lan-wan-wlan",
    "title": "LAN, WAN dan WLAN",
    "summary": "Menjelaskan cakupan jaringan lokal, wide area, dan jaringan nirkabel.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan cakupan jaringan lokal, wide area, dan jaringan nirkabel.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "ee181b06-255f-5e7b-8ec9-cf7f93d869db",
    "moduleId": "83010c15-890c-4f40-aebc-32f5e89e9cee",
    "slug": "media-dan-ethernet",
    "title": "Media transmisi dan Ethernet",
    "summary": "Memilih media tembaga atau fiber sesuai kebutuhan dan menjelaskan peran Ethernet.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemilih media tembaga atau fiber sesuai kebutuhan dan menjelaskan peran Ethernet.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "4accef7c-2a37-53a1-a323-bb081dae4faa",
    "moduleId": "83010c15-890c-4f40-aebc-32f5e89e9cee",
    "slug": "bandwidth-latency",
    "title": "Bandwidth, throughput, latency, jitter dan packet loss",
    "summary": "Membedakan kapasitas link, laju efektif, keterlambatan, variasi dan kehilangan paket.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan kapasitas link, laju efektif, keterlambatan, variasi dan kehilangan paket.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "157ec15b-522e-51e1-b8fc-bdf3acac5830",
    "moduleId": "83010c15-890c-4f40-aebc-32f5e89e9cee",
    "slug": "fisik-dan-logis",
    "title": "Topologi fisik dan logis",
    "summary": "Menggambar hubungan perangkat dan aliran komunikasi secara terpisah.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenggambar hubungan perangkat dan aliran komunikasi secara terpisah.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "9b72c6be-809f-5d07-b2d4-669a9c263424",
    "moduleId": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "model-osi-tcp-ip",
    "title": "Model OSI dan TCP/IP",
    "summary": "Membedakan lapisan konsep OSI serta model TCP/IP.",
    "sortOrder": 100,
    "contentState": "READY",
    "prerequisiteText": "Kenali perangkat dan topologi jaringan.",
    "bodyMarkdown": "## Tujuan\nMemahami fungsi lapisan sebagai alat menjelaskan komunikasi dan mengisolasi masalah jaringan.\n\n## Konsep\nModel OSI memiliki tujuh lapisan. Model TCP/IP yang lazim diajarkan dalam bentuk empat lapisan mengelompokkan fungsi yang serupa, tetapi pemetaannya tidak sepenuhnya satu banding satu.\n\n| OSI | Fungsi utama | Contoh |\n|---|---|---|\n| 7 Application | Layanan bagi aplikasi | HTTP, DNS |\n| 6 Presentation | Representasi data | Pengodean/format |\n| 5 Session | Pengelolaan dialog | Fungsi sesi |\n| 4 Transport | Komunikasi transport antartitik akhir | TCP, UDP |\n| 3 Network | Pengalamatan dan forwarding antarjaringan | IP |\n| 2 Data Link | Pengiriman frame pada link | Ethernet, Wi-Fi |\n| 1 Physical | Pengiriman sinyal/bit pada media | Tembaga, fiber, radio |\n\n## Cara kerja\nDalam penyederhanaan TCP/IP, Application mencakup fungsi OSI 5–7; Transport berpadanan secara umum dengan Layer 4; Internet dengan Layer 3; Network Access/Link mencakup fungsi Layer 1–2. Protokol nyata tidak selalu pas dalam kotak OSI; jangan memaksa TLS, ARP atau protokol lintas fungsi ke pemetaan yang terlalu kaku.\n\n## Ilustrasi\n~~~text\nOSI                        TCP/IP (model 4 lapisan)\n7 Application ┐\n6 Presentation├────────── Application\n5 Session     ┘\n4 Transport ───────────── Transport\n3 Network ─────────────── Internet\n2 Data Link   ┐\n1 Physical    ┴────────── Link / Network Access\n~~~\n\n## Contoh\nSaat aplikasi web gagal diakses, periksa link fisik, alamat IP, gateway, resolusi DNS dan konektivitas transport. Link yang hidup tidak membuktikan DNS berfungsi. Ping yang berhasil tidak membuktikan aplikasi web atau port tertentu dapat diakses.\n\n## Kesalahan umum\n- Menyamakan tujuh lapisan OSI dengan tujuh header pada setiap paket.\n- Menyimpulkan aplikasi pasti berfungsi hanya karena ping sukses.\n- Menganggap urutan pemeriksaan wajib selalu dari bawah ke atas; pilih berdasarkan gejala dan bukti.\n\n## Latihan\nBuat tabel gejala: kabel putus, IP salah, port TCP tidak dapat diakses, DNS gagal. Tentukan lapisan atau fungsi yang paling perlu diperiksa terlebih dahulu dan satu uji yang membedakannya. Jelaskan mengapa diagnosis bukan sekadar menebak lapisan.\n\n## Sumber\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[{\"question\":\"Lapisan mana yang menggunakan alamat IP untuk forwarding antarjaringan?\",\"answer\":\"Layer 3 (Network), atau Internet layer dalam TCP/IP.\"},{\"question\":\"Apakah berhasil ping membuktikan HTTPS berfungsi?\",\"answer\":\"Tidak; ping biasanya memakai ICMP, sedangkan HTTPS bergantung pada layanan aplikasi dan transport terkait.\"},{\"question\":\"Apakah OSI dan TCP/IP memiliki pemetaan persis satu banding satu?\",\"answer\":\"Tidak. TCP/IP mengelompokkan sejumlah fungsi yang dipisahkan secara konseptual pada OSI.\"}]"
  },
  {
    "id": "dbfeed7e-ddf8-5450-b9d7-3d1657e5a9d7",
    "moduleId": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "enkapsulasi-dan-perjalanan-paket",
    "title": "Enkapsulasi dan perjalanan paket",
    "summary": "Menelusuri frame dan paket dalam skenario satu LAN atau lintas router.",
    "sortOrder": 200,
    "contentState": "READY",
    "prerequisiteText": "Model OSI/TCP-IP; pengantar IP dan MAC.",
    "bodyMarkdown": "## Tujuan\nMembedakan data aplikasi, segmen/datagram transport, paket IP dan frame Ethernet; memahami perubahan header saat forwarding.\n\n## Konsep\nEnkapsulasi terjadi ketika suatu lapisan menaruh data dari lapisan sebelumnya sebagai payload dan menambahkan informasi yang diperlukan. Pada skenario Ethernet IPv4 dengan TCP, data aplikasi dibawa sebagai segmen TCP di dalam paket IPv4, lalu frame Ethernet. Frame mempunyai header dan trailer seperti FCS; media fisik membawa sinyal. Istilah segmen sering digunakan untuk TCP, datagram untuk UDP, dan paket/datagram untuk IP; istilah paket juga kerap digunakan secara umum.\n\n## Cara kerja\nAsumsikan A mengirim ke B melalui satu router tanpa NAT, link Ethernet, dan semua rute/ARP berhasil.\n1. Host A menyiapkan segmen dan paket dengan IP sumber A dan tujuan B. Karena B di subnet lain, next hop adalah gateway.\n2. Host membuat frame dengan MAC sumber A dan MAC tujuan interface gateway. Switch Layer 2 meneruskannya dalam VLAN.\n3. Router menerima frame, memproses paket IP, memilih rute yang cocok, mengurangi TTL IPv4 (normalnya satu per routing hop), dan memperbarui checksum header IPv4. Jika TTL habis atau rute tidak tersedia, penerusan gagal; pesan ICMP dapat dikirim sesuai kondisi.\n4. Router membentuk frame baru pada link keluar, dengan MAC sumber interface keluarnya dan MAC tujuan next hop/host B. IP tujuan tetap B pada contoh tanpa NAT.\n5. Host B memproses frame, paket dan transport, lalu menyerahkan data kepada aplikasi yang sesuai.\n\n## Ilustrasi\n~~~text\nA                 R                         B\nIP 192.168.10.10  R-in .10.1 | R-out .20.1  IP 192.168.20.20\n    ── Frame 1 ──> [Router] ── Frame 2 ──>\nIP src A → dst B; TTL 64      IP src A → dst B; TTL 63\nMAC A → MAC R-in             MAC R-out → MAC B\n~~~\nSwitch dapat berada di kedua segmen. Switch L2 tidak mengurangi TTL IPv4.\n\n## Contoh\nJika B berada pada subnet dan VLAN yang sama dengan A, frame ditujukan ke MAC B setelah ARP; tidak ada router forwarding hop dan TTL tidak berubah akibat switch. Jika ada NAT atau tunnel, sebagian header dapat berubah; itu di luar model dasar ini.\n\n## Kesalahan umum\n- Menganggap MAC tujuan selalu MAC host akhir, bahkan lintas router.\n- Menganggap IP tujuan berubah pada setiap router meskipun tidak ada NAT.\n- Mengurangi TTL pada setiap switch Layer 2.\n\n## Latihan\nBuat topologi dua LAN dalam Packet Tracer: LAN A 192.168.10.0/24, LAN B 192.168.20.0/24. Beri gateway masing-masing .1. Gunakan simulasi PDU atau catat secara manual MAC/IP pada setiap segmen. Bandingkan jalur satu LAN dan melalui router; tidak ada NAT pada lab ini.\n\n## Sumber\n- [IETF — RFC 826: ARP](https://www.rfc-editor.org/info/rfc826/)\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[{\"question\":\"Saat melintasi router tanpa NAT, apakah IP tujuan harus berubah?\",\"answer\":\"Tidak. IP tujuan tetap host tujuan pada skenario forwarding biasa tanpa translasi.\"},{\"question\":\"Siapa yang menjadi MAC tujuan frame pertama ketika IP tujuan berada di subnet lain?\",\"answer\":\"MAC interface next hop lokal, biasanya default gateway jika rute default yang dipilih.\"},{\"question\":\"Apakah switch Layer 2 mengurangi TTL IP?\",\"answer\":\"Tidak. TTL dikurangi ketika paket diteruskan oleh router Layer 3.\"}]"
  },
  {
    "id": "a99a53d1-aa56-50f4-91d6-3df195a5a094",
    "moduleId": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "mac-ip-arp-gateway",
    "title": "MAC, IPv4, ARP dan default gateway",
    "summary": "Menentukan next hop lokal serta memahami ARP pada IPv4/Ethernet.",
    "sortOrder": 300,
    "contentState": "READY",
    "prerequisiteText": "Perangkat jaringan dan model TCP/IP.",
    "bodyMarkdown": "## Tujuan\nMemahami peran alamat MAC, IPv4, tabel neighbor/ARP dan default gateway.\n\n## Konsep\nAlamat IPv4 mengidentifikasi interface dalam jaringan IP serta membantu memilih jalur. MAC Ethernet mengidentifikasi pengirim/penerima frame pada link. ARP pada IPv4/Ethernet digunakan untuk mendapatkan alamat hardware bagi alamat IPv4 tetangga pada link. Default gateway adalah next hop yang dipakai ketika rute default dipilih; tidak semua host atau semua tujuan harus memakai rute default.\n\n## Cara kerja\nHost memilih rute berdasarkan tabel routing. Untuk skenario sederhana dengan satu interface, mask /24 membuat 192.168.10.20 dan 192.168.10.30 on-link. Jika ARP cache belum berisi tujuan, host mengirim ARP request broadcast dalam VLAN; pemilik alamat biasanya mengirim reply unicast, lalu hasil dicatat. Untuk tujuan 192.168.20.20 dengan rute default melalui 192.168.10.1, host mencari MAC 192.168.10.1, bukan MAC host remote. Router meneruskan paket sesuai rutenya. IPv6 menggunakan Neighbor Discovery, bukan ARP IPv4.\n\n## Ilustrasi\n~~~text\nA: 192.168.10.20/24\nB: 192.168.10.30/24   (satu VLAN)\nGW: 192.168.10.1/24\nTujuan B        → ARP untuk 192.168.10.30\nTujuan subnet lain via default route → ARP untuk 192.168.10.1\n~~~\n\n## Contoh\nA mengetahui MAC B dari cache, sehingga dapat mengirim frame tanpa ARP baru. Ketika cache belum tersedia, ARP request mencari alamat tetangga. Jika gateway tidak membalas ARP, A belum dapat membuat frame yang tepat untuk rute tersebut, walaupun konfigurasi DNS benar.\n\n## Kesalahan umum\n- Menganggap ARP mencari hostname atau alamat MAC remote melalui internet.\n- Menganggap gateway diperlukan untuk semua komunikasi lokal.\n- Menggunakan ARP sebagai mekanisme IPv6.\n- Menentukan on-link hanya dari kemiripan tiga octet, tanpa memeriksa prefix/rute.\n\n## Latihan\nGunakan dua host dan router dalam lab pribadi. Amati tabel neighbor Linux dengan ip neigh atau tabel ARP Windows dengan arp -a. Bandingkan kondisi sebelum dan setelah komunikasi lokal, serta setelah komunikasi melalui gateway. Cache mungkin sudah terisi; catat hasil aktual tanpa menghapus konfigurasi produksi.\n\n## Sumber\n- [IETF — RFC 826: ARP](https://www.rfc-editor.org/info/rfc826/)\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 4861: IPv6 Neighbor Discovery](https://www.rfc-editor.org/info/rfc4861/)\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[{\"question\":\"Untuk tujuan di luar subnet dengan default gateway, alamat mana yang dicari ARP?\",\"answer\":\"Alamat IPv4 next hop lokal, yaitu gateway pada skenario tersebut.\"},{\"question\":\"Apakah ARP selalu dikirim sebelum setiap paket?\",\"answer\":\"Tidak; jika pemetaan yang sesuai tersedia dalam cache, tidak perlu request baru untuk setiap paket.\"},{\"question\":\"Apakah ARP digunakan oleh IPv6?\",\"answer\":\"Tidak. IPv6 menggunakan Neighbor Discovery berbasis ICMPv6.\"}]"
  },
  {
    "id": "76c8b5d6-cd65-577f-8610-317c18777132",
    "moduleId": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "tcp-udp-handshake",
    "title": "TCP, UDP dan three-way handshake",
    "summary": "Membedakan TCP/UDP serta proses awal koneksi TCP.",
    "sortOrder": 400,
    "contentState": "READY",
    "prerequisiteText": "Model TCP/IP, port dasar dan IP.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan perbedaan layanan TCP dan UDP, kemudian menelusuri three-way handshake.\n\n## Konsep\nTCP menyediakan aliran byte berurutan yang andal melalui mekanisme sequence number, acknowledgement, retransmission, flow control dan congestion control. TCP bukan jaminan bahwa aplikasi remote telah memproses data. UDP mengirim datagram dengan mekanisme transport minimal: tidak memiliki handshake TCP, retransmission atau jaminan urutan/bebas duplikasi bawaan. Aplikasi dapat membangun keandalan sendiri di atas UDP. TCP dan UDP menggunakan port untuk membantu demultiplexing layanan.\n\n## Cara kerja\nContoh koneksi TCP biasa tanpa TCP Fast Open atau simultaneous open:\n1. Client mengirim SYN dengan sequence number x untuk meminta koneksi.\n2. Server yang menerima dan menyetujui koneksi mengirim SYN+ACK, sequence y dan acknowledgement x+1.\n3. Client membalas ACK dengan acknowledgement y+1. Koneksi dapat melanjutkan pertukaran data. Sequence aktual, opsi, retransmission dan state dapat lebih kompleks.\n\n## Ilustrasi\n~~~text\nClient                               Server\nSYN seq=1000 ───────────────────────>\n             <──── SYN+ACK seq=7000 ack=1001\nACK ack=7001 ────────────────────────>\n                 Pertukaran data\n~~~\n\n## Contoh\nBrowser bisa menggunakan HTTPS berbasis TCP (misalnya HTTP/1.1 dan HTTP/2), sedangkan HTTP/3 menggunakan QUIC di atas UDP. Penggunaan UDP tidak otomatis berarti koneksi aplikasi tidak andal. Pilihan transport ditentukan kebutuhan protokol, latensi, dan mekanisme aplikasi.\n\n## Kesalahan umum\n- Mengatakan TCP selalu lambat dan UDP selalu cepat; hasil aktual bergantung pada jaringan/aplikasi.\n- Menganggap TCP acknowledgement berarti data telah diproses secara bisnis oleh server.\n- Menganggap semua HTTPS selalu menggunakan TCP.\n\n## Latihan\nDalam lingkungan lab berizin, buka capture koneksi TCP dan gunakan Wireshark dengan filter display tcp.flags.syn == 1. Temukan SYN dan SYN+ACK, lalu lihat ACK berikutnya pada stream yang sama. Jika capture tidak merekam awal koneksi, jangan menyimpulkan handshake tidak terjadi. Jangan menangkap trafik pengguna lain.\n\n## Sumber\n- [IETF — RFC 9293: TCP](https://www.rfc-editor.org/info/rfc9293/)\n- [IETF — RFC 768: UDP (periksa pembaruan pada halaman RFC)](https://www.rfc-editor.org/info/rfc768/)\n- [IETF — RFC 9114: HTTP/3](https://www.rfc-editor.org/info/rfc9114/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[{\"question\":\"Apa fungsi tiga langkah SYN—SYN+ACK—ACK?\",\"answer\":\"Menyelaraskan keadaan awal dan sequence number kedua endpoint saat membentuk koneksi TCP biasa.\"},{\"question\":\"Apakah UDP mempunyai retransmission bawaan seperti TCP?\",\"answer\":\"Tidak; aplikasi/protokol di atas UDP dapat menambah mekanisme keandalan sendiri.\"},{\"question\":\"Apakah ACK TCP membuktikan transaksi aplikasi selesai?\",\"answer\":\"Tidak, ACK transport bukan bukti pemrosesan transaksi oleh aplikasi.\"}]"
  },
  {
    "id": "f384fa73-3ef0-515a-935b-2ff99a2e997f",
    "moduleId": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "port-dan-socket",
    "title": "Port dan socket",
    "summary": "Mengidentifikasi endpoint transport menggunakan alamat IP, port dan protokol.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengidentifikasi endpoint transport menggunakan alamat IP, port dan protokol.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [IETF — RFC 826: ARP](https://www.rfc-editor.org/info/rfc826/)\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 9293: TCP](https://www.rfc-editor.org/info/rfc9293/)\n- [IETF — RFC 768: UDP (periksa pembaruan pada halaman RFC)](https://www.rfc-editor.org/info/rfc768/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "26d5f858-cd4f-5625-916a-1142845d56aa",
    "moduleId": "d13dfee0-db92-5393-99c9-ea815ba1538d",
    "slug": "icmp-dan-mtu",
    "title": "ICMP, MTU dan batas paket",
    "summary": "Menjelaskan kegunaan ICMP dan dampak batas ukuran frame/paket pada jaringan.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan kegunaan ICMP dan dampak batas ukuran frame/paket pada jaringan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [IETF — RFC 826: ARP](https://www.rfc-editor.org/info/rfc826/)\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 9293: TCP](https://www.rfc-editor.org/info/rfc9293/)\n- [IETF — RFC 768: UDP (periksa pembaruan pada halaman RFC)](https://www.rfc-editor.org/info/rfc768/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "650cbd02-6587-55d8-9275-b4ee04aa29e9",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "biner-dan-desimal",
    "title": "Bilangan biner dan desimal",
    "summary": "Mengonversi octet IPv4 antara biner dan desimal.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengonversi octet IPv4 antara biner dan desimal.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IETF — RFC 3021: prefix /31 pada link point-to-point](https://www.rfc-editor.org/info/rfc3021/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)\n- [IETF — RFC 4291: IPv6 Addressing Architecture](https://www.rfc-editor.org/info/rfc4291/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "6ad0a878-a83a-56dc-9be4-25acbab4b4fc",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "ipv4-dan-cidr",
    "title": "IPv4 dan CIDR",
    "summary": "Membaca IPv4, prefix, dan kategori alamat secara benar.",
    "sortOrder": 200,
    "contentState": "READY",
    "prerequisiteText": "Bilangan biner/desimal; pengantar IPv4.",
    "bodyMarkdown": "## Tujuan\nMemahami format IPv4 32 bit, prefix CIDR, serta perbedaan bagian jaringan dan host.\n\n## Konsep\nDalam bilangan biner, delapan bit satu octet memiliki bobot 128, 64, 32, 16, 8, 4, 2, dan 1. Pilih bobot sesuai posisi bit yang bernilai satu. IPv4 memiliki 32 bit yang ditulis sebagai empat octet desimal 0–255. Notasi 192.168.10.130/26 menyatakan bahwa 26 bit pertama adalah prefix dan 6 bit sisanya berada dalam bagian host. Subnet mask berisi 26 bit satu diikuti 6 bit nol, yaitu 255.255.255.192. CIDR tidak mengharuskan batas kelas A/B/C lama; prefix menentukan ukuran blok.\n\n## Cara kerja\nUntuk /26, octet terakhir mask 192 = biner 11000000. Ukuran blok 64 alamat. Octet terakhir alamat 130 berada dalam rentang 128–191; network adalah 192.168.10.128/26 dan alamat terakhir .191. Dua host yang ingin berkomunikasi pada satu link harus memiliki konfigurasi subnet/rute yang konsisten; VLAN atau kebijakan bisa tetap memisahkan dua endpoint.\n\n## Ilustrasi\n~~~text\nIP   192 . 168 . 10 . 130 = ... 10000010\nMask 255 . 255 .255 . 192 = ... 11000000\n                               NNHHHHHH\nN=bagian prefix, H=bagian host pada octet terakhir\nNetwork = ...10000000 = .128\n~~~\n\n## Contoh\nBlok privat IPv4 adalah 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16. Tidak semua alamat di luar blok privat dapat dirutekan di internet: ada loopback, link-local, blok dokumentasi, dan alamat khusus lain. Gunakan blok dokumentasi seperti 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 untuk contoh publik, bukan alamat organisasi nyata.\n\n## Kesalahan umum\n- Menganggap 172.x.x.x semuanya privat; hanya 172.16.0.0 sampai 172.31.255.255 pada blok privat itu.\n- Menentukan prefix hanya dari octet pertama atau tiga octet pertama.\n- Menyamakan alamat nonprivat dengan alamat yang pasti dapat dirutekan secara global.\n\n## Latihan\nUbah 192.168.10.130/26 ke mask, network dan alamat terakhir. Klasifikasikan 10.0.5.1, 172.31.0.1, 172.32.0.1, 127.0.0.1 dan 192.0.2.8 dengan registry IANA. Jangan gunakan alamat contoh sebagai target jaringan publik.\n\n## Sumber\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)\n- [IETF — RFC 5737: blok IPv4 dokumentasi](https://www.rfc-editor.org/info/rfc5737/)\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)",
    "selfChecksJson": "[{\"question\":\"Mask /26 adalah?\",\"answer\":\"255.255.255.192.\"},{\"question\":\"Network dari 192.168.10.130/26 adalah?\",\"answer\":\"192.168.10.128/26.\"},{\"question\":\"Apakah semua 172.x.x.x privat?\",\"answer\":\"Tidak, blok privatnya 172.16.0.0/12; kategori alamat lain harus diperiksa secara terpisah.\"}]"
  },
  {
    "id": "5fba3dce-a0ef-5ac0-b4ea-949bf2da5a4a",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "subnetting-ipv4",
    "title": "Subnetting IPv4",
    "summary": "Menghitung subnet IPv4 dengan benar, termasuk kasus khusus /31 dan /32.",
    "sortOrder": 300,
    "contentState": "READY",
    "prerequisiteText": "IPv4/CIDR; konversi biner dasar.",
    "bodyMarkdown": "## Tujuan\nMenghitung network, subnet mask, rentang alamat, broadcast dan jumlah alamat host dalam konteks yang tepat.\n\n## Konsep\nUntuk prefix p, jumlah alamat dalam blok IPv4 adalah 2^(32-p). Pada subnet konvensional dengan p ≤ 30, network address dan directed broadcast tidak dialokasikan sebagai alamat host biasa; jumlah host teoritis = total − 2. Prefix /31 pada link point-to-point yang mendukung RFC 3021 memiliki dua alamat endpoint; /32 merepresentasikan satu alamat, misalnya host route, bukan subnet LAN biasa. Nilai matematika bukan jaminan semua alamat boleh ditugaskan: periksa IANA dan kebijakan platform.\n\n## Cara kerja\nUntuk 192.168.1.130/26:\n1. Mask = 255.255.255.192; host bits 6.\n2. Ukuran blok 64. Rentang octet terakhir: 0–63, 64–127, 128–191, 192–255.\n3. Alamat .130 berada pada blok .128–.191.\n4. Network 192.168.1.128, broadcast .191, host pertama .129 dan terakhir .190; 62 alamat host konvensional.\n\n## Ilustrasi\n~~~text\n192.168.1.0/24 dibagi empat:\n.0/26       .64/26      .128/26     .192/26\n0–63        64–127      128–191      192–255\n62 host     62 host     62 host      62 host\n~~~\n\n## Contoh\n| Prefix | Total | Host/endpoint teoritis | Konteks |\n|---|---:|---:|---|\n| /24 | 256 | 254 | subnet biasa |\n| /27 | 32 | 30 | subnet biasa |\n| /30 | 4 | 2 | subnet biasa |\n| /31 | 2 | 2 | point-to-point, RFC 3021 |\n| /32 | 1 | 1 alamat | host route, tidak ada directed broadcast subnet |\n\nUntuk 192.168.1.0/24 dengan 4 kelompok yang membutuhkan masing-masing 50 host, /26 menyediakan 62 host per blok. Jika kebutuhan berbeda, VLSM dapat menggunakan ukuran prefix berbeda dengan alokasi tanpa overlap.\n\n## Kesalahan umum\n- Menggunakan total − 2 tanpa pengecualian untuk /31 dan /32.\n- Menulis alamat input .130 sebagai network address /26.\n- Memilih prefix hanya berdasarkan jumlah host tanpa mempertimbangkan pertumbuhan atau perangkat/segmen yang membutuhkan alamat.\n\n## Latihan\nHitung manual 10.12.4.77/27: mask, network, broadcast, host pertama/terakhir, jumlah usable. Jawaban: mask 255.255.255.224; network 10.12.4.64; broadcast 10.12.4.95; range 10.12.4.65–10.12.4.94; 30. Verifikasi menggunakan kalkulator NetPath jika sudah tersedia.\n\n## Sumber\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IETF — RFC 3021: prefix /31 pada link point-to-point](https://www.rfc-editor.org/info/rfc3021/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)",
    "selfChecksJson": "[{\"question\":\"Apa network dan broadcast 192.168.1.130/26?\",\"answer\":\"Network 192.168.1.128, broadcast 192.168.1.191; 62 host konvensional.\"},{\"question\":\"Berapa usable pada /31 untuk link point-to-point yang mendukung RFC 3021?\",\"answer\":\"Dua alamat endpoint. Tidak diperlakukan sebagai subnet LAN konvensional dengan dua alamat reserved.\"},{\"question\":\"Berapa host biasa yang tersedia pada /27?\",\"answer\":\"30 alamat, yaitu 2^5 − 2.\"}]"
  },
  {
    "id": "c6b0280a-20d0-5a37-b86b-20bc6d11e61a",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "alamat-ip-khusus",
    "title": "Alamat privat, publik dan alamat khusus",
    "summary": "Mengklasifikasikan blok privat, loopback, link-local dan blok dokumentasi.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengklasifikasikan blok privat, loopback, link-local dan blok dokumentasi.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IETF — RFC 3021: prefix /31 pada link point-to-point](https://www.rfc-editor.org/info/rfc3021/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)\n- [IETF — RFC 4291: IPv6 Addressing Architecture](https://www.rfc-editor.org/info/rfc4291/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "9c030cee-7db2-51fb-b6ad-d7392ebb20c8",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "vlsm",
    "title": "VLSM dan alokasi alamat",
    "summary": "Membagi blok ke subnet berbeda ukuran tanpa tumpang tindih.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembagi blok ke subnet berbeda ukuran tanpa tumpang tindih.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IETF — RFC 3021: prefix /31 pada link point-to-point](https://www.rfc-editor.org/info/rfc3021/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)\n- [IETF — RFC 4291: IPv6 Addressing Architecture](https://www.rfc-editor.org/info/rfc4291/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "318cbf08-c35a-57a7-b424-d6cd873c7867",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "agregasi-prefix",
    "title": "Agregasi prefix dan summarization",
    "summary": "Memeriksa apakah beberapa prefix dapat diringkas tanpa menarik jaringan tak dimaksudkan.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemeriksa apakah beberapa prefix dapat diringkas tanpa menarik jaringan tak dimaksudkan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IETF — RFC 3021: prefix /31 pada link point-to-point](https://www.rfc-editor.org/info/rfc3021/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)\n- [IETF — RFC 4291: IPv6 Addressing Architecture](https://www.rfc-editor.org/info/rfc4291/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "779df3aa-3b0d-5b4c-9ccd-4d3fdc4be884",
    "moduleId": "a0e8f98f-9274-5802-813c-6cb2f21b18a8",
    "slug": "ipv6-addressing",
    "title": "Pengalamatan IPv6",
    "summary": "Mengenali notasi heksadesimal, prefix, link-local, global unicast dan multicast.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengenali notasi heksadesimal, prefix, link-local, global unicast dan multicast.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 4632: CIDR](https://www.rfc-editor.org/info/rfc4632/)\n- [IETF — RFC 3021: prefix /31 pada link point-to-point](https://www.rfc-editor.org/info/rfc3021/)\n- [IANA — IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry)\n- [IETF — RFC 4291: IPv6 Addressing Architecture](https://www.rfc-editor.org/info/rfc4291/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "b3b2c362-0cf7-5961-8312-d79d9658f7f4",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "dns-resolution",
    "title": "DNS dan resolusi nama",
    "summary": "Menjelaskan resolusi nama, cache dan peran resolver/authoritative server.",
    "sortOrder": 100,
    "contentState": "READY",
    "prerequisiteText": "IP, TCP/UDP dan konsep client-server.",
    "bodyMarkdown": "## Tujuan\nMembedakan DNS resolver, server authoritative, caching, serta beberapa jenis record DNS.\n\n## Konsep\nDNS adalah sistem nama hierarkis dan terdistribusi. DNS dapat menyediakan berbagai record: A untuk alamat IPv4, AAAA untuk IPv6, CNAME untuk alias, MX untuk mail exchanger dan NS untuk nama server. DNS bukan sekadar daftar IP tunggal bagi tiap domain; suatu nama dapat mempunyai beberapa record.\n\n## Cara kerja\nClient biasa mengirim pertanyaan ke recursive resolver yang dikonfigurasi. Jika cache valid, resolver dapat mengembalikan hasil tanpa mengulang pencarian. Bila tidak, dalam model sederhana resolver mengikuti delegasi dari root ke server TLD kemudian authoritative server bagi zona yang dicari, lalu mengembalikan hasil. Referral, cache, forwarding, CNAME dan perilaku resolver dapat mengubah langkah nyata. TTL record memengaruhi lama cache; tidak semua pencarian menghubungi root. DNS tradisional dapat menggunakan UDP maupun TCP port 53; metode transport terenkripsi memiliki mekanisme berbeda.\n\n## Ilustrasi\n~~~text\nClient → Recursive resolver\n             │ cache hit? → hasil\n             └ cache miss → Root → TLD → Authoritative\nClient ← hasil yang tersedia\n~~~\nPanah root/TLD/authoritative menggambarkan proses delegasi konseptual, bukan koneksi langsung dari setiap client.\n\n## Contoh\nJika contoh.test didefinisikan dalam lab pribadi dengan record A 192.0.2.10, resolver dapat mengembalikan alamat itu. Ini contoh dokumentasi, bukan situs nyata. Aplikasi kemudian mencoba menghubungi layanan pada alamat/port terkait; keberhasilan DNS tidak menjamin server layanan hidup.\n\n## Kesalahan umum\n- Menganggap root DNS menyimpan semua alamat domain.\n- Menganggap DNS hanya bekerja melalui UDP.\n- Menyamakan DNS timeout dengan NXDOMAIN atau menganggap berhasil resolve menjamin aplikasi bisa diakses.\n\n## Latihan\nJalankan nslookup atau dig untuk nama milik sendiri atau domain contoh yang diizinkan; identifikasi resolver, record dan status hasil. Untuk lab tanpa internet, gunakan DNS server virtual. Bandingkan pengujian konektivitas IP dan resolusi nama; catat jangan menyimpulkan status hanya dari ping.\n\n## Sumber\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 3596: DNS AAAA](https://www.rfc-editor.org/info/rfc3596/)\n- [IETF — RFC 7766: DNS over TCP](https://www.rfc-editor.org/info/rfc7766/)\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[{\"question\":\"Jika resolver mempunyai cache yang masih valid, haruskah menghubungi root lagi?\",\"answer\":\"Tidak; resolver dapat menjawab dari cache apabila sesuai.\"},{\"question\":\"Apa perbedaan record A dan AAAA?\",\"answer\":\"A memuat alamat IPv4; AAAA memuat alamat IPv6.\"},{\"question\":\"Apakah DNS hanya menggunakan UDP port 53?\",\"answer\":\"Tidak. DNS tradisional juga dapat menggunakan TCP port 53; ada transport DNS terenkripsi lain.\"}]"
  },
  {
    "id": "dcc1a894-7f80-52f9-bce1-ec760e38e06d",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "dhcp-dora",
    "title": "DHCPv4 dan DORA",
    "summary": "Menelusuri pertukaran awal DHCPv4 dan opsi konfigurasi.",
    "sortOrder": 200,
    "contentState": "READY",
    "prerequisiteText": "IPv4, subnet mask, gateway dan client-server.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan fungsi DHCPv4, empat pesan umum pada alokasi awal alamat, dan diagnosis dasar.\n\n## Konsep\nDHCP menyediakan parameter jaringan agar client tidak harus memasukkan semua alamat secara manual. DHCPv4 dapat memberikan alamat, mask, gateway (opsi router), DNS, dan lease time sesuai konfigurasi. DHCPv4 memakai UDP port server 67 dan client 68. Riwayat lease, retransmission, relay serta renew memiliki alur lain; DORA menggambarkan alokasi awal yang berhasil pada contoh dasar.\n\n## Cara kerja\n1. Discover: client yang belum dikonfigurasi mencari server, biasanya broadcast pada segmen lokal.\n2. Offer: server menawarkan alamat dan parameter yang tersedia.\n3. Request: client memilih penawaran serta meminta alamat tersebut dalam proses alokasi awal.\n4. Ack: server mengonfirmasi alokasi dan parameter. Client menerapkan konfigurasi sesuai proses protokol (termasuk pemeriksaan konflik); server dapat mengirim NAK pada keadaan tertentu.\n\n## Ilustrasi\n~~~text\nClient                              Server DHCPv4\nDISCOVER ───────────────────────────>\n            <────────────────── OFFER\nREQUEST ────────────────────────────>\n            <──────────────────── ACK\nalamat + mask + gateway + DNS (sesuai opsi)\n~~~\nBroadcast tidak otomatis diteruskan router biasa. DHCP relay dapat meneruskan pertukaran antara subnet client dan server.\n\n## Contoh\nPool LAN 192.168.10.100–192.168.10.150 dengan mask /24, gateway 192.168.10.1 dan DNS yang dikonfigurasi. Client yang mendapat 192.168.10.110 dapat terhubung secara lokal jika link/mask benar. Koneksi internet tetap memerlukan rute/gateway upstream dan layanan yang berfungsi.\n\n## Kesalahan umum\n- Menganggap empat pesan selalu muncul pada setiap renewal.\n- Menganggap DHCP server selalu router; server dapat berada pada perangkat lain.\n- Menyamakan berhasil mendapat IP dengan berhasil mengakses internet.\n\n## Latihan\nBuat satu LAN terisolasi di Packet Tracer dengan DHCP server dan dua client. Aktifkan DHCP pada client, catat alamat, mask, gateway dan DNS aktual; amati rangkaian pesan pada simulasi jika tersedia. Buat kegagalan dengan menonaktifkan server dalam lab, lalu diagnosis penyebabnya.\n\n## Sumber\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Networking Academy — Networking Basics](https://www.netacad.com/courses/networking-basics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[{\"question\":\"Apa urutan DORA untuk alokasi awal yang berhasil?\",\"answer\":\"Discover, Offer, Request, ACK.\"},{\"question\":\"Apakah DHCP hanya memberi IP?\",\"answer\":\"Tidak; dapat memberi mask, gateway, DNS, lease dan opsi lain sesuai konfigurasi.\"},{\"question\":\"Jika server DHCP berbeda subnet, bagaimana pesan awal dapat mencapai server?\",\"answer\":\"Melalui DHCP relay yang dikonfigurasi, bukan otomatis oleh router biasa.\"}]"
  },
  {
    "id": "d97f760a-a60c-5d34-80cc-4ab4be4e81de",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "dhcp-relay",
    "title": "DHCP relay",
    "summary": "Menjelaskan bagaimana pesan DHCP dari subnet berbeda mencapai server.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan bagaimana pesan DHCP dari subnet berbeda mencapai server.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "be73dd00-dec0-5119-a79b-6b8be1cd3ac4",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "nat-pat",
    "title": "NAT dan PAT",
    "summary": "Membedakan translasi alamat dengan translasi alamat serta port.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan translasi alamat dengan translasi alamat serta port.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "e4e6bda8-e979-57e1-8159-4108cca7e0f3",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "http-https-tls",
    "title": "HTTP, HTTPS dan TLS",
    "summary": "Membedakan permintaan aplikasi dan perlindungan transport melalui TLS.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan permintaan aplikasi dan perlindungan transport melalui TLS.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "b81d9658-2a3d-5c33-ba94-59c265f7cd38",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "ssh-ntp",
    "title": "SSH dan NTP",
    "summary": "Menjelaskan peran remote management aman dan sinkronisasi waktu.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan peran remote management aman dan sinkronisasi waktu.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "12f036d3-7805-5ce2-9a75-53b359913904",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "snmp-aaa",
    "title": "SNMP dan AAA",
    "summary": "Membedakan monitoring dari autentikasi, otorisasi dan akuntansi.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan monitoring dari autentikasi, otorisasi dan akuntansi.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "6db6b9e7-e559-5b06-8039-40193e995c0b",
    "moduleId": "36bf2c4c-d416-591a-b5b7-9b8770ff8cb7",
    "slug": "qos",
    "title": "Quality of Service",
    "summary": "Menjelaskan klasifikasi, antrean dan penanganan trafik saat terjadi kemacetan.",
    "sortOrder": 800,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan klasifikasi, antrean dan penanganan trafik saat terjadi kemacetan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc1034/)\n- [IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)](https://www.rfc-editor.org/info/rfc2131/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "3cb09c4c-1944-571e-80d8-f6ae143e22e6",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "mac-address-table",
    "title": "MAC address table",
    "summary": "Memprediksi pembelajaran MAC sumber, forwarding, flooding dan aging.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemprediksi pembelajaran MAC sumber, forwarding, flooding dan aging.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "afffbf82-b182-5786-83b7-8e644505a486",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "broadcast-domain",
    "title": "Broadcast domain dan collision domain",
    "summary": "Membedakan batas broadcast dengan collision pada Ethernet.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan batas broadcast dengan collision pada Ethernet.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8a96efa3-2f9e-5d0e-aed3-f8ccc08eb3b0",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "vlan-dan-inter-vlan",
    "title": "VLAN dan dasar inter-VLAN routing",
    "summary": "Memahami VLAN, access, trunk dan routing antar-VLAN.",
    "sortOrder": 300,
    "contentState": "READY",
    "prerequisiteText": "Ethernet switching, MAC, IPv4/subnetting dan routing dasar.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan pemisahan broadcast domain dengan VLAN dan kebutuhan Layer 3 untuk berkomunikasi antar-VLAN.\n\n## Konsep\nVLAN membagi jaringan Layer 2 menjadi broadcast domain logis. Satu switch fisik bisa melayani beberapa VLAN. Port access biasa membawa trafik endpoint dalam satu VLAN tanpa tag di kabel pada skenario standar (ada pengecualian seperti voice VLAN). Trunk 802.1Q memungkinkan beberapa VLAN melewati satu link; frame umumnya ditandai VLAN ID, dengan native VLAN/untagged sesuai konfigurasi. VLAN tidak otomatis merupakan firewall.\n\n## Cara kerja\nContoh: VLAN 10 Staff = 192.168.10.0/24, VLAN 20 Guest = 192.168.20.0/24. Host pada VLAN berbeda tidak saling bertukar broadcast Layer 2. Untuk komunikasi antar-subnet/VLAN, diperlukan fungsi routing, misalnya router dengan subinterface 802.1Q (router-on-a-stick) atau switch Layer 3 dengan SVI. Gateway ditentukan per subnet, dan ACL/firewall dapat membatasi trafik yang diizinkan.\n\n## Ilustrasi\n~~~text\nStaff A ─ access VLAN 10 ─┐\n                           ├─ Switch ─ trunk 10,20 ─ Router L3\nGuest B ─ access VLAN 20 ─┘          gateways .10.1 dan .20.1\n~~~\nTrunk membawa VLAN yang diizinkan; routing terjadi pada router, tidak hanya karena trunk tersedia.\n\n## Contoh\nA = 192.168.10.10/24 gateway .10.1; B = 192.168.20.10/24 gateway .20.1. Bila routing tidak diaktifkan, trunk saja tidak mengizinkan paket lintas subnet. Bila routing diaktifkan dan rute benar, komunikasi bisa terjadi jika kebijakan firewall/ACL mengizinkan. Untuk guest, biasanya akses dibatasi sesuai kebutuhan.\n\n## Kesalahan umum\n- Menyamakan VLAN ID dengan nomor subnet; asosiasi contoh bersifat pilihan desain.\n- Menganggap trunk melakukan routing.\n- Menganggap VLAN sendirian memberi seluruh perlindungan keamanan.\n- Native VLAN mismatch atau VLAN tidak masuk allowed list menyebabkan gangguan; periksa konfigurasi platform.\n\n## Latihan\nDalam lab Packet Tracer, buat dua VLAN dan dua PC, alamat IP berbeda subnet. Verifikasi kegagalan lintas VLAN sebelum gateway/routing; kemudian konfigurasi router-on-a-stick atau SVI sesuai perangkat lab dan verifikasi konektivitas serta batas akses. Simpan diagram, tabel IP dan hasil pengujian. Jangan mengubah trunk jaringan produksi.\n\n## Sumber\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[{\"question\":\"Apakah trunk dapat melakukan routing antar-VLAN sendiri?\",\"answer\":\"Tidak; trunk membawa frame beberapa VLAN. Routing Layer 3 diperlukan untuk meneruskan paket antar-subnet.\"},{\"question\":\"Apakah host dari dua VLAN berbeda menerima broadcast Layer 2 yang sama?\",\"answer\":\"Tidak secara normal; VLAN memisahkan broadcast domain Layer 2.\"},{\"question\":\"Apakah VLAN adalah pengganti firewall?\",\"answer\":\"Tidak. VLAN memberi segmentasi Layer 2; kebijakan akses lintas VLAN memerlukan kontrol Layer 3/keamanan yang sesuai.\"}]"
  },
  {
    "id": "a151aade-5863-5a2f-8217-742725dc8253",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "stp-rstp",
    "title": "STP dan RSTP",
    "summary": "Menjelaskan bagaimana topologi bebas loop dipilih untuk jalur redundan.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan bagaimana topologi bebas loop dipilih untuk jalur redundan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "4d3d28d3-f6db-5cbe-993e-ac2b15f8d94f",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "lacp-etherchannel",
    "title": "LACP dan EtherChannel",
    "summary": "Menjelaskan agregasi link dan memeriksa kesesuaian anggota.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan agregasi link dan memeriksa kesesuaian anggota.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8ca8638b-6480-55af-bd88-484cd772896a",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "lldp-cdp",
    "title": "LLDP dan CDP",
    "summary": "Menginterpretasikan informasi neighbor untuk dokumentasi topologi.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenginterpretasikan informasi neighbor untuk dokumentasi topologi.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "46a3c573-60c6-51a0-81aa-5c16e7cc28cd",
    "moduleId": "701b9552-e79e-53fb-93e1-3ff528e759a4",
    "slug": "switch-security",
    "title": "Keamanan Layer 2",
    "summary": "Membedakan port security, DHCP snooping dan inspeksi ARP sesuai platform.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan port security, DHCP snooping dan inspeksi ARP sesuai platform.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco — Inter-VLAN routing menggunakan router eksternal](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)",
    "selfChecksJson": "[]"
  },
  {
    "id": "f8eeb943-92ae-5124-8583-33f93e530f38",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "routing-table",
    "title": "Routing table dan next hop",
    "summary": "Membaca prefix tujuan, next hop dan interface keluar dalam tabel rute.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembaca prefix tujuan, next hop dan interface keluar dalam tabel rute.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "07b8025e-cd3d-5762-9833-3f1238cf607f",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "longest-prefix-match",
    "title": "Longest prefix match",
    "summary": "Memilih rute dengan prefix cocok paling spesifik.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemilih rute dengan prefix cocok paling spesifik.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8313ba11-43bd-57fb-a606-a3df8b4bee09",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "static-default-route",
    "title": "Static route dan default route",
    "summary": "Merancang rute statis serta rute default pada topologi kecil.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMerancang rute statis serta rute default pada topologi kecil.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "bf861b9a-66b7-5360-9c9f-2825e0d54fa5",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "metric-dan-distance",
    "title": "Metric dan administrative distance",
    "summary": "Membedakan preferensi sumber rute dan metric protokol pada platform tertentu.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan preferensi sumber rute dan metric protokol pada platform tertentu.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8f57ddd3-9bdd-5a74-b88f-a310c7b7097c",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "ospfv2",
    "title": "OSPFv2 dasar",
    "summary": "Menjelaskan neighbor, area, link-state dan cost tanpa menyamakan cost dengan hop count.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan neighbor, area, link-state dan cost tanpa menyamakan cost dengan hop count.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "a1fcf301-0b34-5385-b8df-7c5fd9025a19",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "bgp-intro",
    "title": "BGP dan Autonomous System",
    "summary": "Menjelaskan peran BGP antar-AS dan pentingnya kebijakan rute.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan peran BGP antar-AS dan pentingnya kebijakan rute.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "5ae0dc43-75d3-54f0-a1a6-726f8f54388a",
    "moduleId": "72908ce4-be4e-5f84-8b5f-125d049a6089",
    "slug": "redundansi-gateway",
    "title": "Redundansi default gateway",
    "summary": "Menjelaskan fungsi virtual gateway dan failover tanpa menganggapnya pengganti routing.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan fungsi virtual gateway dan failover tanpa menganggapnya pengganti routing.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [IETF — RFC 1812: persyaratan router IPv4](https://www.rfc-editor.org/info/rfc1812/)\n- [IETF — RFC 2328: OSPFv2](https://www.rfc-editor.org/info/rfc2328/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "4ce9b280-8c2e-5cdc-9349-ef965644a988",
    "moduleId": "36c5a1e0-2e70-5ef7-9fca-abb6d087c9da",
    "slug": "wifi-standar",
    "title": "Standar Wi-Fi dan pita frekuensi",
    "summary": "Membedakan pita, channel width dan standar perangkat.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan pita, channel width dan standar perangkat.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8e4af855-bfc1-5603-bb98-d8efcf59a9b5",
    "moduleId": "36c5a1e0-2e70-5ef7-9fca-abb6d087c9da",
    "slug": "rf-rssi-snr",
    "title": "RF, RSSI, SNR dan interferensi",
    "summary": "Menjelaskan kualitas sinyal dan penyebab throughput rendah.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan kualitas sinyal dan penyebab throughput rendah.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "eedbca81-193a-510d-bf25-06e80625f094",
    "moduleId": "36c5a1e0-2e70-5ef7-9fca-abb6d087c9da",
    "slug": "ssid-roaming",
    "title": "SSID, BSSID dan roaming",
    "summary": "Membedakan identitas layanan dan radio/AP serta proses roaming.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan identitas layanan dan radio/AP serta proses roaming.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "88eabd42-4164-5727-b7fd-2c312047e188",
    "moduleId": "36c5a1e0-2e70-5ef7-9fca-abb6d087c9da",
    "slug": "wifi-security",
    "title": "Keamanan WPA2/WPA3",
    "summary": "Memilih pengamanan Wi-Fi sesuai dukungan perangkat dan skenario.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemilih pengamanan Wi-Fi sesuai dukungan perangkat dan skenario.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "303ec678-2e8d-51dc-bbc5-9435b988446b",
    "moduleId": "36c5a1e0-2e70-5ef7-9fca-abb6d087c9da",
    "slug": "wireless-survey",
    "title": "Wireless site survey",
    "summary": "Menentukan titik pengukuran dan menafsirkan cakupan berdasarkan data.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenentukan titik pengukuran dan menafsirkan cakupan berdasarkan data.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "50cb32b5-dfa4-56c9-8f26-bfc71f26a5f4",
    "moduleId": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "acl-firewall",
    "title": "ACL dan firewall",
    "summary": "Membedakan pemfilteran stateless dan stateful serta mengevaluasi urutan rule.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan pemfilteran stateless dan stateful serta mengevaluasi urutan rule.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "f27f69b8-efcd-5f58-a3e8-3217b7d7754c",
    "moduleId": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "segmentasi-dmz",
    "title": "Segmentasi dan DMZ",
    "summary": "Merancang batas akses berdasarkan fungsi perangkat.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMerancang batas akses berdasarkan fungsi perangkat.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "07af7d91-1dda-56a6-aa6f-71c65a6b7f8e",
    "moduleId": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "vpn-ipsec-wireguard",
    "title": "VPN, IPsec dan WireGuard",
    "summary": "Menjelaskan fungsi tunnel aman dan perbedaan akses remote/site-to-site.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan fungsi tunnel aman dan perbedaan akses remote/site-to-site.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "61ed2efb-095e-508c-92d7-e30a9bfabc46",
    "moduleId": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "sertifikat-tls",
    "title": "Sertifikat dan TLS",
    "summary": "Menjelaskan tujuan validasi identitas dan enkripsi komunikasi.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan tujuan validasi identitas dan enkripsi komunikasi.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "3239ffa6-eb3c-58a2-ab09-bd9831a1c988",
    "moduleId": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "ids-ips",
    "title": "IDS dan IPS",
    "summary": "Membedakan deteksi dengan tindakan pencegahan serta false positive.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan deteksi dengan tindakan pencegahan serta false positive.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "6c24d5a7-cbe8-564e-8559-ab37cc84988c",
    "moduleId": "ca557a0c-5382-5de9-aee6-8a1641b9abe3",
    "slug": "hardening-8021x",
    "title": "Hardening dan 802.1X",
    "summary": "Menyusun checklist pengamanan akses perangkat dan autentikasi port.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenyusun checklist pengamanan akses perangkat dan autentikasi port.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "2e57803a-78df-5d4f-91ca-9dd42a2c9a35",
    "moduleId": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "linux-cli",
    "title": "Linux CLI dan filesystem",
    "summary": "Menggunakan navigasi file, permission, process dan layanan dasar di VM lokal.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenggunakan navigasi file, permission, process dan layanan dasar di VM lokal.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "247bdd79-014e-58ac-89b7-7f49e703b1ba",
    "moduleId": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "linux-ip",
    "title": "Konfigurasi IP Linux",
    "summary": "Membaca interface, alamat, route dan neighbor menggunakan ip.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembaca interface, alamat, route dan neighbor menggunakan ip.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "d13e0497-6c5d-5e84-b5e7-fa9e006a7abb",
    "moduleId": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "ssh-services-logs",
    "title": "SSH, layanan dan log Linux",
    "summary": "Memeriksa status layanan dan log untuk mendiagnosis koneksi.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemeriksa status layanan dan log untuk mendiagnosis koneksi.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "ccacc279-a62c-5839-a7b3-687e24698c41",
    "moduleId": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "virtual-machine",
    "title": "Virtual machine dan hypervisor",
    "summary": "Menjelaskan isolasi VM dan cara memilih mode jaringan lab.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan isolasi VM dan cara memilih mode jaringan lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "49087154-ed77-5920-8416-48283e09a72a",
    "moduleId": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "virtual-switch",
    "title": "Virtual switch, bridge dan NAT VM",
    "summary": "Membedakan host-only, bridged dan NAT dalam konteks lab.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan host-only, bridged dan NAT dalam konteks lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "50ef9f3e-19b6-55b4-92df-75164e5a9e8e",
    "moduleId": "76ce2f66-c16d-5b76-a373-56b3905ec7c3",
    "slug": "tcpdump-dasar",
    "title": "Analisis paket dengan tcpdump",
    "summary": "Memilih antarmuka yang berizin dan membaca hasil capture lokal.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemilih antarmuka yang berizin dan membaca hasil capture lokal.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "769cab67-16a3-5661-92b2-e1fad001c0ae",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "troubleshooting-metode",
    "title": "Metode troubleshooting",
    "summary": "Membatasi cakupan, menguji hipotesis, memperbaiki dan memverifikasi secara sistematis.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembatasi cakupan, menguji hipotesis, memperbaiki dan memverifikasi secara sistematis.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "17d5c207-3c65-5f46-a36e-fe1f38bebbbc",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "ping-traceroute",
    "title": "Ping, traceroute dan pemeriksaan DNS",
    "summary": "Membedakan bukti konektivitas IP, lintasan dan resolusi nama tanpa kesimpulan berlebihan.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan bukti konektivitas IP, lintasan dan resolusi nama tanpa kesimpulan berlebihan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "9878f959-725a-5d0a-a3a5-dadec6c24652",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "wireshark-filter",
    "title": "Wireshark dan display filter",
    "summary": "Memilih capture lab berizin serta memfilter dan menafsirkan paket.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMemilih capture lab berizin serta memfilter dan menafsirkan paket.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8938cc8e-5b10-5929-ad1b-19789e95b913",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "snmp-monitoring",
    "title": "Monitoring SNMP dan metrik",
    "summary": "Membaca metrik interface, availability dan error.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembaca metrik interface, availability dan error.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "cf5a56d6-8ab9-54da-903e-caa23783e029",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "zabbix-dan-alert",
    "title": "Zabbix dan alerting",
    "summary": "Merancang trigger berdasarkan kondisi yang dapat diukur, bukan sekadar status.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMerancang trigger berdasarkan kondisi yang dapat diukur, bukan sekadar status.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8b6da762-64d0-5169-914b-46f04431ac45",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "sla-rca",
    "title": "SLA, incident report dan RCA",
    "summary": "Mencatat dampak, timeline operasional, sebab terverifikasi dan tindakan.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMencatat dampak, timeline operasional, sebab terverifikasi dan tindakan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "889031ff-dea2-5052-ba52-9b0dbb2a8560",
    "moduleId": "871e2b15-ef68-571c-9d89-efbdfe85bbeb",
    "slug": "change-backup",
    "title": "Backup konfigurasi dan rollback",
    "summary": "Menyusun rencana verifikasi dan rollback sebelum perubahan lab.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenyusun rencana verifikasi dan rollback sebelum perubahan lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "83126558-648a-5e36-a2fd-6550e09c7f14",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "routeros-dasar",
    "title": "RouterOS dan manajemen perangkat",
    "summary": "Mengakses RouterOS lab dengan aman serta membaca konfigurasi.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengakses RouterOS lab dengan aman serta membaca konfigurasi.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "b639638e-a8c3-5a45-8e12-4c49a0dc7f08",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "routeros-bridge-vlan",
    "title": "Bridge dan VLAN RouterOS",
    "summary": "Mengidentifikasi port, VLAN dan filtering yang diperlukan dalam lab.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengidentifikasi port, VLAN dan filtering yang diperlukan dalam lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "836cec26-df62-5154-af8c-ec1c983f9f5e",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "routeros-dhcp-route",
    "title": "DHCP dan routing RouterOS",
    "summary": "Mengonfigurasi layanan dasar dan memverifikasi tabel rute dalam lab.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMengonfigurasi layanan dasar dan memverifikasi tabel rute dalam lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "b971847b-dee3-5f8f-8d8b-408b9ae738e0",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "routeros-firewall-nat",
    "title": "Firewall dan NAT RouterOS",
    "summary": "Menganalisis aturan filter/NAT pada lab tanpa mengubah jaringan nyata.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenganalisis aturan filter/NAT pada lab tanpa mengubah jaringan nyata.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "7288c951-7aba-5f07-9a5c-c5b9d32be85b",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "routeros-queue",
    "title": "Queue dan bandwidth management",
    "summary": "Menjelaskan penggunaan antrean dan batas bandwidth pada skenario pelanggan.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan penggunaan antrean dan batas bandwidth pada skenario pelanggan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "a2302e1b-5c03-53eb-92f5-703eef5fc031",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "pppoe",
    "title": "PPPoE dan autentikasi pelanggan",
    "summary": "Menjelaskan hubungan session PPPoE, IP pelanggan dan AAA.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan hubungan session PPPoE, IP pelanggan dan AAA.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "d794a8b4-f41a-529f-9a72-c1f209b55f4b",
    "moduleId": "4205eb59-db7b-5b6a-8055-13363c53ba55",
    "slug": "fiber-isp",
    "title": "Fiber optic dan akses ISP",
    "summary": "Membedakan konsep redaman, konektor, ONT dan distribusi akses.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan konsep redaman, konektor, ONT dan distribusi akses.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "4ece5e34-8eb5-5173-92eb-61f7d7c79449",
    "moduleId": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "python-git",
    "title": "Python dasar dan Git",
    "summary": "Membuat skrip sederhana serta melacak perubahan kode dengan version control.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembuat skrip sederhana serta melacak perubahan kode dengan version control.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "bcf7a6ed-10dd-507a-af47-8657ce4879fe",
    "moduleId": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "json-yaml",
    "title": "JSON, YAML dan template",
    "summary": "Membaca struktur data perangkat dan memisahkan data dari template.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembaca struktur data perangkat dan memisahkan data dari template.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "1677ad9c-6ead-5657-b915-cae0f2f4de78",
    "moduleId": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "rest-api",
    "title": "REST API dan validasi",
    "summary": "Menyusun permintaan API lab dan memeriksa response/status dengan aman.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenyusun permintaan API lab dan memeriksa response/status dengan aman.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "04cf83c4-2557-51b8-8b16-c2642173dae5",
    "moduleId": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "netmiko",
    "title": "Netmiko dan backup konfigurasi",
    "summary": "Menjelaskan otomatisasi CLI serta penyimpanan konfigurasi tanpa membocorkan rahasia.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan otomatisasi CLI serta penyimpanan konfigurasi tanpa membocorkan rahasia.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "e4270139-63a5-559d-9fc1-8ff84c921031",
    "moduleId": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "ansible-network",
    "title": "Ansible network automation",
    "summary": "Mendeskripsikan inventory, playbook dan verifikasi hasil pada lab.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMendeskripsikan inventory, playbook dan verifikasi hasil pada lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "f6279b2a-021a-5056-8806-847c22addd21",
    "moduleId": "776d7b43-98aa-522e-a7ce-e0661c5408ca",
    "slug": "automation-testing",
    "title": "Pengujian dan idempotensi",
    "summary": "Menguji perubahan konfigurasi deterministik tanpa duplikasi atau efek tak terduga.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenguji perubahan konfigurasi deterministik tanpa duplikasi atau efek tak terduga.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "ebb3bdab-a6eb-5d2e-9bac-70210d9121c1",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "vpc-subnet",
    "title": "VPC dan subnet cloud",
    "summary": "Merancang blok CIDR serta pemisahan subnet pada jaringan virtual.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMerancang blok CIDR serta pemisahan subnet pada jaringan virtual.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "3566097c-e867-5907-8a94-d2d375b653f3",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "cloud-routing",
    "title": "Route table, internet gateway dan NAT gateway",
    "summary": "Membedakan fungsi rute, akses internet dan translasi egress cloud.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan fungsi rute, akses internet dan translasi egress cloud.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "2b62d198-54b7-563d-8afc-1e0267f34032",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "security-group-acl",
    "title": "Security group dan network ACL",
    "summary": "Membedakan kontrol akses cloud stateful dan stateless sesuai platform.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan kontrol akses cloud stateful dan stateless sesuai platform.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "14c54b4e-f5a2-576d-a665-cf5439f17876",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "cloud-load-balancing",
    "title": "Load balancing dan koneksi hybrid",
    "summary": "Menjelaskan distribusi trafik dan hubungan jaringan lokal dengan cloud.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan distribusi trafik dan hubungan jaringan lokal dengan cloud.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "12d7796b-a427-5b74-bd90-e94035de93f9",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "container-network",
    "title": "Container networking",
    "summary": "Membedakan network namespace, bridge dan pemetaan port.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan network namespace, bridge dan pemetaan port.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "268274fc-347a-56e2-b5f5-5ec6a19c74fd",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "sdn-sdwan",
    "title": "SDN dan SD-WAN",
    "summary": "Menjelaskan peran control plane/data plane dan pengelolaan jaringan terpusat.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan peran control plane/data plane dan pengelolaan jaringan terpusat.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "27b4a515-55d5-591d-8051-27afce87b8fc",
    "moduleId": "a04659ae-9cdb-5e5e-a8bc-b28db203d908",
    "slug": "mpls-vrf-vxlan",
    "title": "MPLS, VRF dan VXLAN pengantar",
    "summary": "Membedakan label switching, isolasi tabel rute dan overlay jaringan.",
    "sortOrder": 700,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembedakan label switching, isolasi tabel rute dan overlay jaringan.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [AWS — Apa itu Amazon VPC?](https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html)\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)",
    "selfChecksJson": "[]"
  },
  {
    "id": "1522e5da-7199-554e-8cbf-fd76165cde8b",
    "moduleId": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "small-office",
    "title": "Proyek jaringan kantor kecil",
    "summary": "Mendesain VLAN, IP plan, DHCP dan konektivitas dengan diagram dan hasil uji.",
    "sortOrder": 100,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMendesain VLAN, IP plan, DHCP dan konektivitas dengan diagram dan hasil uji.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "4dc4bca1-176e-5c5d-bdc6-f886dbf38615",
    "moduleId": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "multi-branch",
    "title": "Proyek jaringan multi-cabang",
    "summary": "Mendesain routing dan redundansi lab serta membuktikan jalur alternatif.",
    "sortOrder": 200,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMendesain routing dan redundansi lab serta membuktikan jalur alternatif.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "8da96bab-67d0-59af-9297-66276bcef2a0",
    "moduleId": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "mini-noc",
    "title": "Proyek mini NOC",
    "summary": "Membuat dokumentasi monitoring, alert dan incident report dari lab.",
    "sortOrder": 300,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembuat dokumentasi monitoring, alert dan incident report dari lab.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "b343c864-839e-5987-91b1-f5a98b9cf2f0",
    "moduleId": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "mini-isp",
    "title": "Proyek mini ISP",
    "summary": "Merancang layanan pelanggan simulasi dan mendokumentasikan kebijakan akses.",
    "sortOrder": 400,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMerancang layanan pelanggan simulasi dan mendokumentasikan kebijakan akses.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "b367781a-c706-52a4-8446-57ec5d0f233a",
    "moduleId": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "automation-project",
    "title": "Proyek otomatisasi jaringan",
    "summary": "Membuat backup konfigurasi lab yang teruji dan dokumentasi reproducible.",
    "sortOrder": 500,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMembuat backup konfigurasi lab yang teruji dan dokumentasi reproducible.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)",
    "selfChecksJson": "[]"
  },
  {
    "id": "cde9bd37-b3f0-53b2-a4f1-639c813da720",
    "moduleId": "369a09cc-5521-5f45-a151-1cdff67e88b1",
    "slug": "technical-interview",
    "title": "Dokumentasi dan interview teknis",
    "summary": "Menjelaskan keputusan desain, trade-off dan hasil troubleshooting dengan bukti.",
    "sortOrder": 600,
    "contentState": "OUTLINE",
    "prerequisiteText": "Pelajari topik sebelumnya pada modul ini serta fondasi yang berkaitan. Urutan bersifat rekomendasi.",
    "bodyMarkdown": "## Tujuan\nMenjelaskan keputusan desain, trade-off dan hasil troubleshooting dengan bukti.\n\n## Ringkasan\nMateri ini masih berupa outline. Pelajari tujuan dan sumber awal, lalu lengkapi penjelasan, contoh, ilustrasi, latihan, dan evaluasi sebelum mengubah status konten menjadi READY.\n\n## Sumber awal\n- [Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)\n- [Cisco Networking Academy — Getting Started with Cisco Packet Tracer](https://www.netacad.com/courses/getting-started-cisco-packet-tracer)\n- [MikroTik — dokumentasi resmi RouterOS](https://manual.mikrotik.com/docs/introduction/)\n- [Wireshark — User’s Guide](https://www.wireshark.org/docs/wsug_html_chunked/)\n- [Ansible — Network Getting Started](https://docs.ansible.com/projects/ansible/latest/network/getting_started/)",
    "selfChecksJson": "[]"
  }
];

export const outcomes: OutcomeSeed[] = [
  {
    "id": "ec842742-b049-53d2-908e-b03a66e4cf4e",
    "topicId": "b57fe5a3-a57a-5096-b53b-1344cc243be8",
    "text": "Membedakan fungsi endpoint, switch Layer 2, router, AP dan firewall.",
    "sortOrder": 100
  },
  {
    "id": "e725004c-25bc-59ef-8004-ea2e613243f9",
    "topicId": "b57fe5a3-a57a-5096-b53b-1344cc243be8",
    "text": "Menggambar topologi fisik sederhana dan menjelaskan aliran lokal/antar-subnet.",
    "sortOrder": 200
  },
  {
    "id": "05ebc834-ddeb-537b-bedf-cdf1a3353e2b",
    "topicId": "b57fe5a3-a57a-5096-b53b-1344cc243be8",
    "text": "Menjelaskan bahwa perangkat gabungan dapat menyediakan beberapa fungsi.",
    "sortOrder": 300
  },
  {
    "id": "b796b5ff-c5a3-5fdc-8d5d-2fc50e913af8",
    "topicId": "db5da97e-d2d4-5f9b-a0fd-49b138e64f07",
    "text": "Menjelaskan cakupan jaringan lokal, wide area, dan jaringan nirkabel.",
    "sortOrder": 100
  },
  {
    "id": "ecd290cb-4776-50b3-84ec-227a8ae470b2",
    "topicId": "ee181b06-255f-5e7b-8ec9-cf7f93d869db",
    "text": "Memilih media tembaga atau fiber sesuai kebutuhan dan menjelaskan peran Ethernet.",
    "sortOrder": 100
  },
  {
    "id": "dd9e1713-1370-5de7-a119-20a15e27ae7c",
    "topicId": "4accef7c-2a37-53a1-a323-bb081dae4faa",
    "text": "Membedakan kapasitas link, laju efektif, keterlambatan, variasi dan kehilangan paket.",
    "sortOrder": 100
  },
  {
    "id": "6015e8bb-92ab-59be-89df-c48b2fabc798",
    "topicId": "157ec15b-522e-51e1-b8fc-bdf3acac5830",
    "text": "Menggambar hubungan perangkat dan aliran komunikasi secara terpisah.",
    "sortOrder": 100
  },
  {
    "id": "4618f58f-0ca2-5eb8-8778-e4e3714acffc",
    "topicId": "9b72c6be-809f-5d07-b2d4-669a9c263424",
    "text": "Menjelaskan fungsi tujuh lapisan OSI dengan contoh yang relevan.",
    "sortOrder": 100
  },
  {
    "id": "5fc0c157-5957-56ed-99df-7c05de8d7667",
    "topicId": "9b72c6be-809f-5d07-b2d4-669a9c263424",
    "text": "Memetakan OSI ke model TCP/IP empat lapisan secara konseptual.",
    "sortOrder": 200
  },
  {
    "id": "f6eb0709-bd0b-5e23-b5f6-bc2eed926533",
    "topicId": "9b72c6be-809f-5d07-b2d4-669a9c263424",
    "text": "Menggunakan lapisan untuk menyusun hipotesis troubleshooting.",
    "sortOrder": 300
  },
  {
    "id": "923ea4bd-d8cb-50c9-9413-325a53d34535",
    "topicId": "dbfeed7e-ddf8-5450-b9d7-3d1657e5a9d7",
    "text": "Menyusun urutan enkapsulasi data aplikasi, transport, paket IP, dan frame.",
    "sortOrder": 100
  },
  {
    "id": "13769833-22fd-5a35-b7df-d74d5de6b0c1",
    "topicId": "dbfeed7e-ddf8-5450-b9d7-3d1657e5a9d7",
    "text": "Menentukan MAC next hop pada dua link Ethernet yang dirutekan.",
    "sortOrder": 200
  },
  {
    "id": "74cf608f-1d24-53d3-b8c4-ca616e99a9c9",
    "topicId": "dbfeed7e-ddf8-5450-b9d7-3d1657e5a9d7",
    "text": "Menjelaskan perubahan TTL pada router, bukan switch Layer 2.",
    "sortOrder": 300
  },
  {
    "id": "333f80b0-ac7b-59f2-b29d-a9266ed5b542",
    "topicId": "a99a53d1-aa56-50f4-91d6-3df195a5a094",
    "text": "Membedakan peran alamat IPv4 dan MAC pada Ethernet.",
    "sortOrder": 100
  },
  {
    "id": "837c1e13-cff3-5cdd-a02b-6f831da32a69",
    "topicId": "a99a53d1-aa56-50f4-91d6-3df195a5a094",
    "text": "Memilih alamat next hop yang perlu di-ARP dalam skenario lokal dan remote.",
    "sortOrder": 200
  },
  {
    "id": "3deb3b8b-4906-5866-b2bc-dfce3466e9d9",
    "topicId": "a99a53d1-aa56-50f4-91d6-3df195a5a094",
    "text": "Menjelaskan cache ARP serta batas broadcast VLAN.",
    "sortOrder": 300
  },
  {
    "id": "d2a4dd3f-a945-576b-879e-80e02e879ff0",
    "topicId": "76c8b5d6-cd65-577f-8610-317c18777132",
    "text": "Menjelaskan perbedaan layanan TCP dan UDP tanpa klaim mutlak performa.",
    "sortOrder": 100
  },
  {
    "id": "923b19b1-2b51-5b4d-98dd-323bc42fb587",
    "topicId": "76c8b5d6-cd65-577f-8610-317c18777132",
    "text": "Mengurutkan SYN, SYN+ACK dan ACK dengan acknowledgement yang benar.",
    "sortOrder": 200
  },
  {
    "id": "1d0a8167-1b6f-5878-809f-197bb42f1a47",
    "topicId": "76c8b5d6-cd65-577f-8610-317c18777132",
    "text": "Mengidentifikasi handshake pada capture lab yang merekam awal koneksi.",
    "sortOrder": 300
  },
  {
    "id": "6bb27474-87d3-5aee-82e1-ee926006f161",
    "topicId": "f384fa73-3ef0-515a-935b-2ff99a2e997f",
    "text": "Mengidentifikasi endpoint transport menggunakan alamat IP, port dan protokol.",
    "sortOrder": 100
  },
  {
    "id": "b3efd851-5d14-5d5e-bff5-02a6532dc2fa",
    "topicId": "26d5f858-cd4f-5625-916a-1142845d56aa",
    "text": "Menjelaskan kegunaan ICMP dan dampak batas ukuran frame/paket pada jaringan.",
    "sortOrder": 100
  },
  {
    "id": "a41aabde-d066-5d47-b6ed-014be9add47d",
    "topicId": "650cbd02-6587-55d8-9275-b4ee04aa29e9",
    "text": "Mengonversi octet IPv4 antara biner dan desimal.",
    "sortOrder": 100
  },
  {
    "id": "7eb8eb89-1c62-5c13-af81-a404c628ec51",
    "topicId": "6ad0a878-a83a-56dc-9be4-25acbab4b4fc",
    "text": "Menentukan panjang prefix, subnet mask dan ukuran blok IPv4.",
    "sortOrder": 100
  },
  {
    "id": "db198503-c056-5c25-ada6-d332892b0328",
    "topicId": "6ad0a878-a83a-56dc-9be4-25acbab4b4fc",
    "text": "Menemukan network address dari IPv4/prefix.",
    "sortOrder": 200
  },
  {
    "id": "5a5fb240-dfe1-5662-b33a-7f2d55b904d3",
    "topicId": "6ad0a878-a83a-56dc-9be4-25acbab4b4fc",
    "text": "Membedakan blok privat dan alamat khusus menggunakan registry IANA.",
    "sortOrder": 300
  },
  {
    "id": "bc6e1a92-af01-5bf9-93fa-44e92702ea36",
    "topicId": "5fba3dce-a0ef-5ac0-b4ea-949bf2da5a4a",
    "text": "Menghitung network, mask, broadcast dan rentang host subnet konvensional.",
    "sortOrder": 100
  },
  {
    "id": "d333996b-69bb-57d7-aeb3-b219b248cea3",
    "topicId": "5fba3dce-a0ef-5ac0-b4ea-949bf2da5a4a",
    "text": "Menjelaskan kasus /31 point-to-point dan /32 host route tanpa rumus keliru.",
    "sortOrder": 200
  },
  {
    "id": "9c508b9b-825a-5e4b-a974-6e34b7bc829a",
    "topicId": "5fba3dce-a0ef-5ac0-b4ea-949bf2da5a4a",
    "text": "Membagi subnet sesuai kebutuhan tanpa overlap.",
    "sortOrder": 300
  },
  {
    "id": "f64b2054-a0fb-5041-b8d9-06459db8dda8",
    "topicId": "c6b0280a-20d0-5a37-b86b-20bc6d11e61a",
    "text": "Mengklasifikasikan blok privat, loopback, link-local dan blok dokumentasi.",
    "sortOrder": 100
  },
  {
    "id": "bea91b85-0f2a-58a0-85df-7c934567629a",
    "topicId": "9c030cee-7db2-51fb-b6ad-d7392ebb20c8",
    "text": "Membagi blok ke subnet berbeda ukuran tanpa tumpang tindih.",
    "sortOrder": 100
  },
  {
    "id": "24f532d6-b506-5d34-b8b6-cada55e39a00",
    "topicId": "318cbf08-c35a-57a7-b424-d6cd873c7867",
    "text": "Memeriksa apakah beberapa prefix dapat diringkas tanpa menarik jaringan tak dimaksudkan.",
    "sortOrder": 100
  },
  {
    "id": "d0ffe83a-e7e6-5fdb-9a6a-59465b3d5c98",
    "topicId": "779df3aa-3b0d-5b4c-9ccd-4d3fdc4be884",
    "text": "Mengenali notasi heksadesimal, prefix, link-local, global unicast dan multicast.",
    "sortOrder": 100
  },
  {
    "id": "d1221524-f252-59bc-963f-851ddae4a124",
    "topicId": "b3b2c362-0cf7-5961-8312-d79d9658f7f4",
    "text": "Membedakan peran client, recursive resolver dan authoritative server.",
    "sortOrder": 100
  },
  {
    "id": "e49c4cbc-6c01-54ae-bc21-25ff98bf5d71",
    "topicId": "b3b2c362-0cf7-5961-8312-d79d9658f7f4",
    "text": "Menjelaskan cache, delegasi dan arti A/AAAA/CNAME.",
    "sortOrder": 200
  },
  {
    "id": "f22f1931-8514-54bb-901a-07f69e67850c",
    "topicId": "b3b2c362-0cf7-5961-8312-d79d9658f7f4",
    "text": "Membedakan masalah resolusi nama dari konektivitas IP/aplikasi.",
    "sortOrder": 300
  },
  {
    "id": "31ac8275-c62b-5fe1-9dd6-998b8bee8ec7",
    "topicId": "dcc1a894-7f80-52f9-bce1-ec760e38e06d",
    "text": "Mengurutkan Discover, Offer, Request, ACK pada alokasi awal DHCPv4.",
    "sortOrder": 100
  },
  {
    "id": "4ad40e9a-e7e0-5a49-9e4f-3ae8a2304143",
    "topicId": "dcc1a894-7f80-52f9-bce1-ec760e38e06d",
    "text": "Menjelaskan lease dan opsi gateway/DNS.",
    "sortOrder": 200
  },
  {
    "id": "37214c98-7202-5ce1-a13c-1a6245acd503",
    "topicId": "dcc1a894-7f80-52f9-bce1-ec760e38e06d",
    "text": "Membedakan fungsi DHCP relay dari router forwarding paket biasa.",
    "sortOrder": 300
  },
  {
    "id": "e47ebc7c-b0b5-5c87-82b7-0e9428a0968a",
    "topicId": "d97f760a-a60c-5d34-80cc-4ab4be4e81de",
    "text": "Menjelaskan bagaimana pesan DHCP dari subnet berbeda mencapai server.",
    "sortOrder": 100
  },
  {
    "id": "e91e8a8c-7f79-5fb3-b5ae-4088e32702a1",
    "topicId": "be73dd00-dec0-5119-a79b-6b8be1cd3ac4",
    "text": "Membedakan translasi alamat dengan translasi alamat serta port.",
    "sortOrder": 100
  },
  {
    "id": "33916131-cb6c-5a5a-8a63-3146e0cfee64",
    "topicId": "e4e6bda8-e979-57e1-8159-4108cca7e0f3",
    "text": "Membedakan permintaan aplikasi dan perlindungan transport melalui TLS.",
    "sortOrder": 100
  },
  {
    "id": "620c364f-55e7-5cbc-9529-113c4f7908e0",
    "topicId": "b81d9658-2a3d-5c33-ba94-59c265f7cd38",
    "text": "Menjelaskan peran remote management aman dan sinkronisasi waktu.",
    "sortOrder": 100
  },
  {
    "id": "431f9fcb-5ca8-584b-83e9-ae9925a450ca",
    "topicId": "12f036d3-7805-5ce2-9a75-53b359913904",
    "text": "Membedakan monitoring dari autentikasi, otorisasi dan akuntansi.",
    "sortOrder": 100
  },
  {
    "id": "442a56c9-7011-5df2-89d9-27a78cbfc33c",
    "topicId": "6db6b9e7-e559-5b06-8039-40193e995c0b",
    "text": "Menjelaskan klasifikasi, antrean dan penanganan trafik saat terjadi kemacetan.",
    "sortOrder": 100
  },
  {
    "id": "f8991ae7-e16f-5530-849e-5dfbebcffd1d",
    "topicId": "3cb09c4c-1944-571e-80d8-f6ae143e22e6",
    "text": "Memprediksi pembelajaran MAC sumber, forwarding, flooding dan aging.",
    "sortOrder": 100
  },
  {
    "id": "c9dd08c8-28c9-52e8-99c5-4b569fb208e7",
    "topicId": "afffbf82-b182-5786-83b7-8e644505a486",
    "text": "Membedakan batas broadcast dengan collision pada Ethernet.",
    "sortOrder": 100
  },
  {
    "id": "dd5a3830-2b7b-5758-b5bb-b141e75a1148",
    "topicId": "8a96efa3-2f9e-5d0e-aed3-f8ccc08eb3b0",
    "text": "Membedakan broadcast domain VLAN, port access dan trunk 802.1Q.",
    "sortOrder": 100
  },
  {
    "id": "dd54e9c5-1a79-5724-b73c-6559e04af034",
    "topicId": "8a96efa3-2f9e-5d0e-aed3-f8ccc08eb3b0",
    "text": "Menjelaskan peran gateway/SVI/router pada inter-VLAN routing.",
    "sortOrder": 200
  },
  {
    "id": "cbd085f9-fd21-54da-be88-b1afcf5c20be",
    "topicId": "8a96efa3-2f9e-5d0e-aed3-f8ccc08eb3b0",
    "text": "Merancang skenario dua VLAN dan memverifikasi konektivitas dengan kebijakan yang benar.",
    "sortOrder": 300
  },
  {
    "id": "aea3b9ee-6160-5966-ba2f-a658aad45c55",
    "topicId": "a151aade-5863-5a2f-8217-742725dc8253",
    "text": "Menjelaskan bagaimana topologi bebas loop dipilih untuk jalur redundan.",
    "sortOrder": 100
  },
  {
    "id": "de025e6d-7be1-5798-8b75-d41b0a4283dd",
    "topicId": "4d3d28d3-f6db-5cbe-993e-ac2b15f8d94f",
    "text": "Menjelaskan agregasi link dan memeriksa kesesuaian anggota.",
    "sortOrder": 100
  },
  {
    "id": "cee86447-d24b-5cf6-bd60-e0ea772aa227",
    "topicId": "8ca8638b-6480-55af-bd88-484cd772896a",
    "text": "Menginterpretasikan informasi neighbor untuk dokumentasi topologi.",
    "sortOrder": 100
  },
  {
    "id": "549e0e69-0365-55d4-9d02-8ca098ca7e87",
    "topicId": "46a3c573-60c6-51a0-81aa-5c16e7cc28cd",
    "text": "Membedakan port security, DHCP snooping dan inspeksi ARP sesuai platform.",
    "sortOrder": 100
  },
  {
    "id": "7badd1fc-3e82-5cbd-9205-f65f8a659bbb",
    "topicId": "f8eeb943-92ae-5124-8583-33f93e530f38",
    "text": "Membaca prefix tujuan, next hop dan interface keluar dalam tabel rute.",
    "sortOrder": 100
  },
  {
    "id": "e97814ef-2d44-5e50-9a12-941907db95a9",
    "topicId": "07b8025e-cd3d-5762-9833-3f1238cf607f",
    "text": "Memilih rute dengan prefix cocok paling spesifik.",
    "sortOrder": 100
  },
  {
    "id": "46e33c9a-e16e-57fa-92bb-efbb71afd3c9",
    "topicId": "8313ba11-43bd-57fb-a606-a3df8b4bee09",
    "text": "Merancang rute statis serta rute default pada topologi kecil.",
    "sortOrder": 100
  },
  {
    "id": "7b03a3ee-94a7-5d41-ae02-b7eca471b9e8",
    "topicId": "bf861b9a-66b7-5360-9c9f-2825e0d54fa5",
    "text": "Membedakan preferensi sumber rute dan metric protokol pada platform tertentu.",
    "sortOrder": 100
  },
  {
    "id": "ae023db6-29f2-5882-b6ca-6a165135e2e3",
    "topicId": "8f57ddd3-9bdd-5a74-b88f-a310c7b7097c",
    "text": "Menjelaskan neighbor, area, link-state dan cost tanpa menyamakan cost dengan hop count.",
    "sortOrder": 100
  },
  {
    "id": "886b5cde-6a79-5743-9ecc-f416b7c87d89",
    "topicId": "a1fcf301-0b34-5385-b8df-7c5fd9025a19",
    "text": "Menjelaskan peran BGP antar-AS dan pentingnya kebijakan rute.",
    "sortOrder": 100
  },
  {
    "id": "7e94519b-2abc-53d7-b350-f2281f12efe3",
    "topicId": "5ae0dc43-75d3-54f0-a1a6-726f8f54388a",
    "text": "Menjelaskan fungsi virtual gateway dan failover tanpa menganggapnya pengganti routing.",
    "sortOrder": 100
  },
  {
    "id": "896854a6-a200-5dab-b294-ee5da3b0591b",
    "topicId": "4ce9b280-8c2e-5cdc-9349-ef965644a988",
    "text": "Membedakan pita, channel width dan standar perangkat.",
    "sortOrder": 100
  },
  {
    "id": "2b70fa76-afae-5dac-9c1d-4ba98c06d6b7",
    "topicId": "8e4af855-bfc1-5603-bb98-d8efcf59a9b5",
    "text": "Menjelaskan kualitas sinyal dan penyebab throughput rendah.",
    "sortOrder": 100
  },
  {
    "id": "3523c1e3-5b61-5c5e-b7c5-fc212a8b9753",
    "topicId": "eedbca81-193a-510d-bf25-06e80625f094",
    "text": "Membedakan identitas layanan dan radio/AP serta proses roaming.",
    "sortOrder": 100
  },
  {
    "id": "17248638-60ac-5eff-a97b-c7e29a3a8993",
    "topicId": "88eabd42-4164-5727-b7fd-2c312047e188",
    "text": "Memilih pengamanan Wi-Fi sesuai dukungan perangkat dan skenario.",
    "sortOrder": 100
  },
  {
    "id": "51932b9f-2635-551a-bb9e-eb0c0a3f132d",
    "topicId": "303ec678-2e8d-51dc-bbc5-9435b988446b",
    "text": "Menentukan titik pengukuran dan menafsirkan cakupan berdasarkan data.",
    "sortOrder": 100
  },
  {
    "id": "a345a5cd-504e-5317-ae26-d4bff1c8a74f",
    "topicId": "50cb32b5-dfa4-56c9-8f26-bfc71f26a5f4",
    "text": "Membedakan pemfilteran stateless dan stateful serta mengevaluasi urutan rule.",
    "sortOrder": 100
  },
  {
    "id": "df693a27-d5f9-52e1-a105-e6a1515277a7",
    "topicId": "f27f69b8-efcd-5f58-a3e8-3217b7d7754c",
    "text": "Merancang batas akses berdasarkan fungsi perangkat.",
    "sortOrder": 100
  },
  {
    "id": "f7744bc6-0106-5566-885a-1459fd1ca4b9",
    "topicId": "07af7d91-1dda-56a6-aa6f-71c65a6b7f8e",
    "text": "Menjelaskan fungsi tunnel aman dan perbedaan akses remote/site-to-site.",
    "sortOrder": 100
  },
  {
    "id": "7a36b4ee-8a22-5840-9209-79148e2b898d",
    "topicId": "61ed2efb-095e-508c-92d7-e30a9bfabc46",
    "text": "Menjelaskan tujuan validasi identitas dan enkripsi komunikasi.",
    "sortOrder": 100
  },
  {
    "id": "e2024e53-80a5-5d3a-a0cf-6d6ea132aa91",
    "topicId": "3239ffa6-eb3c-58a2-ab09-bd9831a1c988",
    "text": "Membedakan deteksi dengan tindakan pencegahan serta false positive.",
    "sortOrder": 100
  },
  {
    "id": "dffc3884-f152-5943-9e1c-bfcfb74da1ab",
    "topicId": "6c24d5a7-cbe8-564e-8559-ab37cc84988c",
    "text": "Menyusun checklist pengamanan akses perangkat dan autentikasi port.",
    "sortOrder": 100
  },
  {
    "id": "d18ac08d-4d2e-57b2-8ab5-9d73bd3e7539",
    "topicId": "2e57803a-78df-5d4f-91ca-9dd42a2c9a35",
    "text": "Menggunakan navigasi file, permission, process dan layanan dasar di VM lokal.",
    "sortOrder": 100
  },
  {
    "id": "50f539c7-b2cd-5ea8-b8ca-c738f86e2264",
    "topicId": "247bdd79-014e-58ac-89b7-7f49e703b1ba",
    "text": "Membaca interface, alamat, route dan neighbor menggunakan ip.",
    "sortOrder": 100
  },
  {
    "id": "5fc510be-7dc8-5bff-ae99-b944be5f1d0b",
    "topicId": "d13e0497-6c5d-5e84-b5e7-fa9e006a7abb",
    "text": "Memeriksa status layanan dan log untuk mendiagnosis koneksi.",
    "sortOrder": 100
  },
  {
    "id": "c78692d4-ed38-5e35-bc86-812792577ee8",
    "topicId": "ccacc279-a62c-5839-a7b3-687e24698c41",
    "text": "Menjelaskan isolasi VM dan cara memilih mode jaringan lab.",
    "sortOrder": 100
  },
  {
    "id": "679f8898-3a69-5f77-beda-52f903983b7b",
    "topicId": "49087154-ed77-5920-8416-48283e09a72a",
    "text": "Membedakan host-only, bridged dan NAT dalam konteks lab.",
    "sortOrder": 100
  },
  {
    "id": "de86279b-2627-524d-9847-7b058ffc72d7",
    "topicId": "50ef9f3e-19b6-55b4-92df-75164e5a9e8e",
    "text": "Memilih antarmuka yang berizin dan membaca hasil capture lokal.",
    "sortOrder": 100
  },
  {
    "id": "32f3937e-2faf-5a73-ab8e-8d075f31ea9c",
    "topicId": "769cab67-16a3-5661-92b2-e1fad001c0ae",
    "text": "Membatasi cakupan, menguji hipotesis, memperbaiki dan memverifikasi secara sistematis.",
    "sortOrder": 100
  },
  {
    "id": "c7e8b9d2-227a-5249-b13a-00380792af3c",
    "topicId": "17d5c207-3c65-5f46-a36e-fe1f38bebbbc",
    "text": "Membedakan bukti konektivitas IP, lintasan dan resolusi nama tanpa kesimpulan berlebihan.",
    "sortOrder": 100
  },
  {
    "id": "cf20347e-643f-5102-acb0-8dded52e53c7",
    "topicId": "9878f959-725a-5d0a-a3a5-dadec6c24652",
    "text": "Memilih capture lab berizin serta memfilter dan menafsirkan paket.",
    "sortOrder": 100
  },
  {
    "id": "749a8487-54cf-5b32-90fb-aef39da8ebbf",
    "topicId": "8938cc8e-5b10-5929-ad1b-19789e95b913",
    "text": "Membaca metrik interface, availability dan error.",
    "sortOrder": 100
  },
  {
    "id": "458cd191-4314-5fb4-bcb2-37ccfdbfd8bb",
    "topicId": "cf5a56d6-8ab9-54da-903e-caa23783e029",
    "text": "Merancang trigger berdasarkan kondisi yang dapat diukur, bukan sekadar status.",
    "sortOrder": 100
  },
  {
    "id": "0c5a1ab2-c052-55d3-b26d-28e5a24d176b",
    "topicId": "8b6da762-64d0-5169-914b-46f04431ac45",
    "text": "Mencatat dampak, timeline operasional, sebab terverifikasi dan tindakan.",
    "sortOrder": 100
  },
  {
    "id": "9e448c93-faea-5575-ba03-248765e02414",
    "topicId": "889031ff-dea2-5052-ba52-9b0dbb2a8560",
    "text": "Menyusun rencana verifikasi dan rollback sebelum perubahan lab.",
    "sortOrder": 100
  },
  {
    "id": "7b56d899-3d41-5371-b814-bcfb46c139c0",
    "topicId": "83126558-648a-5e36-a2fd-6550e09c7f14",
    "text": "Mengakses RouterOS lab dengan aman serta membaca konfigurasi.",
    "sortOrder": 100
  },
  {
    "id": "a588fce2-cf62-5ccd-9fc1-5c5cde51ef74",
    "topicId": "b639638e-a8c3-5a45-8e12-4c49a0dc7f08",
    "text": "Mengidentifikasi port, VLAN dan filtering yang diperlukan dalam lab.",
    "sortOrder": 100
  },
  {
    "id": "bb887656-3960-5498-80c6-02ccfce650d7",
    "topicId": "836cec26-df62-5154-af8c-ec1c983f9f5e",
    "text": "Mengonfigurasi layanan dasar dan memverifikasi tabel rute dalam lab.",
    "sortOrder": 100
  },
  {
    "id": "0bfea512-6cc6-501e-9d41-df8a343a1c80",
    "topicId": "b971847b-dee3-5f8f-8d8b-408b9ae738e0",
    "text": "Menganalisis aturan filter/NAT pada lab tanpa mengubah jaringan nyata.",
    "sortOrder": 100
  },
  {
    "id": "fb52cf08-2562-5d12-a68d-9ab118f3df7d",
    "topicId": "7288c951-7aba-5f07-9a5c-c5b9d32be85b",
    "text": "Menjelaskan penggunaan antrean dan batas bandwidth pada skenario pelanggan.",
    "sortOrder": 100
  },
  {
    "id": "2217043e-89ad-539b-ab69-3dfb79b36269",
    "topicId": "a2302e1b-5c03-53eb-92f5-703eef5fc031",
    "text": "Menjelaskan hubungan session PPPoE, IP pelanggan dan AAA.",
    "sortOrder": 100
  },
  {
    "id": "ca78dcb0-b606-5f0a-b352-cb8314c10ba5",
    "topicId": "d794a8b4-f41a-529f-9a72-c1f209b55f4b",
    "text": "Membedakan konsep redaman, konektor, ONT dan distribusi akses.",
    "sortOrder": 100
  },
  {
    "id": "50f72dbf-613e-5109-b7e1-75eda3e596fd",
    "topicId": "4ece5e34-8eb5-5173-92eb-61f7d7c79449",
    "text": "Membuat skrip sederhana serta melacak perubahan kode dengan version control.",
    "sortOrder": 100
  },
  {
    "id": "7015af53-0bc5-5cab-b6a3-5af9db21a4f3",
    "topicId": "bcf7a6ed-10dd-507a-af47-8657ce4879fe",
    "text": "Membaca struktur data perangkat dan memisahkan data dari template.",
    "sortOrder": 100
  },
  {
    "id": "e246c896-6d0d-5f48-bcc7-6b5ad9e7f73c",
    "topicId": "1677ad9c-6ead-5657-b915-cae0f2f4de78",
    "text": "Menyusun permintaan API lab dan memeriksa response/status dengan aman.",
    "sortOrder": 100
  },
  {
    "id": "066ea2e3-7c9d-5431-a57b-f30ce0882426",
    "topicId": "04cf83c4-2557-51b8-8b16-c2642173dae5",
    "text": "Menjelaskan otomatisasi CLI serta penyimpanan konfigurasi tanpa membocorkan rahasia.",
    "sortOrder": 100
  },
  {
    "id": "200949e9-793e-586a-98fd-0999c643c61f",
    "topicId": "e4270139-63a5-559d-9fc1-8ff84c921031",
    "text": "Mendeskripsikan inventory, playbook dan verifikasi hasil pada lab.",
    "sortOrder": 100
  },
  {
    "id": "14f8e13f-8781-502b-9bc5-6e30f9ad0c39",
    "topicId": "f6279b2a-021a-5056-8806-847c22addd21",
    "text": "Menguji perubahan konfigurasi deterministik tanpa duplikasi atau efek tak terduga.",
    "sortOrder": 100
  },
  {
    "id": "092035f7-a0e9-5d5a-9b08-43d5ebdaa334",
    "topicId": "ebb3bdab-a6eb-5d2e-9bac-70210d9121c1",
    "text": "Merancang blok CIDR serta pemisahan subnet pada jaringan virtual.",
    "sortOrder": 100
  },
  {
    "id": "c5543765-847d-50f8-9f59-7e7e836b3b54",
    "topicId": "3566097c-e867-5907-8a94-d2d375b653f3",
    "text": "Membedakan fungsi rute, akses internet dan translasi egress cloud.",
    "sortOrder": 100
  },
  {
    "id": "7225337f-2077-5793-ac92-bc6e31ba522a",
    "topicId": "2b62d198-54b7-563d-8afc-1e0267f34032",
    "text": "Membedakan kontrol akses cloud stateful dan stateless sesuai platform.",
    "sortOrder": 100
  },
  {
    "id": "b9eae3b1-56dc-5503-b569-5adacefc18a6",
    "topicId": "14c54b4e-f5a2-576d-a665-cf5439f17876",
    "text": "Menjelaskan distribusi trafik dan hubungan jaringan lokal dengan cloud.",
    "sortOrder": 100
  },
  {
    "id": "8f7d70a2-3db3-54ca-9098-574433cae89b",
    "topicId": "12d7796b-a427-5b74-bd90-e94035de93f9",
    "text": "Membedakan network namespace, bridge dan pemetaan port.",
    "sortOrder": 100
  },
  {
    "id": "28f42015-50e4-53ff-9dca-699d38316f21",
    "topicId": "268274fc-347a-56e2-b5f5-5ec6a19c74fd",
    "text": "Menjelaskan peran control plane/data plane dan pengelolaan jaringan terpusat.",
    "sortOrder": 100
  },
  {
    "id": "c0707f7b-1a95-51ad-9b1c-939ec2993d0b",
    "topicId": "27b4a515-55d5-591d-8051-27afce87b8fc",
    "text": "Membedakan label switching, isolasi tabel rute dan overlay jaringan.",
    "sortOrder": 100
  },
  {
    "id": "9b24edfb-8821-5818-8e2c-e87f4a154482",
    "topicId": "1522e5da-7199-554e-8cbf-fd76165cde8b",
    "text": "Mendesain VLAN, IP plan, DHCP dan konektivitas dengan diagram dan hasil uji.",
    "sortOrder": 100
  },
  {
    "id": "e9b421d7-ee2f-5b67-92c8-01a9ccd98ff4",
    "topicId": "4dc4bca1-176e-5c5d-bdc6-f886dbf38615",
    "text": "Mendesain routing dan redundansi lab serta membuktikan jalur alternatif.",
    "sortOrder": 100
  },
  {
    "id": "08bbc749-91ef-5a8a-a304-8bff22ed9fdb",
    "topicId": "8da96bab-67d0-59af-9297-66276bcef2a0",
    "text": "Membuat dokumentasi monitoring, alert dan incident report dari lab.",
    "sortOrder": 100
  },
  {
    "id": "aed56af2-bbfe-53d6-81ed-347952264086",
    "topicId": "b343c864-839e-5987-91b1-f5a98b9cf2f0",
    "text": "Merancang layanan pelanggan simulasi dan mendokumentasikan kebijakan akses.",
    "sortOrder": 100
  },
  {
    "id": "8aeaa92c-63e4-534b-a11a-8daf84810b7e",
    "topicId": "b367781a-c706-52a4-8446-57ec5d0f233a",
    "text": "Membuat backup konfigurasi lab yang teruji dan dokumentasi reproducible.",
    "sortOrder": 100
  },
  {
    "id": "9ad57457-9348-5f6b-a199-b6f9d6fd21c3",
    "topicId": "cde9bd37-b3f0-53b2-a4f1-639c813da720",
    "text": "Menjelaskan keputusan desain, trade-off dan hasil troubleshooting dengan bukti.",
    "sortOrder": 100
  }
];

export const illustrationSpecs: IllustrationSpec[] = [
  {
    "topicId": "b57fe5a3-a57a-5096-b53b-1344cc243be8",
    "topicSlug": "perangkat-dan-topologi",
    "kind": "BUILTIN",
    "diagramKey": "topology",
    "title": "Topologi jaringan kantor kecil",
    "alt": "PC A dan PC B terhubung ke switch; router menuju jaringan lain; AP melayani client Wi-Fi.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "9b72c6be-809f-5d07-b2d4-669a9c263424",
    "topicSlug": "model-osi-tcp-ip",
    "kind": "BUILTIN",
    "diagramKey": "osi",
    "title": "Perbandingan OSI dan TCP/IP",
    "alt": "Tujuh baris OSI dihubungkan ke empat kelompok TCP/IP; grouping bersifat konseptual.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "dbfeed7e-ddf8-5450-b9d7-3d1657e5a9d7",
    "topicSlug": "enkapsulasi-dan-perjalanan-paket",
    "kind": "BUILTIN",
    "diagramKey": "packet",
    "title": "Perjalanan paket lintas satu router",
    "alt": "Dua LAN; frame sebelum router memakai MAC A dan router-in, setelah router MAC router-out dan B; IP tetap; TTL 64 menjadi 63.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "a99a53d1-aa56-50f4-91d6-3df195a5a094",
    "topicSlug": "mac-ip-arp-gateway",
    "kind": "BUILTIN",
    "diagramKey": "arp",
    "title": "ARP lokal versus next hop",
    "alt": "A dan B satu subnet; A mencari MAC B untuk lokal atau MAC gateway untuk tujuan remote. ARP broadcast berada pada VLAN lokal.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "76c8b5d6-cd65-577f-8610-317c18777132",
    "topicSlug": "tcp-udp-handshake",
    "kind": "BUILTIN",
    "diagramKey": "tcp",
    "title": "TCP three-way handshake",
    "alt": "Tiga panah dengan contoh SYN 1000, SYN+ACK 7000/1001, ACK 7001; jelaskan simplified model.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "6ad0a878-a83a-56dc-9be4-25acbab4b4fc",
    "topicSlug": "ipv4-dan-cidr",
    "kind": "BUILTIN",
    "diagramKey": "subnet",
    "title": "Bit prefix dan bagian host",
    "alt": "IPv4 192.168.10.130/26, mask 255.255.255.192, 2 bit prefix dan 6 bit host di octet terakhir.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "5fba3dce-a0ef-5ac0-b4ea-949bf2da5a4a",
    "topicSlug": "subnetting-ipv4",
    "kind": "BUILTIN",
    "diagramKey": "subnet",
    "title": "Pembagian /24 menjadi empat /26",
    "alt": "Empat blok berturut-turut 0–63, 64–127, 128–191, 192–255, masing-masing 64 alamat total dan 62 host biasa.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "b3b2c362-0cf7-5961-8312-d79d9658f7f4",
    "topicSlug": "dns-resolution",
    "kind": "BUILTIN",
    "diagramKey": "dns",
    "title": "Resolusi DNS dengan cache",
    "alt": "Client ke recursive resolver, pilihan cache hit atau mengikuti delegasi root/TLD/authoritative, respons kembali ke client.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "dcc1a894-7f80-52f9-bce1-ec760e38e06d",
    "topicSlug": "dhcp-dora",
    "kind": "BUILTIN",
    "diagramKey": "dhcp",
    "title": "Pertukaran DHCPv4 DORA",
    "alt": "Empat panah Discover/Offer/Request/ACK di antara client dan server; label alokasi awal yang disederhanakan.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  },
  {
    "topicId": "8a96efa3-2f9e-5d0e-aed3-f8ccc08eb3b0",
    "topicSlug": "vlan-dan-inter-vlan",
    "kind": "BUILTIN",
    "diagramKey": "vlan",
    "title": "VLAN 10 dan VLAN 20 dengan inter-VLAN routing",
    "alt": "Dua host access VLAN berbeda, switch trunk 10/20, router gateway per subnet; perlihatkan batas broadcast dan routing.",
    "caption": "Diagram konseptual asli NetPath; lihat penjelasan pada materi.",
    "source": "Ilustrasi asli NetPath; referensi teknis tercantum pada bagian Sumber."
  }
];

export const sourceCatalog: Array<{ key: string; title: string; url: string }> = [
  {
    "key": "ccna",
    "title": "Cisco Learning Network — CCNA v2.0 (cakupan kompetensi)",
    "url": "https://learningnetwork.cisco.com/s/ccna-v2-exam-topics"
  },
  {
    "key": "netacad",
    "title": "Cisco Networking Academy — Networking Basics",
    "url": "https://www.netacad.com/courses/networking-basics"
  },
  {
    "key": "packet-tracer",
    "title": "Cisco Networking Academy — Getting Started with Cisco Packet Tracer",
    "url": "https://www.netacad.com/courses/getting-started-cisco-packet-tracer"
  },
  {
    "key": "arp",
    "title": "IETF — RFC 826: ARP",
    "url": "https://www.rfc-editor.org/info/rfc826/"
  },
  {
    "key": "router",
    "title": "IETF — RFC 1812: persyaratan router IPv4",
    "url": "https://www.rfc-editor.org/info/rfc1812/"
  },
  {
    "key": "cidr",
    "title": "IETF — RFC 4632: CIDR",
    "url": "https://www.rfc-editor.org/info/rfc4632/"
  },
  {
    "key": "p2p",
    "title": "IETF — RFC 3021: prefix /31 pada link point-to-point",
    "url": "https://www.rfc-editor.org/info/rfc3021/"
  },
  {
    "key": "ipv4-registry",
    "title": "IANA — IPv4 Special-Purpose Address Registry",
    "url": "https://www.iana.org/assignments/iana-ipv4-special-registry"
  },
  {
    "key": "tcp",
    "title": "IETF — RFC 9293: TCP",
    "url": "https://www.rfc-editor.org/info/rfc9293/"
  },
  {
    "key": "udp",
    "title": "IETF — RFC 768: UDP (periksa pembaruan pada halaman RFC)",
    "url": "https://www.rfc-editor.org/info/rfc768/"
  },
  {
    "key": "dns",
    "title": "IETF — RFC 1034: konsep DNS (periksa pembaruan dan errata)",
    "url": "https://www.rfc-editor.org/info/rfc1034/"
  },
  {
    "key": "dhcp",
    "title": "IETF — RFC 2131: DHCPv4 (periksa pembaruan dan errata)",
    "url": "https://www.rfc-editor.org/info/rfc2131/"
  },
  {
    "key": "ipv6",
    "title": "IETF — RFC 4291: IPv6 Addressing Architecture",
    "url": "https://www.rfc-editor.org/info/rfc4291/"
  },
  {
    "key": "ospf",
    "title": "IETF — RFC 2328: OSPFv2",
    "url": "https://www.rfc-editor.org/info/rfc2328/"
  },
  {
    "key": "vlan",
    "title": "Cisco — Inter-VLAN routing menggunakan router eksternal",
    "url": "https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html"
  },
  {
    "key": "routeros",
    "title": "MikroTik — dokumentasi resmi RouterOS",
    "url": "https://manual.mikrotik.com/docs/introduction/"
  },
  {
    "key": "wireshark",
    "title": "Wireshark — User’s Guide",
    "url": "https://www.wireshark.org/docs/wsug_html_chunked/"
  },
  {
    "key": "ansible",
    "title": "Ansible — Network Getting Started",
    "url": "https://docs.ansible.com/projects/ansible/latest/network/getting_started/"
  },
  {
    "key": "aws",
    "title": "AWS — Apa itu Amazon VPC?",
    "url": "https://docs.aws.amazon.com/id_id/vpc/latest/userguide/what-is-amazon-vpc.html"
  },
  {
    "key": "nd",
    "title": "IETF — RFC 4861: IPv6 Neighbor Discovery",
    "url": "https://www.rfc-editor.org/info/rfc4861/"
  },
  {
    "key": "aaaa",
    "title": "IETF — RFC 3596: DNS AAAA",
    "url": "https://www.rfc-editor.org/info/rfc3596/"
  },
  {
    "key": "dns-tcp",
    "title": "IETF — RFC 7766: DNS over TCP",
    "url": "https://www.rfc-editor.org/info/rfc7766/"
  },
  {
    "key": "http3",
    "title": "IETF — RFC 9114: HTTP/3",
    "url": "https://www.rfc-editor.org/info/rfc9114/"
  },
  {
    "key": "doc-ip",
    "title": "IETF — RFC 5737: blok IPv4 dokumentasi",
    "url": "https://www.rfc-editor.org/info/rfc5737/"
  }
];

export const recommendedReadyTopicIds: string[] = [
  "b57fe5a3-a57a-5096-b53b-1344cc243be8",
  "9b72c6be-809f-5d07-b2d4-669a9c263424",
  "6ad0a878-a83a-56dc-9be4-25acbab4b4fc",
  "5fba3dce-a0ef-5ac0-b4ea-949bf2da5a4a",
  "a99a53d1-aa56-50f4-91d6-3df195a5a094",
  "dbfeed7e-ddf8-5450-b9d7-3d1657e5a9d7",
  "76c8b5d6-cd65-577f-8610-317c18777132",
  "dcc1a894-7f80-52f9-bce1-ec760e38e06d",
  "b3b2c362-0cf7-5961-8312-d79d9658f7f4",
  "8a96efa3-2f9e-5d0e-aed3-f8ccc08eb3b0"
];

