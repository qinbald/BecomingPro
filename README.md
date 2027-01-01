# NetPath Practical

NetPath adalah ruang belajar jaringan komputer dalam bahasa Indonesia untuk satu pengguna di komputer lokal. Gunakan **Roadmap** untuk menentukan urutan belajar, **Materi** untuk memahami satu konsep, lalu catat hasil percobaan dan nilai pemahaman sendiri. Aplikasi juga berfungsi sebagai wiki teknis pribadi yang bisa diedit dan dicari kembali.

Paket awal berisi **14 modul dan 90 topik**. Sepuluh pelajaran dasar sudah siap dibaca. Delapan puluh topik lainnya masih berupa **Outline** dengan tujuan, sumber awal dan ilustrasi interaktif. Label ini menjelaskan kelengkapan naskah. Status penguasaan ditentukan sendiri oleh pengguna.

![Tampilan kartu pada halaman Materi](docs/learning-ui-preview/kartu-materi.png)

## Menjalankan aplikasi

Siapkan Node.js 24 dan pnpm 12.14.0. Dari folder yang berisi README ini, jalankan perintah berikut pada instalasi pertama. Instalasi dependensi dan mesin Prisma dapat memerlukan internet.

~~~powershell
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
pnpm dev
~~~

Buka [NetPath lokal](http://127.0.0.1:3000). Pada sesi berikutnya cukup jalankan `pnpm dev`. Biarkan terminal terbuka selama belajar dan tekan **Ctrl+C** untuk berhenti. Jika PowerShell memblokir `pnpm.ps1`, gunakan `pnpm.cmd` untuk menggantikan `pnpm`.

Untuk menjalankan versi produksi secara lokal, hentikan server pengembangan, jalankan `pnpm build` lalu `pnpm start`. Gunakan satu proses server saja. Aplikasi bekerja offline setelah penyiapan. Membuka sumber eksternal memerlukan koneksi tersendiri.

## Sesi belajar pertama

1. Buka **Materi** dan cari **Perangkat dan topologi jaringan**. Baca tujuan dan contoh. Jika ingin mengikuti urutan modul, mulai dari **Roadmap** dan buka **Peta alur belajar**.
2. Pilih **Visual**. Bandingkan jalur **Satu LAN** dengan **Lintas Subnet**. Perhatikan kapan paket melewati router. Gunakan **Layar penuh** untuk memperbesar panel dan **Esc** untuk kembali ke bacaan.
3. Buka **Catatan** pada topik yang sama. Tulis jawaban untuk pertanyaan “Mengapa PC A bisa mengirim data ke PC B tanpa melalui router?” lalu pilih **Simpan Catatan**. Tambahkan tautan atau sitasi lewat **Referensi** jika diperlukan.
4. Buka **Checklist** dan centang kemampuan yang sudah bisa dijelaskan. Pilih **Sedang dipelajari**, **Dikuasai**, atau **Perlu diulang** pada status topik. Status awal adalah **Belum mulai**.
5. Kembali ke **Beranda** untuk melihat progres. Gunakan **Lanjut Belajar** pada sesi berikutnya. Progres dihitung dari jumlah topik **Dikuasai** dibagi semua topik aktif, termasuk outline. Topik yang diarsipkan atau berada dalam modul arsip dikecualikan. Checklist dan latihan tidak mengubah status secara otomatis.

## Membaca ilustrasi dan mencoba latihan

Ikuti nomor pada kartu bacaan dari kiri ke kanan, lalu ke baris berikutnya. Pilih panah antarbagian dengan klik atau **Tab** lalu **Enter** untuk berpindah langsung. Di layar sempit, kartu tersusun dari atas ke bawah. Ilustrasi menggunakan lebar penuh. Saat menyunting materi sendiri, gunakan judul Markdown seperti `## Tujuan` dan `## Cara kerja` untuk memulai kartu baru. Subjudul `###` tetap berada di kartu yang sama.

Lihat **Sebelum praktik** di atas naskah setiap materi. Mulai dengan NetPath di browser. Jika ada tautan **IPv4 Subnet Lab** atau **Packet Journey**, pilih tautan untuk menuju bagian latihan pada halaman yang sama. Alat berlabel **Opsional** merupakan saran untuk praktik tambahan dan tidak dijalankan oleh NetPath.

Setiap topik bawaan memiliki pengingat khusus. Misalnya, untuk DHCP relay gunakan dua subnet simulasi. Untuk Wireshark gunakan rekaman lab yang sudah disamarkan. Pada topik buatan sendiri, pengingat bersifat umum dan kebutuhan alat dapat ditulis di **Edit Materi**.

| Cari topik berikut | Coba interaksi ini |
| --- | --- |
| Bilangan biner dan desimal | Matikan bit berbobot 64 pada angka 192. Hasilnya 128. Aktifkan bit 1 untuk mendapatkan 129. |
| DHCP relay | Pilih klien, relay, lalu server. Perhatikan informasi yang membantu server memilih pool alamat. |
| Longest prefix match | Bandingkan tiga rute untuk 10.1.2.8 dan cari alasan rute /24 dipilih. |
| Subnetting IPv4 | Ubah pembagian subnet di diagram lalu buka latihan subnet untuk memeriksa perhitungan. |

![Contoh diagram DHCP dengan tahap Relay dipilih](docs/learning-ui-preview/relay.png)

Diagram alur memakai panah untuk menunjukkan urutan. Kartu A, B, C membandingkan beberapa pilihan. Pilih bagian dengan klik, ketuk, atau **Tab** lalu **Enter**. Pilihan pada bacaan dan panel Visual saling mengikuti selama topik terbuka. Muat ulang halaman untuk mengembalikan contoh awal.

Ilustrasi outline adalah bagian dari aplikasi. Pengguna lama cukup menjalankan kode terbaru tanpa seed ulang. Ilustrasi ini tidak memakai kuota unggahan dan tidak disimpan sebagai gambar di JSON. Topik buatan sendiri dapat dilengkapi lewat **Visual → Tambah Ilustrasi**. Pilih diagram bawaan, unggah PNG, JPEG atau WebP, atau simpan tautan eksternal. Batas unggahan 5 MiB per gambar dan 32 MiB total. Tautan eksternal tidak dimuat otomatis.

Di **Alat → Latihan**, gunakan latihan subnet IPv4 untuk menghitung blok alamat atau **Packet Journey** untuk mengikuti perjalanan paket tahap demi tahap. Keduanya berjalan di browser dengan contoh lokal tanpa mengirim paket ke jaringan sungguhan.

## Navigasi dan pengelolaan materi

| Tujuan | Cara mengakses |
| --- | --- |
| Meninjau progres dan topik yang perlu diulang | [Beranda](http://127.0.0.1:3000/) |
| Menelusuri modul dan mengelola urutan topik | [Roadmap](http://127.0.0.1:3000/roadmap) |
| Memilih bacaan, outline atau jalur pemula | [Materi](http://127.0.0.1:3000/learn) |
| Mencari topik, catatan dan referensi | Ikon pencarian atau **Ctrl+K** |
| Membuka koleksi pribadi | **Alat** → [Catatan](http://127.0.0.1:3000/notes), [Referensi](http://127.0.0.1:3000/resources) atau [Latihan](http://127.0.0.1:3000/practice) |
| Mengatur tema terang, gelap atau sistem, zona waktu, penyimpanan dan cadangan | [Pengaturan](http://127.0.0.1:3000/settings) |

Untuk melengkapi outline, buka menu tindakan topik lalu **Edit Materi**. Gunakan Markdown untuk menulis konsep, cara kerja, contoh, kesalahan umum, latihan dan sumber. Periksa pratinjau dan pilih **Simpan Materi** atau **Ctrl+S** di editor. Tandai siap baca setelah naskah lengkap. Simpan draf sebelum berpindah halaman. Jika terjadi konflik versi, salin draf terlebih dahulu dan bandingkan dengan versi terbaru.

Gunakan **Bookmark** untuk menandai topik. Arsip menyembunyikan topik dari daftar aktif dan mempertahankan data terkait. Catatan umum dapat dibuat melalui menu Alat tanpa membuka topik. Simpan sumber buku sebagai sitasi dan sumber daring sebagai tautan HTTP atau HTTPS.

## Data lokal dan pemulihan

NetPath ditujukan untuk satu orang di komputer tepercaya. Server hanya mendengarkan pada `127.0.0.1` dan memeriksa Host serta Origin. Tidak tersedia akun, sinkronisasi cloud atau mode publik. Jaga akses ke folder data dan file ekspor karena keduanya berisi informasi pribadi.

Konfigurasi bawaan berjalan tanpa berkas lingkungan. Untuk menyesuaikannya, salin [.env.example](.env.example) ke `.env`. Jika port 3000 terpakai, ubah `APP_ORIGIN` misalnya menjadi `http://127.0.0.1:3100` dan gunakan alamat yang dicetak terminal. `DATA_DIR` menentukan direktori privat absolut atau relatif terhadap proyek. `DATABASE_URL=file:./netpath.db` menunjuk berkas di dalamnya. Lokasi standar adalah `data/netpath.db`. Di Windows periksa izin akses direktori induk.

### Mencadangkan dan memulihkan

1. Simpan seluruh draf. Buka **Pengaturan → Data & Cadangan** dan ekspor JSON. Simpan salinannya di tempat privat. Ekspor mencakup data aktif, arsip dan gambar lokal. Batas metadata 12 MiB dan snapshot 64 MiB.
2. Pilih berkas JSON dan jalankan pratinjau untuk memeriksa validitas serta membandingkan jumlah data. Berhenti di langkah ini jika hanya ingin menguji cadangan.
3. **Pemulihan mengganti seluruh isi ruang kerja.** Sebelum melanjutkan, hentikan server dan proses pemeliharaan lalu salin seluruh direktori data termasuk berkas pendamping SQLite. Jalankan kembali aplikasi, pilih berkas, tinjau ulang pratinjau, lalu ketik `REPLACE MY DATA` jika memang ingin mengganti data.
4. Setelah berhasil, muat ulang ruang kerja. Server menyimpan salinan pra-pemulihan di `<DATA_DIR>/recovery/pre-restore-*.json`. Salinan ini tidak dihapus otomatis dan dapat dipilih kembali lewat pratinjau.

**Batasan yang diketahui** — Jika metadata ruang kerja melampaui kuota, berkas pemulihan otomatis bisa ditolak saat diimpor. Pertahankan salinan direktori data yang dibuat saat aplikasi berhenti.

### Migrasi dan pembaruan kurikulum

`pnpm db:migrate` menerapkan migrasi dan menghasilkan Prisma Client. Pada jalur baru, proses ini mencadangkan berkas kosong secara eksklusif untuk kompatibilitas Prisma CLI di Windows. `pnpm db:seed` memvalidasi paket kurikulum, mencocokkan dua identitas Phase 0 yang diketahui, dan menambah record yang belum ada dalam satu transaksi. Eksekusi ulang mempertahankan materi, progres, dan checklist pengguna. Konflik identitas lain membatalkan transaksi dan dilaporkan oleh perintah seed. Untuk paket pembaruan materi kurasi eksplisit (mis. Batch 01), jalankan `pnpm content:dry-run <paket.json>` secara read-only, tinjau `planDigest` dan ringkasan `ELIGIBLE`/`CONFLICT`, lalu terapkan secara eksplisit saat aplikasi berhenti melalui `pnpm content:apply <paket.json> --plan-digest <planDigest>` (otomatis membuat dan memverifikasi cadangan Phase 1D di `data/recovery/` sebelum transaksi). Hentikan aplikasi sebelum menjalankan migrasi, seed, atau apply konten.

Untuk memeriksa paket materi Batch 01 pada database yang dikonfigurasi, jalankan `pnpm content:dry-run content/updates/netpath-fundamentals-batch-01.json` setelah Prisma Client tersedia. Perintah membuka SQLite read-only dan menampilkan UUID, versi topik, klasifikasi, kuota, serta digest rencana tanpa menampilkan isi materi pengguna. [Panduan paket](docs/content/NetPath-Batch-01-Integration.md)

## Pengembangan dan verifikasi

Aplikasi memakai Next.js App Router, React, TypeScript, Tailwind CSS, Prisma, SQLite dan Zod. Versi terkunci ada di [package.json](package.json) dan [pnpm-lock.yaml](pnpm-lock.yaml).

| Lokasi | Isi |
| --- | --- |
| `app/` | Halaman dan route handler API lokal |
| `components/learning/` | Bacaan, dialog, diagram SVG dan kartu interaktif |
| `lib/learning/concept-maps.ts` | Teks diagram per topik yang dipilih di server berdasarkan ID dan slug |
| `lib/server/`, `lib/schemas/` | Layanan data dan validasi |
| `prisma/` | Model, migrasi dan kurikulum awal |
| `tests/` | Uji unit, integrasi SQLite dan perjalanan pengguna di browser |

~~~powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration --maxWorkers=1
pnpm build
pnpm test:e2e
~~~

Pengujian menggunakan basis data terisolasi di `.test-data`. E2E menggunakan build produksi dan Microsoft Edge di Windows. Pada sistem lain pasang Chromium dengan `pnpm exec playwright install chromium`. Untuk Chrome terpasang, atur `NETPATH_BROWSER_CHANNEL=chrome`. Untuk menguji server pengembangan, gunakan `NETPATH_TEST_SERVER=dev`.

[PRD v2](docs/PRD.md) · [Roadmap pengembangan](docs/roadmap.md) · [Arsitektur lokal](docs/decisions/0001-local-foundation.md) · [Rencana pengujian](docs/test-plan.md)

[Rancangan antarmuka](docs/learning-ui-design.md) · [Kontrak 1A](docs/phase-1a-api.md) · [Kontrak 1B](docs/phase-1b-api.md) · [Kontrak 1C](docs/phase-1c-practice.md) · [Kontrak 1D](docs/phase-1d-api.md)
