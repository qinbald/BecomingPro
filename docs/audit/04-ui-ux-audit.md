# Audit visual dan aksesibilitas

Microsoft Edge headless pada build produksi dan SQLite fixture. Fixture memakai seed, 101 catatan sintetis dan 101 referensi tambahan untuk uji pertumbuhan. Setiap kombinasi 8 rute × 4 viewport berhasil HTTP 200. Screenshot menyajikan fixture dan materi seed. Tidak ada data personal atau pemanggilan aset eksternal pada sesi visual. Browser dibatasi ke loopback.

| Lebar | Hasil overflow halaman |
| ---: | --- |
| 1440 | 0 dari 8 |
| 1280 | 0 dari 8 |
| 768 | 0 dari 8 |
| 390 | 1 dari 8: Subnetting IPv4, 640 px pada tab Materi |

| Halaman | Screenshot | Penilaian visual |
| --- | --- | --- |
| Dashboard | [1440](screenshots/dashboard-1440.png), [390](screenshots/dashboard-390.png) | Prioritas Continue dan ringkasan terbaca, navigasi tetap di atas pada mobile. |
| Roadmap | [1440](screenshots/roadmap-1440.png) | Struktur filter, progres modul, dan kelompok topik selaras. Form manajemen berdampingan dengan alur belajar. |
| Library | [1440](screenshots/library-1440.png), [1280](screenshots/library-1280.png) | Jalur rekomendasi menjadi titik masuk. READY dan OUTLINE bisa dibedakan. Ringkasan jumlah tetap meski data diubah. |
| Topic Hub | [1440](screenshots/topic-1440.png), [768](screenshots/topic-768.png), [390](screenshots/topic-390.png), [Visual 390](screenshots/topic-visual-390.png) | Desktop memiliki lebar baca dan checklist samping. Pada 390 px paragraf dan kartu pelajaran keluar kanan viewport. Uji tambahan perlu mencakup tabel, kode, dan SVG lebar pada seluruh topik. |
| Notes | [1440](screenshots/notes-1440.png), [390](screenshots/notes-390.png) | Daftar dan editor terpisah pada desktop. Koleksi panjang menambah scroll pada mobile. Peringatan draf tidak tampil saat reload. |
| Resources | [1440](screenshots/resources-1440.png) | Form filter jelas. Daftar lokal tidak mencakup record di luar 100 entri pertama. |
| Practice | [1440](screenshots/practice-1440.png), [390](screenshots/practice-390.png) | Pemisahan alat, input dan hasil mudah ditemukan. Aksi simpan catatan eksplisit. |
| Settings | [1440 gelap](screenshots/settings-1440.png), [390 terang](screenshots/settings-light-390.png) | Preferensi, kapasitas, cadangan dan pemulihan dikelompokkan. Tema terang terlihat setelah reload. |
| Search | [390](screenshots/search-390.png) | Ctrl+K membuka modal dengan input fokus, Escape menutup. Menekan Tab berulang memindahkan fokus ke belakang dialog. |

Warna, spasi, heading dan kontrol menunjukkan pola konsisten di dua tema. Playwright mengukur enam pasangan warna shell pada tiap tema dan mendapat rasio minimal 4,5:1. Kontras setiap kombinasi state, pembaca layar, sentuhan perangkat nyata, serta zoom 200% belum diverifikasi penuh. Teks panjang desktop Subnetting terbaca. Status, checklist dan pesan simpan dekat dengan kontrolnya. Bukti UI untuk empty dan error berasal dari kode/tes tertentu (pencarian tanpa hasil, backup rusak, draf gagal simpan). Loading, network lambat, kontras lintas state dan semua empty state belum diuji sistematis.

Keyboard tablist Topic Hub: fokus Visual lalu ArrowRight tetap di Visual. Semantik tab memerlukan navigasi panah dan relasi tab/panel yang konsisten. Global Search membiarkan fokus berpindah ke latar. `ConfirmDialog` mengatur fokus awal dan Escape melalui kode, tanpa focus containment yang terlihat. Uji keyboard nyata mendukung FAIL T14 walaupun suite Playwright lama lolos.
