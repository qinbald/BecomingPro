import { topics } from "../../prisma/seed/netpath-curriculum-id";

type Reminder = { optionalTool: string; advice: string };

const reminders: Record<string, Reminder | undefined> = {
  "perangkat-dan-topologi": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Bedakan peran switch dan router di simulasi sebelum mengubah sambungan perangkat.",
  },
  "lan-wan-wlan": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gunakan nama kantor dan alamat fiktif saat menggambar batas jaringan.",
  },
  "media-dan-ethernet": {
    optionalTool: "diagrams.net Desktop",
    advice: "Bandingkan media lewat skema kabel. Tidak perlu mencabut koneksi aktif.",
  },
  "bandwidth-latency": {
    optionalTool: "LibreOffice Calc",
    advice: "Gunakan sampel laju dan waktu tempuh. Hindari uji beban pada jaringan bersama.",
  },
  "fisik-dan-logis": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gambar kabel dan VLAN pada dua lapisan terpisah agar jalur logis tidak tertukar.",
  },
  "model-osi-tcp-ip": {
    optionalTool: "Wireshark",
    advice: "Gunakan rekaman lab tanpa data pribadi untuk mencocokkan header dengan lapisannya.",
  },
  "enkapsulasi-dan-perjalanan-paket": {
    optionalTool: "Wireshark",
    advice: "Ikuti satu paket contoh dan bedakan alamat IP tujuan dari MAC hop berikutnya.",
  },
  "mac-ip-arp-gateway": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Gunakan tabel ARP simulasi. Jangan mengubah entri pada komputer yang sedang dipakai.",
  },
  "tcp-udp-handshake": {
    optionalTool: "Wireshark",
    advice: "Bandingkan TCP dan UDP dari rekaman latihan yang diizinkan, tanpa merekam trafik orang lain.",
  },
  "port-dan-socket": {
    optionalTool: "Wireshark",
    advice: "Baca pasangan IP dan port pada rekaman contoh. Tidak perlu membuka port pada komputer.",
  },
  "icmp-dan-mtu": {
    optionalTool: "Wireshark",
    advice: "Periksa ukuran paket pada rekaman lab tanpa mengubah MTU koneksi aktif.",
  },
  "biner-dan-desimal": {
    optionalTool: "Kalkulator mode Programmer",
    advice: "Ubah satu bit pada satu waktu dan periksa bahwa nilai oktet tetap 0–255.",
  },
  "ipv4-dan-cidr": {
    optionalTool: "LibreOffice Calc",
    advice: "Periksa panjang prefix sebelum memakai hasil hitungan dalam rancangan alamat.",
  },
  "subnetting-ipv4": {
    optionalTool: "LibreOffice Calc",
    advice: "Periksa alamat jaringan dan broadcast sebelum memilih IP host. Perhatikan kasus /31 dan /32.",
  },
  "alamat-ip-khusus": {
    optionalTool: "Tabel alamat IANA",
    advice: "Periksa fungsi setiap blok khusus sebelum memasukkannya ke rencana alamat.",
  },
  "vlsm": {
    optionalTool: "LibreOffice Calc",
    advice: "Alokasikan blok terbesar dahulu dan cek agar rentang subnet tidak bertumpang tindih.",
  },
  "agregasi-prefix": {
    optionalTool: "LibreOffice Calc",
    advice: "Pastikan ringkasan tidak mencakup jaringan tambahan di luar rancangan.",
  },
  "ipv6-addressing": {
    optionalTool: "Editor teks",
    advice: "Gunakan prefix dokumentasi 2001:db8::/32 untuk contoh dan pakai :: hanya sekali per alamat.",
  },
  "dns-resolution": {
    optionalTool: "Wireshark",
    advice: "Pakai rekaman DNS contoh. Nama domain pada rekaman asli dapat mengungkap riwayat pengguna.",
  },
  "dhcp-dora": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Jalankan server DHCP hanya dalam simulasi agar perangkat lain tidak menerima konfigurasi lab.",
  },
  "dhcp-relay": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Gunakan dua subnet simulasi. Jangan arahkan relay ke server DHCP jaringan aktif.",
  },
  "nat-pat": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Bandingkan pemetaan port pada tabel simulasi tanpa mengganti aturan gateway utama.",
  },
  "http-https-tls": {
    optionalTool: "DevTools browser",
    advice: "Gunakan contoh lokal dan jangan membagikan cookie, token, atau header autentikasi.",
  },
  "ssh-ntp": {
    optionalTool: "VM Linux",
    advice: "Gunakan log contoh dan jangan mengubah jam sistem utama atau membagikan kunci SSH.",
  },
  "snmp-aaa": {
    optionalTool: "LibreOffice Calc",
    advice: "Gunakan tabel hak akses fiktif tanpa kredensial atau community string asli.",
  },
  "qos": {
    optionalTool: "LibreOffice Calc",
    advice: "Bandingkan antrean dari data contoh tanpa membebani link yang sedang digunakan.",
  },
  "mac-address-table": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Amati proses belajar MAC dalam simulasi tanpa mengosongkan tabel switch aktif.",
  },
  "broadcast-domain": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Batasi percobaan broadcast pada VLAN simulasi yang terpisah.",
  },
  "vlan-dan-inter-vlan": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Gunakan switch simulasi saat mengganti VLAN agar akses manajemen tetap tersedia.",
  },
  "stp-rstp": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Pelajari jalur redundan dalam simulasi. Jangan membuat loop pada switch fisik.",
  },
  "lacp-etherchannel": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Cocokkan konfigurasi anggota di kedua ujung dalam simulasi sebelum menggabungkan link.",
  },
  "lldp-cdp": {
    optionalTool: "diagrams.net Desktop",
    advice: "Samarkan nama perangkat dan nomor port internal pada diagram yang dibagikan.",
  },
  "switch-security": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Gunakan port simulasi agar pengujian pembatasan akses tidak memutus pengguna aktif.",
  },
  "routing-table": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Gunakan tabel rute contoh dan periksa jalur balik tanpa mengubah gateway komputer.",
  },
  "longest-prefix-match": {
    optionalTool: "LibreOffice Calc",
    advice: "Bandingkan hanya prefix yang cocok dengan IP tujuan sebelum memilih yang terpanjang.",
  },
  "static-default-route": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Cek jalur balik di simulasi sebelum mencoba rute default baru.",
  },
  "metric-dan-distance": {
    optionalTool: "LibreOffice Calc",
    advice: "Bandingkan rute dengan prefix yang sama dan pisahkan nilai preferensi dari metric protokol.",
  },
  "ospfv2": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Gunakan router simulasi yang terpisah dari jaringan operasional untuk mempelajari perubahan cost.",
  },
  "bgp-intro": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gambar pertukaran rute antar-AS fiktif. Jangan mengumumkan prefix ke jaringan publik.",
  },
  "redundansi-gateway": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Uji perpindahan gateway hanya dalam simulasi tanpa mematikan perangkat aktif.",
  },
  "wifi-standar": {
    optionalTool: "LibreOffice Calc",
    advice: "Bandingkan kemampuan radio dari tabel spesifikasi tanpa mengubah kanal AP bersama.",
  },
  "rf-rssi-snr": {
    optionalTool: "LibreOffice Calc",
    advice: "Gunakan sampel RSSI dan derau dari titik yang sama agar perhitungan SNR bermakna.",
  },
  "ssid-roaming": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gunakan SSID dan BSSID fiktif untuk menggambar perpindahan klien.",
  },
  "wifi-security": {
    optionalTool: "Editor teks",
    advice: "Bandingkan profil keamanan contoh tanpa memasukkan kata sandi Wi-Fi asli.",
  },
  "wireless-survey": {
    optionalTool: "LibreOffice Calc",
    advice: "Gunakan denah fiktif atau lokasi berizin dan samarkan identitas jaringan sekitar.",
  },
  "acl-firewall": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Uji urutan aturan di simulasi agar perubahan tidak memblokir akses pengelola.",
  },
  "segmentasi-dmz": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gambar zona dan arah akses dengan data fiktif tanpa membuka layanan ke internet.",
  },
  "vpn-ipsec-wireguard": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gunakan diagram tunnel contoh. Jangan tempel kunci privat atau konfigurasi VPN asli.",
  },
  "sertifikat-tls": {
    optionalTool: "Penampil sertifikat browser",
    advice: "Periksa nama dan masa berlaku sertifikat tanpa menonaktifkan verifikasi TLS.",
  },
  "ids-ips": {
    optionalTool: "Editor teks",
    advice: "Baca log contoh yang disamarkan. Jangan mengaktifkan pemblokiran pada trafik produksi.",
  },
  "hardening-8021x": {
    optionalTool: "diagrams.net Desktop",
    advice: "Petakan peran autentikasi pada diagram tanpa mengaktifkan pembatasan port jaringan aktif.",
  },
  "linux-cli": {
    optionalTool: "VM Linux",
    advice: "Gunakan berkas latihan di folder sementara VM tanpa hak administrator.",
  },
  "linux-ip": {
    optionalTool: "VM Linux",
    advice: "Baca informasi antarmuka di VM tanpa mengganti alamat atau rute komputer utama.",
  },
  "ssh-services-logs": {
    optionalTool: "VM Linux",
    advice: "Gunakan salinan log yang disamarkan tanpa membuka akses SSH ke internet.",
  },
  "virtual-machine": {
    optionalTool: "VirtualBox",
    advice: "Gunakan disk virtual terpisah dan buat snapshot sebelum mengubah konfigurasi VM.",
  },
  "virtual-switch": {
    optionalTool: "VirtualBox",
    advice: "Pilih jaringan internal untuk lab terisolasi. Mode bridged dapat menghubungkan VM ke LAN fisik.",
  },
  "tcpdump-dasar": {
    optionalTool: "tcpdump",
    advice: "Baca berkas PCAP latihan yang diizinkan. Tidak perlu merekam antarmuka aktif.",
  },
  "troubleshooting-metode": {
    optionalTool: "Editor teks",
    advice: "Catat kondisi awal dan ubah satu variabel setiap kali menguji hipotesis di lab.",
  },
  "ping-traceroute": {
    optionalTool: "Editor teks",
    advice: "Gunakan hasil uji contoh. Hop yang diam belum membuktikan jalur terputus.",
  },
  "wireshark-filter": {
    optionalTool: "Wireshark",
    advice: "Buka PCAP latihan yang sudah disamarkan. Filter tampilan tidak menghapus data sensitif dari berkas.",
  },
  "snmp-monitoring": {
    optionalTool: "LibreOffice Calc",
    advice: "Periksa waktu sampel dan kemungkinan counter direset sebelum menghitung laju.",
  },
  "zabbix-dan-alert": {
    optionalTool: "Zabbix lab",
    advice: "Gunakan data uji dan nonaktifkan pengiriman notifikasi ke penerima sungguhan.",
  },
  "sla-rca": {
    optionalTool: "LibreOffice Calc",
    advice: "Samakan zona waktu catatan insiden dan pisahkan dugaan dari penyebab terverifikasi.",
  },
  "change-backup": {
    optionalTool: "Editor teks",
    advice: "Siapkan salinan konfigurasi dan langkah pemulihan sebelum mencoba perubahan di lab.",
  },
  "routeros-dasar": {
    optionalTool: "WinBox dan MikroTik CHR",
    advice: "Gunakan router virtual terisolasi dengan akun lab. Hindari perubahan pada router utama.",
  },
  "routeros-bridge-vlan": {
    optionalTool: "WinBox dan MikroTik CHR",
    advice: "Siapkan akses konsol VM sebelum mengubah VLAN agar akses pengelolaan bisa dipulihkan.",
  },
  "routeros-dhcp-route": {
    optionalTool: "WinBox dan MikroTik CHR",
    advice: "Tempatkan DHCP pada jaringan internal VM tanpa sambungan ke LAN fisik.",
  },
  "routeros-firewall-nat": {
    optionalTool: "WinBox dan MikroTik CHR",
    advice: "Simpan konfigurasi lab dan pastikan akses konsol tersedia sebelum menguji aturan.",
  },
  "routeros-queue": {
    optionalTool: "WinBox dan MikroTik CHR",
    advice: "Coba batas laju pada klien virtual agar koneksi pengguna lain tidak terpengaruh.",
  },
  "pppoe": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gunakan identitas pelanggan fiktif tanpa akun atau kata sandi dari penyedia internet.",
  },
  "fiber-isp": {
    optionalTool: "LibreOffice Calc",
    advice: "Hitung redaman dari contoh di layar. Tidak perlu menangani kabel atau konektor optik.",
  },
  "python-git": {
    optionalTool: "Python dan Git",
    advice: "Gunakan repositori lokal berisi data fiktif. Periksa perubahan agar rahasia tidak ikut tersimpan.",
  },
  "json-yaml": {
    optionalTool: "Editor teks lokal",
    advice: "Gunakan konfigurasi contoh tanpa token dan hindari mengunggah data internal ke validator daring.",
  },
  "rest-api": {
    optionalTool: "Editor teks lokal",
    advice: "Pelajari respons JSON fiktif tanpa token asli atau permintaan ke layanan aktif.",
  },
  "netmiko": {
    optionalTool: "Python dan Netmiko",
    advice: "Gunakan keluaran CLI contoh tanpa kredensial dan tanpa koneksi ke perangkat operasional.",
  },
  "ansible-network": {
    optionalTool: "Ansible di VM Linux",
    advice: "Pisahkan inventaris lab dari produksi dan periksa target sebelum mencoba playbook.",
  },
  "automation-testing": {
    optionalTool: "Python dan pytest",
    advice: "Gunakan data tiruan untuk menguji pengulangan tanpa menyentuh konfigurasi perangkat aktif.",
  },
  "vpc-subnet": {
    optionalTool: "diagrams.net Desktop",
    advice: "Rancang CIDR di atas diagram tanpa membuat sumber daya cloud berbayar.",
  },
  "cloud-routing": {
    optionalTool: "diagrams.net Desktop",
    advice: "Petakan jalur keluar secara lokal tanpa membuat gateway atau rute publik.",
  },
  "security-group-acl": {
    optionalTool: "LibreOffice Calc",
    advice: "Uji matriks izin dengan data fiktif tanpa membuka akses ke akun cloud nyata.",
  },
  "cloud-load-balancing": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gambarkan backend sehat dan gagal tanpa menyediakan load balancer berbayar.",
  },
  "container-network": {
    optionalTool: "Docker di VM lokal",
    advice: "Gunakan jaringan lab terisolasi dan hindari membuka port layanan ke jaringan publik.",
  },
  "sdn-sdwan": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gambar kebijakan jalur simulasi tanpa menerapkannya ke pengendali jaringan aktif.",
  },
  "mpls-vrf-vxlan": {
    optionalTool: "diagrams.net Desktop",
    advice: "Gunakan label dan VNI fiktif. Tandai tabel rute setiap pelanggan secara terpisah.",
  },
  "small-office": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Simulasikan VLAN staf dan tamu secara terpisah tanpa menghubungkan DHCP lab ke kantor.",
  },
  "multi-branch": {
    optionalTool: "Cisco Packet Tracer",
    advice: "Simulasikan putusnya link antarcabang tanpa memutus jalur fisik.",
  },
  "mini-noc": {
    optionalTool: "LibreOffice Calc",
    advice: "Gunakan data insiden fiktif dan jangan kirim peringatan uji ke petugas sungguhan.",
  },
  "mini-isp": {
    optionalTool: "diagrams.net Desktop",
    advice: "Pakai profil pelanggan fiktif tanpa menyalin identitas atau kredensial pelanggan asli.",
  },
  "automation-project": {
    optionalTool: "Python dan Git",
    advice: "Uji pemulihan pada salinan lab dan simpan cadangan sensitif di luar repositori.",
  },
  "technical-interview": {
    optionalTool: "diagrams.net Desktop",
    advice: "Samarkan nama pelanggan, alamat internal dan detail akses saat menjelaskan pengalaman proyek.",
  },
};

export function getPracticeReminder(id: string, slug: string) {
  if (!topics.some(topic => topic.id === id && topic.slug === slug)) return undefined;
  return reminders[slug];
}
