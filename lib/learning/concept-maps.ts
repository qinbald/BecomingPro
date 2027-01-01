import { topics } from "../../prisma/seed/netpath-curriculum-id";

export type ConceptMap = {
  kind: "flow" | "compare";
  title: string;
  nodes: [string, string][];
};

export function getConceptMap(id: string, slug: string) {
  if (!topics.some(topic => topic.id === id && topic.slug === slug)) return null;
  return slug === "biner-dan-desimal" ? "binary" as const : conceptMaps[slug] ?? null;
}

export const conceptMaps: Record<string, ConceptMap | undefined> = {
  "lan-wan-wlan": {
    kind: "flow",
    title: "Dari laptop ke cabang",
    nodes: [
      ["WLAN", "Laptop terhubung melalui radio ke access point."],
      ["LAN", "Access point menjembatani laptop ke jaringan lokal kantor."],
      ["WAN", "Router mengirim trafik antarkantor melalui jaringan penyedia."],
    ],
  },
  "media-dan-ethernet": {
    kind: "compare",
    title: "Ethernet lewat media apa?",
    nodes: [
      ["Tembaga", "Kabel berpilin membawa sinyal listrik ke switch meja kerja."],
      ["Fiber", "Serat membawa cahaya antargedung dan tahan gangguan elektromagnetik."],
      ["Ethernet", "Keduanya dapat membawa frame Ethernet jika antarmuka dan standar medianya cocok."],
    ],
  },
  "bandwidth-latency": {
    kind: "compare",
    title: "Mengapa panggilan tersendat?",
    nodes: [
      ["100 Mbps", "Kapasitas link membatasi laju. Data aplikasi bisa hanya 80 Mbps."],
      ["20 → 60 ms", "Waktu tempuh bertambah 40 ms. Variasi delay disebut jitter."],
      ["1 dari 100", "Jika satu paket hilang dari seratus yang dikirim, loss mencapai 1%."],
    ],
  },
  "fisik-dan-logis": {
    kind: "compare",
    title: "Dua PC pada satu switch",
    nodes: [
      ["Kabel", "PC A dan B terhubung ke port berbeda pada switch yang sama."],
      ["VLAN", "Port A di VLAN 10 dan B di VLAN 20 memisahkan broadcast."],
      ["Aliran IP", "Komunikasi lintas VLAN memerlukan routing dan izin kebijakan."],
    ],
  },
  "port-dan-socket": {
    kind: "flow",
    title: "Satu koneksi web",
    nodes: [
      ["Klien", "192.0.2.5 memakai port sementara 51000."],
      ["TCP", "Protokol dan pasangan alamat serta port membedakan koneksi ini dari koneksi lain."],
      ["Server", "198.51.100.8 menerima koneksi HTTPS di port TCP 443."],
    ],
  },
  "icmp-dan-mtu": {
    kind: "flow",
    title: "Paket IPv4 terlalu besar",
    nodes: [
      ["1.500 B", "Host mengirim paket dengan bit DF aktif sehingga router tidak boleh memecahnya."],
      ["MTU 1.400", "Router membuang paket dan dapat mengirim ICMP Fragmentation Needed."],
      ["≤ 1.400 B", "Pengirim dapat menyesuaikan ukuran paket berikutnya agar muat."],
    ],
  },
  "alamat-ip-khusus": {
    kind: "compare",
    title: "Ke mana alamat ini mengarah?",
    nodes: [
      ["127.0.0.1", "Loopback menunjuk kembali ke host sendiri."],
      ["10.0.0.8", "Alamat privat ini dapat digunakan di jaringan internal."],
      ["169.254.1.2", "IPv4 link-local hanya berlaku pada link setempat."],
    ],
  },
  "vlsm": {
    kind: "compare",
    title: "Membagi 192.0.2.0/24",
    nodes: [
      [".0/25", "Rentang .0–.127 memberi 126 alamat host biasa."],
      [".128/26", "Rentang .128–.191 memberi 62 alamat host tanpa tumpang tindih."],
      [".192/26", "Rentang .192–.255 tersisa untuk ekspansi."],
    ],
  },
  "agregasi-prefix": {
    kind: "compare",
    title: "Bisakah dua blok digabung?",
    nodes: [
      ["10.0.0.0/24", "Oktet ketiga berakhir dengan bit 0."],
      ["10.0.1.0/24", "Pasangan berurutan ini hanya berbeda pada bit terakhir oktet ketiga."],
      ["10.0.0.0/23", "Sebanyak 23 bit awal sama. Ringkasan ini mencakup tepat kedua blok."],
    ],
  },
  "ipv6-addressing": {
    kind: "compare",
    title: "Kenali cakupan IPv6",
    nodes: [
      ["fe80::1", "Alamat link-local dapat dipakai pada link yang sama."],
      ["ff02::1", "Multicast ini menjangkau semua node IPv6 pada link."],
      ["2001:db8::1", "Contoh format global unicast dari blok khusus dokumentasi. Tanda :: meringkas kelompok nol."],
    ],
  },
  "dhcp-relay": {
    kind: "flow",
    title: "DHCP lintas subnet",
    nodes: [
      ["Klien", "Klien mengirim DHCPDISCOVER sebagai broadcast lokal."],
      ["Relay", "Relay mengisi giaddr lalu meneruskan permintaan ke server."],
      ["Server", "Server memilih pool berdasarkan informasi subnet dan membalas lewat relay."],
    ],
  },
  "nat-pat": {
    kind: "flow",
    title: "Dua klien berbagi satu IP",
    nodes: [
      ["LAN", "10.0.0.2 dan 10.0.0.3 sama-sama memakai port TCP 5000 ke server yang sama."],
      ["PAT", "Gateway menerjemahkan sumber ke 192.0.2.1 dengan port 40001 dan 40002."],
      ["Balasan", "Pemetaan port membedakan tujuan internal saat balasan tiba."],
    ],
  },
  "http-https-tls": {
    kind: "flow",
    title: "Membuka halaman HTTPS",
    nodes: [
      ["Identitas", "Browser memeriksa sertifikat server dan kecocokan nama saat negosiasi TLS."],
      ["TLS", "Kedua pihak menyepakati kunci sesi untuk melindungi data."],
      ["HTTP", "Permintaan halaman dan respons dikirim melalui saluran terlindungi."],
    ],
  },
  "ssh-ntp": {
    kind: "compare",
    title: "Jam dan sesi administrasi",
    nodes: [
      ["NTP", "Perangkat menyelaraskan waktu ke sumber tepercaya."],
      ["SSH", "Administrator menggunakan sesi terenkripsi untuk mengelola perangkat."],
      ["Log", "Jam yang selaras membantu mencocokkan waktu sesi dengan perubahan."],
    ],
  },
  "snmp-aaa": {
    kind: "compare",
    title: "Siapa melakukan apa?",
    nodes: [
      ["SNMP", "Pemantau membaca penghitung trafik antarmuka."],
      ["Akses", "Autentikasi memeriksa identitas. Otorisasi menentukan tindakan yang diizinkan."],
      ["Accounting", "Bagian terakhir AAA mencatat penggunaan untuk audit."],
    ],
  },
  "qos": {
    kind: "flow",
    title: "Saat link penuh",
    nodes: [
      ["Klasifikasi", "Pisahkan paket suara dan unduhan menurut kebijakan."],
      ["Antrean", "Paket menunggu di antrean kelas masing-masing."],
      ["Penjadwalan", "Prioritas terbatas dapat mengurangi delay suara sambil menyisakan kapasitas unduhan."],
    ],
  },
  "mac-address-table": {
    kind: "flow",
    title: "Frame pertama dari A ke B",
    nodes: [
      ["Port 1", "Switch mencatat MAC sumber A pada port 1 di VLAN ini."],
      ["Flooding", "Jika B belum dikenal, frame disalin ke port lain yang boleh meneruskan di VLAN itu."],
      ["Port 2", "Balasan B mengajarkan letaknya. Frame berikutnya ke B cukup menuju port 2."],
    ],
  },
  "broadcast-domain": {
    kind: "compare",
    title: "Siapa menerima broadcast A?",
    nodes: [
      ["A · VLAN 10", "A mengirim permintaan ARP ke alamat broadcast Ethernet."],
      ["B · VLAN 10", "B di port lain dalam VLAN yang sama menerima salinan."],
      ["C · VLAN 20", "C berada di domain berbeda sehingga broadcast A tidak sampai."],
    ],
  },
  "stp-rstp": {
    kind: "flow",
    title: "Tiga switch membentuk segitiga",
    nodes: [
      ["Root", "Switch dengan bridge ID terendah menjadi acuan pohon."],
      ["Jalur aktif", "STP memilih jalur ke root dan menahan port redundan agar frame tidak berputar."],
      ["Link putus", "RSTP dapat mengaktifkan alternatif setelah perubahan topologi."],
    ],
  },
  "lacp-etherchannel": {
    kind: "compare",
    title: "Dua link 1 Gbps",
    nodes: [
      ["Anggota", "Periksa kecepatan dan konfigurasi VLAN kedua sisi."],
      ["LACP", "Link yang cocok dapat menjadi satu antarmuka logis."],
      ["Distribusi", "Beberapa aliran bisa berbagi kapasitas. Satu aliran biasanya tetap di satu link."],
    ],
  },
  "lldp-cdp": {
    kind: "flow",
    title: "Memetakan tetangga langsung",
    nodes: [
      ["SW1 · Gi1", "Port lokal menerima pengumuman tetangga."],
      ["LLDP", "Informasi perangkat dan port dikirim pada link lokal. CDP memiliki fungsi serupa."],
      ["SW2 · Gi8", "Catat pasangan Gi1 dan Gi8 sebagai sambungan fisik."],
    ],
  },
  "switch-security": {
    kind: "compare",
    title: "Apa yang diperiksa switch?",
    nodes: [
      ["Port security", "Batasi MAC sumber yang diizinkan pada port akses."],
      ["DHCP snooping", "Bedakan port tepercaya untuk balasan server dan pelajari ikatan alamat."],
      ["Inspeksi ARP", "Periksa informasi ARP terhadap ikatan tepercaya jika didukung."],
    ],
  },
  "routing-table": {
    kind: "flow",
    title: "Tujuan 10.2.3.4",
    nodes: [
      ["10.2.0.0/16", "Prefix ini cocok dengan dua oktet pertama tujuan."],
      ["192.0.2.1", "Next hop menunjukkan router tetangga penerima paket."],
      ["eth0", "Antarmuka keluar menghubungkan router ke next hop tersebut."],
    ],
  },
  "longest-prefix-match": {
    kind: "compare",
    title: "Rute mana untuk 10.1.2.8?",
    nodes: [
      ["/0", "Default cocok dengan semua tujuan IPv4."],
      ["10.0.0.0/8", "Delapan bit pertama cocok sehingga mengalahkan default."],
      ["10.1.2.0/24", "Sebanyak 24 bit cocok. Rute aktif ini menang di antara tiga pilihan."],
    ],
  },
  "static-default-route": {
    kind: "compare",
    title: "Dua pintu keluar kantor",
    nodes: [
      ["10.2.0.0/16", "Rute statis khusus mengarah ke router cabang."],
      ["0.0.0.0/0", "Tujuan tanpa kecocokan lebih spesifik mengikuti gateway default."],
      ["Jalur balik", "Cabang juga perlu rute kembali ke jaringan kantor."],
    ],
  },
  "metric-dan-distance": {
    kind: "compare",
    title: "Dua rute ke prefix yang sama",
    nodes: [
      ["Sumber", "Pada platform berbasis administrative distance, nilai lebih rendah biasanya lebih disukai."],
      ["Metric", "Di dalam satu protokol, metric membantu menentukan jalur terbaik."],
      ["Pilihan", "Cost OSPF dan jumlah hop RIP memakai skala berbeda sehingga tidak dibandingkan langsung."],
    ],
  },
  "ospfv2": {
    kind: "flow",
    title: "Menghitung jalur dalam area",
    nodes: [
      ["Neighbor", "Router bertetangga bertukar Hello untuk menemukan satu sama lain."],
      ["Link-state", "Router membagikan keadaan link sehingga peta area konsisten."],
      ["Cost", "Dua link dengan cost 5 + 5 dapat mengalahkan satu link dengan cost 20."],
    ],
  },
  "bgp-intro": {
    kind: "flow",
    title: "Prefix lintas sistem otonom",
    nodes: [
      ["AS 64512", "Jaringan asal mengumumkan prefix ke tetangga BGP."],
      ["AS 64513", "Kebijakan impor menentukan penerimaan dan preferensi rute."],
      ["AS 64514", "Tetangga berikutnya hanya menerima rute yang diizinkan kebijakan ekspor."],
    ],
  },
  "redundansi-gateway": {
    kind: "flow",
    title: "Gateway aktif berhenti",
    nodes: [
      ["Host", "Host menggunakan alamat gateway virtual 10.0.0.1."],
      ["R1 aktif", "Router utama meneruskan paket ke jaringan tujuan."],
      ["R2 pengganti", "Router cadangan mengambil alih alamat virtual dan tetap memerlukan rute yang valid."],
    ],
  },
  "wifi-standar": {
    kind: "compare",
    title: "Memilih kanal Wi-Fi",
    nodes: [
      ["Pita", "Klien 2,4 GHz saja tidak dapat bergabung ke radio 5 GHz."],
      ["Lebar", "Kanal 80 MHz memakai spektrum selebar empat kanal 20 MHz."],
      ["Standar", "Fitur yang dipakai bergantung pada kemampuan bersama AP dan klien."],
    ],
  },
  "rf-rssi-snr": {
    kind: "compare",
    title: "Apakah sinyal cukup jelas?",
    nodes: [
      ["−60 dBm", "Contoh daya sinyal yang diterima klien."],
      ["−90 dBm", "Contoh tingkat derau pada kanal yang sama."],
      ["30 dB", "SNR = −60 − (−90). Jika derau naik, selisih menyusut."],
    ],
  },
  "ssid-roaming": {
    kind: "flow",
    title: "Berjalan dari lobi ke aula",
    nodes: [
      ["AP lobi", "Klien terhubung ke SSID Kantor melalui BSSID A."],
      ["Koridor", "Klien menilai kandidat saat kualitas koneksi berubah."],
      ["AP aula", "Klien beralih ke BSSID B dengan SSID yang sama."],
    ],
  },
  "wifi-security": {
    kind: "compare",
    title: "Memilih akses Wi-Fi",
    nodes: [
      ["Perangkat baru", "Pertimbangkan WPA3 jika semua klien mendukungnya."],
      ["Perangkat lama", "Evaluasi kompatibilitas WPA2 dengan AES dan pisahkan perangkat lama bila perlu."],
      ["Tamu", "Batasi akses jaringan tamu ke layanan yang diperlukan."],
    ],
  },
  "wireless-survey": {
    kind: "compare",
    title: "Peta pengukuran satu lantai",
    nodes: [
      ["Lobi · −52", "RSSI dalam dBm dekat AP menjadi titik pembanding."],
      ["Ruang · −68", "Ukur kembali di balik dinding dengan perangkat yang sama."],
      ["Sudut · −81", "Sinyal paling lemah di sampel ini. Uji juga derau dan laju aktual."],
    ],
  },
  "acl-firewall": {
    kind: "flow",
    title: "Permintaan web keluar",
    nodes: [
      ["Aturan", "Pada daftar first-match, aturan pertama yang cocok menentukan tindakan."],
      ["Sesi", "Firewall stateful melacak koneksi yang diizinkan."],
      ["Balasan", "Filter stateless membutuhkan aturan yang mengizinkan arah balik."],
    ],
  },
  "segmentasi-dmz": {
    kind: "flow",
    title: "Akses publik terbatas",
    nodes: [
      ["Internet", "Pengunjung mengakses layanan web publik."],
      ["DMZ", "Server web hanya menerima trafik yang diizinkan."],
      ["Internal", "Batasi koneksi dari DMZ ke layanan internal tertentu sesuai kebutuhan."],
    ],
  },
  "vpn-ipsec-wireguard": {
    kind: "compare",
    title: "Dua bentuk tunnel",
    nodes: [
      ["Remote", "Satu laptop membangun tunnel menuju gateway kantor."],
      ["Site-to-site", "Dua gateway menghubungkan subnet kantor dan cabang."],
      ["Kebijakan", "IPsec atau WireGuard dapat melindungi lintasan. Rute dan izin menentukan tujuan terjangkau."],
    ],
  },
  "sertifikat-tls": {
    kind: "compare",
    title: "Pemeriksaan identitas server",
    nodes: [
      ["Nama", "Nama layanan harus cocok dengan identitas pada sertifikat."],
      ["Waktu", "Jam klien digunakan untuk memeriksa masa berlaku."],
      ["Rantai", "Klien memeriksa rantai tanda tangan hingga otoritas yang dipercaya."],
    ],
  },
  "ids-ips": {
    kind: "compare",
    title: "Apa dampak sebuah peringatan?",
    nodes: [
      ["IDS", "Sensor pasif mendeteksi pola dan mengirim peringatan."],
      ["IPS", "Perangkat inline dapat menghentikan trafik sesuai kebijakan."],
      ["False positive", "Trafik sah yang salah dikenali bisa ikut terblokir. Periksa bukti sebelum mengubah kebijakan."],
    ],
  },
  "hardening-8021x": {
    kind: "flow",
    title: "Masuk melalui port kantor",
    nodes: [
      ["Klien", "Supplicant memulai autentikasi pada port."],
      ["Switch", "Authenticator membatasi akses sambil meneruskan pertukaran autentikasi."],
      ["Server AAA", "Hasil autentikasi dan kebijakan menentukan akses yang diberikan."],
    ],
  },
  "linux-cli": {
    kind: "compare",
    title: "Mengapa layanan gagal membaca file?",
    nodes: [
      ["Lokasi", "Pastikan jalur berkas di VM sesuai dengan konfigurasi."],
      ["Proses", "Cari tahu akun yang menjalankan layanan."],
      ["Izin", "Periksa hak baca berkas dan hak melintasi direktori untuk akun tersebut."],
    ],
  },
  "linux-ip": {
    kind: "flow",
    title: "Membaca keadaan host Linux",
    nodes: [
      ["Interface", "Lihat apakah link aktif dan alamat IP sesuai subnet."],
      ["Route", "Cari rute yang cocok untuk menentukan perangkat keluar."],
      ["Neighbor", "Pada Ethernet, periksa pemetaan IP tetangga ke MAC."],
    ],
  },
  "ssh-services-logs": {
    kind: "flow",
    title: "Sesi SSH lab gagal",
    nodes: [
      ["Status", "Periksa apakah layanan pada VM berjalan."],
      ["Listener", "Cocokkan alamat dan port layanan dengan tujuan klien."],
      ["Log", "Cari pesan pada waktu percobaan untuk membedakan penolakan akses dan gangguan layanan."],
    ],
  },
  "virtual-machine": {
    kind: "compare",
    title: "Lapisan lab lokal",
    nodes: [
      ["Host", "Komputer fisik menyediakan CPU, memori dan penyimpanan."],
      ["Hypervisor", "Pengelola VM membagi sumber daya dan menyediakan perangkat virtual."],
      ["Guest", "Sistem tamu memiliki OS dan pengaturan jaringan sendiri."],
    ],
  },
  "virtual-switch": {
    kind: "compare",
    title: "Ke mana VM terhubung?",
    nodes: [
      ["Host-only", "VM berkomunikasi di jaringan privat bersama host."],
      ["NAT", "VM dapat keluar melalui translasi alamat host."],
      ["Bridged", "VM tampil sebagai perangkat di segmen jaringan fisik."],
    ],
  },
  "tcpdump-dasar": {
    kind: "flow",
    title: "Membaca rekaman lab sendiri",
    nodes: [
      ["Interface", "Pilih rekaman dari antarmuka VM yang diizinkan."],
      ["Waktu", "Cocokkan timestamp dengan kejadian yang sedang dipelajari."],
      ["Arah", "Pada baris A.51000 > B.443, A adalah pengirim segmen ini."],
    ],
  },
  "troubleshooting-metode": {
    kind: "flow",
    title: "Satu meja kehilangan koneksi",
    nodes: [
      ["Cakupan", "Meja lain normal. Fokus awal pada perangkat dan link meja tersebut."],
      ["Hipotesis", "Indikator link mati. Uji dengan satu kabel lab yang diketahui baik."],
      ["Verifikasi", "Pastikan link dan layanan kembali berfungsi lalu catat hasilnya."],
    ],
  },
  "ping-traceroute": {
    kind: "compare",
    title: "Apa yang dibuktikan hasil uji?",
    nodes: [
      ["Ping", "Balasan ICMP menunjukkan respons IP pada waktu itu."],
      ["Traceroute", "Hop tanpa respons mungkin membatasi ICMP meski paket diteruskan."],
      ["DNS", "Jika IP terjangkau tetapi nama gagal, periksa resolusi nama."],
    ],
  },
  "wireshark-filter": {
    kind: "compare",
    title: "Satu rekaman lab, tiga tampilan",
    nodes: [
      ["dns", "Tampilkan paket yang dikenali sebagai DNS."],
      ["tcp.port == 443", "Tampilkan segmen TCP dengan port sumber atau tujuan 443."],
      ["tcp.stream == 0", "Ikuti percakapan TCP bernomor nol pada rekaman tersebut."],
    ],
  },
  "snmp-monitoring": {
    kind: "flow",
    title: "Dari counter ke laju",
    nodes: [
      ["Detik 0", "Penghitung masuk menunjukkan 1 juta byte."],
      ["Detik 10", "Penghitung naik menjadi 6 juta byte tanpa reset."],
      ["4 Mbps", "Selisih 5 juta byte × 8 dibagi 10 detik menghasilkan laju rata-rata."],
    ],
  },
  "zabbix-dan-alert": {
    kind: "flow",
    title: "Menghindari alarm sesaat",
    nodes: [
      ["Sampel", "Utilisasi link naik ke 92%."],
      ["Trigger", "Contoh aturan meminta utilisasi di atas 90% selama lima menit."],
      ["Pemulihan", "Ambang pulih 80% membantu mencegah alarm berulang dekat batas."],
    ],
  },
  "sla-rca": {
    kind: "flow",
    title: "Gangguan selama 12 menit",
    nodes: [
      ["09.00", "Layanan terhenti. Catat pengguna terdampak dan waktu mulai."],
      ["09.12", "Layanan pulih. Bandingkan durasi dengan definisi downtime dalam SLA."],
      ["RCA", "Hubungkan bukti dengan penyebab dan tetapkan tindakan pencegahan."],
    ],
  },
  "change-backup": {
    kind: "flow",
    title: "Perubahan terencana di lab",
    nodes: [
      ["Sebelum", "Simpan konfigurasi awal dan pastikan salinan dapat dibaca."],
      ["Perubahan", "Ubah satu parameter dan bandingkan hasil dengan kondisi awal."],
      ["Rollback", "Jika kriteria gagal terpenuhi, pulihkan konfigurasi awal dan uji kembali."],
    ],
  },
  "routeros-dasar": {
    kind: "compare",
    title: "Membaca router lab",
    nodes: [
      ["Akses", "Gunakan akun lab dengan izin baca sesuai kebutuhan."],
      ["Interface", "Cocokkan nama port dengan kabel pada diagram."],
      ["Alamat", "Hubungkan setiap prefix IP dengan antarmuka pemiliknya."],
    ],
  },
  "routeros-bridge-vlan": {
    kind: "flow",
    title: "Frame VLAN 10",
    nodes: [
      ["Access", "Frame tanpa tag masuk melalui port dengan PVID 10."],
      ["Bridge", "Tabel VLAN menentukan port anggota yang boleh meneruskan frame."],
      ["Trunk", "Frame keluar dengan tag 10 menuju switch berikutnya."],
    ],
  },
  "routeros-dhcp-route": {
    kind: "flow",
    title: "Klien baru di LAN",
    nodes: [
      ["Lease", "DHCP memberikan 10.0.0.8/24 dari pool."],
      ["Gateway", "Klien menggunakan 10.0.0.1 untuk tujuan di luar subnet."],
      ["Route", "Router mencari rute aktif yang sesuai dengan tujuan."],
    ],
  },
  "routeros-firewall-nat": {
    kind: "compare",
    title: "Tiga keputusan pada router",
    nodes: [
      ["Input", "Filter input menangani paket menuju router sendiri."],
      ["Forward", "Filter forward menangani paket yang melintasi router."],
      ["Src NAT", "Translasi sumber dapat mengubah alamat keluar. Izin trafik ditentukan secara terpisah."],
    ],
  },
  "routeros-queue": {
    kind: "flow",
    title: "Batas pelanggan 20 Mbps",
    nodes: [
      ["Permintaan", "Aplikasi meminta laju 30 Mbps."],
      ["Queue", "Dalam contoh tanpa burst, antrean membatasi laju ke 20 Mbps."],
      ["Dampak", "Jika beban bertahan, antrean dapat penuh dan paket terbuang."],
    ],
  },
  "pppoe": {
    kind: "flow",
    title: "Membuka layanan pelanggan",
    nodes: [
      ["Discovery", "Perangkat pelanggan menemukan access concentrator."],
      ["Sesi", "PPP menegosiasikan link dan dapat menggunakan AAA untuk autentikasi."],
      ["Alamat", "IPCP menegosiasikan parameter IPv4 setelah autentikasi berhasil."],
    ],
  },
  "fiber-isp": {
    kind: "flow",
    title: "Jalur optik ke rumah",
    nodes: [
      ["OLT", "Perangkat penyedia mengirim sinyal ke jaringan distribusi."],
      ["Splitter", "Pembagian daya dan sambungan menambah redaman jalur."],
      ["ONT", "Terminal pelanggan menerima sinyal dan menyediakan antarmuka seperti Ethernet."],
    ],
  },
  "python-git": {
    kind: "flow",
    title: "Menyimpan perubahan skrip",
    nodes: [
      ["Python", "Skrip membaca daftar perangkat fiktif dan menghitung jumlahnya."],
      ["Diff", "Tinjau perubahan kode serta pastikan data privat tidak ikut tersimpan."],
      ["Commit", "Simpan versi yang sudah diuji dengan pesan yang menjelaskan perubahan."],
    ],
  },
  "json-yaml": {
    kind: "compare",
    title: "Satu nilai dalam dua format",
    nodes: [
      ["JSON", "Objek {\"port\": 8} memuat angka delapan."],
      ["YAML", "Baris port: 8 menyatakan pasangan kunci dan nilai yang sama."],
      ["Template", "Gunakan nilai port untuk mengisi laporan tanpa menyalin logika."],
    ],
  },
  "rest-api": {
    kind: "flow",
    title: "Membaca respons API simulasi",
    nodes: [
      ["GET", "Contoh permintaan membaca /devices/7 di lab fiktif."],
      ["Status", "200 berarti permintaan berhasil. 404 berarti sumber daya tidak ditemukan."],
      ["Body", "Periksa apakah identitas dan tipe data sesuai sebelum memakai hasil."],
    ],
  },
  "netmiko": {
    kind: "flow",
    title: "Arsip konfigurasi lab",
    nodes: [
      ["Inventaris", "Pilih perangkat lab yang diizinkan dari daftar lokal."],
      ["Sesi", "Netmiko membantu interaksi CLI melalui SSH dengan kredensial terpisah."],
      ["Arsip", "Lindungi hasil yang sensitif dan samarkan rahasia pada laporan."],
    ],
  },
  "ansible-network": {
    kind: "flow",
    title: "Menetapkan keadaan jaringan",
    nodes: [
      ["Inventory", "Kelompokkan switch lab sesuai peran."],
      ["Playbook", "Nyatakan keadaan yang diinginkan, misalnya deskripsi port."],
      ["Verifikasi", "Bandingkan keadaan aktual dengan target dan periksa laporan perubahan."],
    ],
  },
  "automation-testing": {
    kind: "flow",
    title: "Uji idempotensi",
    nodes: [
      ["Awal", "Deskripsi port masih kosong."],
      ["Putaran 1", "Otomasi menetapkan deskripsi Uplink satu kali."],
      ["Putaran 2", "Dengan input identik, harapkan nol perubahan dan deskripsi tetap Uplink."],
    ],
  },
  "vpc-subnet": {
    kind: "compare",
    title: "Membagi jaringan virtual",
    nodes: [
      ["10.0.0.0/16", "Blok induk mencakup kedua subnet contoh."],
      ["10.0.1.0/24", "Subnet aplikasi memakai oktet ketiga bernilai 1."],
      ["10.0.2.0/24", "Subnet data terpisah. Kebijakan akses mengatur komunikasi antarsubnet."],
    ],
  },
  "cloud-routing": {
    kind: "flow",
    title: "Akses keluar subnet privat",
    nodes: [
      ["Subnet", "Beban kerja menggunakan alamat privat."],
      ["Rute", "Rute default menunjuk layanan NAT pada rancangan ini."],
      ["Egress", "NAT menerjemahkan alamat sumber untuk akses keluar melalui jalur internet."],
    ],
  },
  "security-group-acl": {
    kind: "compare",
    title: "Memeriksa trafik balasan",
    nodes: [
      ["Security group", "Pada model AWS, grup bersifat stateful sehingga balasan sesi diizinkan otomatis."],
      ["Network ACL", "ACL subnet bersifat stateless sehingga kedua arah perlu diizinkan."],
      ["Port klien", "Balasan web menuju port sementara klien, misalnya 51000."],
    ],
  },
  "cloud-load-balancing": {
    kind: "flow",
    title: "Layanan dengan dua backend",
    nodes: [
      ["Klien", "Klien mengakses satu alamat layanan."],
      ["Balancer", "Penyeimbang memilih backend sehat sesuai algoritme distribusi."],
      ["Backend", "Jika satu backend gagal pemeriksaan, permintaan baru dapat diarahkan ke yang sehat."],
    ],
  },
  "container-network": {
    kind: "flow",
    title: "Dari host ke container",
    nodes: [
      ["Host · 8080", "Klien menghubungi port yang dipublikasikan pada host."],
      ["Bridge", "Pemetaan port meneruskan trafik melalui jaringan virtual lokal."],
      ["Container · 80", "Layanan menerima koneksi di namespace jaringan miliknya."],
    ],
  },
  "sdn-sdwan": {
    kind: "flow",
    title: "Mengatur jalur aplikasi",
    nodes: [
      ["Kebijakan", "Administrator menetapkan kebutuhan aplikasi suara."],
      ["Control plane", "Pengendali mendistribusikan kebijakan pemilihan jalur."],
      ["Data plane", "Perangkat tepi meneruskan paket melalui link yang memenuhi kebijakan."],
    ],
  },
  "mpls-vrf-vxlan": {
    kind: "compare",
    title: "Tiga fungsi jaringan virtual",
    nodes: [
      ["MPLS", "Router meneruskan paket berdasarkan label."],
      ["VRF", "Tabel rute terpisah memungkinkan ruang alamat yang bertumpang tindih."],
      ["VXLAN", "Frame Ethernet dibungkus melalui UDP dan IP dengan identitas segmen VNI."],
    ],
  },
  "small-office": {
    kind: "flow",
    title: "Meja kerja baru",
    nodes: [
      ["VLAN 10", "Port akses menghubungkan komputer ke segmen staf."],
      ["DHCP", "Komputer menerima 10.0.10.8/24 dan gateway 10.0.10.1."],
      ["Uji", "Pastikan aplikasi staf dapat diakses dan akses tamu tetap dibatasi."],
    ],
  },
  "multi-branch": {
    kind: "flow",
    title: "Uji jalur cadangan lab",
    nodes: [
      ["Utama", "Catat rute aktif dari cabang ke kantor pusat."],
      ["Gangguan", "Simulasikan kegagalan link utama di lab terisolasi."],
      ["Alternatif", "Periksa perubahan next hop, jalur balik dan waktu pemulihan."],
    ],
  },
  "mini-noc": {
    kind: "flow",
    title: "Dari grafik ke laporan",
    nodes: [
      ["Monitor", "Grafik memperlihatkan kenaikan error pada uplink."],
      ["Alert", "Peringatan menyebut perangkat, port dan waktu kejadian."],
      ["Insiden", "Dokumentasikan dampak, bukti, tindakan dan hasil verifikasi."],
    ],
  },
  "mini-isp": {
    kind: "flow",
    title: "Satu pelanggan simulasi",
    nodes: [
      ["Akses", "Petakan perangkat pelanggan ke port lab."],
      ["Layanan", "Tetapkan alamat dan profil pelanggan contoh 20 Mbps."],
      ["Verifikasi", "Bandingkan hasil uji lokal dengan profil dan catat perbedaannya."],
    ],
  },
  "automation-project": {
    kind: "flow",
    title: "Menguji cadangan otomatis",
    nodes: [
      ["Simpan", "Beri nama salinan berdasarkan perangkat lab dan waktu."],
      ["Validasi", "Pastikan isi lengkap dan akses ke arsip terbatas."],
      ["Pemulihan", "Uji pada salinan lab terpisah dan dokumentasikan langkah yang berhasil."],
    ],
  },
  "technical-interview": {
    kind: "flow",
    title: "Menjelaskan keputusan desain",
    nodes: [
      ["Masalah", "Contoh kasus kantor memiliki satu link yang sering terputus."],
      ["Pilihan", "Bandingkan biaya link kedua dengan dampak penghentian layanan."],
      ["Bukti", "Sajikan hasil uji perpindahan jalur dan batas pengujian."],
    ],
  },
};
