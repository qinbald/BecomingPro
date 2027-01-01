# Rancangan antarmuka belajar NetPath

Navigasi utama mengikuti tiga keputusan pengguna. Beranda untuk melanjutkan belajar, Roadmap untuk melihat urutan, dan Materi untuk mulai membaca. Ikon Alat membuka Catatan, Referensi dan Latihan. Cari dan Pengaturan memiliki ikon tersendiri. Tema diatur di halaman Pengaturan.

| Rancangan kartu | Isi dan interaksi |
| --- | --- |
| **Kartu Lanjut Belajar** | Nama modul, judul topik, satu ringkasan, dan satu tombol. Bidang lebih luas dan diagram topologi orisinal memberi penekanan visual pada langkah berikutnya. |
| **Kartu Progres** | Jumlah topik dikuasai dari topik aktif, satu progress bar, dan tautan ke Roadmap. Semuanya memakai nilai SQLite aktual. |
| **Kartu Materi** | Ikon dan garis aksen membedakan kelompok modul. Judul dan ringkasan membantu pemindaian. Status belajar tampil di kaki kartu dan seluruh kartu membuka pelajaran. Outline memiliki daftar sendiri yang lebih padat. |
| **Kartu Modul** | Satu judul, progres modul, dan kontrol buka/tutup untuk topik. Menu opsi berisi tambah, ubah urutan modul, edit, dan arsip. Peta alur tersedia sebagai bagian yang dapat dibuka. |
| **Kartu Praktik pada Pelajaran** | Muncul ketika ada latihan yang terkait dengan topik. Tautannya membawa konteks topik ke halaman latihan. Bacaan mempertahankan diagram inline dan ruang untuk self-check. |

Tampilan gelap dan terang memakai token warna yang sama secara semantik. Badge teks tetap membedakan status, sehingga makna tidak bergantung pada warna. Pada layar sempit, grid kartu menjadi satu kolom dan panel pendamping terbuka dari bawah. Pada desktop, panel terbuka dari kanan dengan bacaan tetap pada posisinya. Kode dan diagram dapat digulir di areanya sendiri. Cabang lama `?tab=visual`, `catatan`, `referensi`, dan `latihan` tetap dapat dibuka.

Panel **Visual** memakai lebar yang lebih besar di desktop agar diagram dapat dibaca utuh. Semua panel pendamping punya tombol **Layar penuh** dan **Kecilkan panel**. Di ponsel, mode layar penuh menampilkan diagram utuh mengikuti lebar layar. Pada panel biasa, diagram lebar bisa digeser untuk membaca label dalam ukuran aslinya.

| Halaman pendukung | Pengungkapan bertahap |
| --- | --- |
| Catatan | Daftar terlebih dahulu. Editor tampil setelah memilih catatan atau memilih Baru. |
| Referensi | Pencarian dan tombol tambah terlihat. Filter lanjutan dibuka sesuai kebutuhan. |
| Latihan | Satu alat aktif sebelum pengguna berpindah ke alat lain. |
| Pengaturan | Preferensi terlihat. Ringkasan penyimpanan dan Data & Cadangan dibuka dari bagian masing-masing. |

## Pratinjau yang dirender aplikasi

Gambar diambil di Edge menggunakan database uji terisolasi. Status progres yang terlihat berasal dari alur pengujian.

![Kartu materi desktop dengan aksen warna per modul](learning-ui-preview/kartu-materi.png)

- [Beranda dan kartu progres, 1440 px](learning-ui-preview/beranda.png)
- [Kartu modul Roadmap, 1440 px](learning-ui-preview/roadmap.png)
- [Naskah materi, 1440 px](learning-ui-preview/bacaan-desktop.png)
- [Naskah materi, 390 px](learning-ui-preview/bacaan-mobile.png)
- [Panel Checklist, 390 px](learning-ui-preview/checklist-mobile.png)
- [Panel Visual lebar dengan seluruh diagram topologi, 1280 px](learning-ui-preview/topologi-panel-lebar.png)
- [Panel Visual lebar dengan seluruh diagram topologi, 1280 px](learning-ui-preview/topologi-panel-lebar.png)
