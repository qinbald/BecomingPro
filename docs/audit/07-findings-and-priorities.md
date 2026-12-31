# Temuan dan prioritas

Satu temuan P0, tiga P1, empat P2, satu P3. Bukti dari reproduksi browser/API terisolasi dan inspeksi sumber. Kompleksitas adalah estimasi perubahan dan verifikasi.

## AUD-01 — Recovery dapat ditolak oleh importer
- **P0 · Data safety · kompleksitas tinggi · dependensi tidak ada.** [Mutasi topik](../../lib/server/learning.ts#L194), [export](../../lib/server/backup.ts#L657), [recovery](../../lib/server/backup.ts#L746), [restore](../../lib/server/backup.ts#L808).
- Reproduksi pada fixture. Ekspor snapshot awal, buat 124 topik lewat POST yang valid dengan 100 KiB Markdown per topik. Ekspor baru mengembalikan 413 `METADATA_QUOTA_EXCEEDED`. Preview snapshot awal dan restore masing-masing 200. Preview file pre-restore yang baru dibuat (12.983.823 byte) mengembalikan 413 dengan kode yang sama.
- Dampak. Data lama terganti dan jalur pemulihan lewat UI/API tidak dapat memulihkan snapshot tersebut. File recovery sempat tersedia di disk fixture sebelum cleanup. Pemulihan manual di luar aplikasi belum diuji. Pada data personal kini 368.640 byte, kondisi ini tidak diamati.
- Penyebab. Mutasi topik tidak menegakkan kuota snapshot. Writer recovery memeriksa byte dan checksum, tanpa memvalidasi bahwa snapshot sesuai schema/kuota importer. Kuota catatan/sumber juga merupakan estimasi sebagian kolom. Samakan invariant mutasi/export/restore dan wajibkan recovery yang dapat diimpor sebelum replace, termasuk jalur aman untuk DB yang telanjur melebihi kuota.

## AUD-02 — Bacaan terpotong pada 390 px
- **P1 · UI/UX · kompleksitas rendah · dependensi tidak ada.** [Grid topik](../../app/globals.css#L1444), [bukti visual](screenshots/topic-390.png).
- Reproduksi. Buka Subnetting IPv4 tab Materi pada 390 px. `documentElement.scrollWidth` 640 dan paragraf melampaui sisi kanan. Rute lain yang diuji fit. Grid satu kolom mobile dengan lebar minimum intrinsik konten merupakan hipotesis penyebab yang perlu dikonfirmasi melalui layout DOM. Batasi track dan anak grid serta isolasi scroll kode, tabel, dan diagram. Uji semua tab.

## AUD-03 — Hasil pencarian record lama tidak membuka record yang dipilih
- **P1 · Integrasi data/UI · kompleksitas sedang · dependensi tidak ada.** [Notes page](../../app/notes/page.tsx#L26), [Resources page](../../app/resources/page.tsx#L26), [state Notes](../../components/notes/notes-client.tsx#L53).
- Reproduksi. Di fixture, cari judul catatan/sumber tertua setelah menambah 100 yang lebih baru. Global Search memberi satu hasil masing-masing. Deep link catatan menampilkan judul Fixture note 63, sedangkan sumber target tidak ada di DOM. Catatan yang salah bisa diedit. Record tersimpan dan dapat ditemukan melalui API.
- Penyebab. Halaman mengambil 100 baris dan mengabaikan total, sementara editor memilih record lain ketika ID target tidak ikut termuat. Ambil target per ID, sambungkan pagination dan filter server, dan beri pesan jika ID tidak tersedia.

## AUD-04 — Draf menghilang saat reload
- **P1 · Notes · kompleksitas sedang · dependensi tidak ada.** [Editor](../../components/notes/notes-client.tsx#L77).
- Reproduksi. Ubah judul catatan, reload sebelum save. Tidak ada prompt. Judul kembali ke versi tersimpan. Save failure mempertahankan state saat halaman tetap terbuka. App memiliki isDirty dan konfirmasi untuk perpindahan tertentu di editor, tanpa perlindungan reload/keluar yang terbukti.
- Dampak. Catatan belajar yang belum tersimpan hilang. Gunakan perlindungan dirty pada reload/navigasi atau draft lokal yang mengikuti workspace epoch dan jelas ketika pemulihan terjadi.

## AUD-05 — Fokus modal lepas dan panah tab tidak berfungsi
- **P2 · Aksesibilitas · kompleksitas sedang · dependensi tidak ada.** [Search](../../components/layout/global-search.tsx#L131), [Topic Hub](../../components/learning/topic-hub-client.tsx#L596), [ConfirmDialog](../../components/ui/confirm-dialog.tsx#L27).
- Reproduksi. Buka Search dan tekan Tab hingga fokus ke belakang backdrop. Fokus Visual lalu tekan ArrowRight. Fokus dan tab tetap Visual. Variasi ConfirmDialog ditinjau lewat kode. Gunakan native dialog atau pengelolaan fokus lengkap dan pola tab dengan panah/roving tabindex, serta uji fokus saat buka/tutup.

## AUD-06 — Label READY dapat menyesatkan setelah edit
- **P2 · Konten/UI · kompleksitas sedang · dependensi tidak ada.** [Validasi penulisan](../../lib/server/learning.ts#L209), [Library](../../app/learn/page.tsx).
- Reproduksi. PATCH satu topik dengan satu kalimat dan self-check kosong sebagai READY diterima HTTP 200. Seed valid, tetapi jalur edit hanya melarang Markdown kosong. UI juga menyebut 10/80 secara tetap. Terapkan pemeriksaan kelengkapan yang proporsional dengan PRD, tampilkan tindakan untuk memperbaiki, dan gunakan distribusi aktual.

## AUD-07 — Pencarian memuat seluruh teks sebelum limit
- **P2 · Performa · kompleksitas sedang · tangani setelah AUD-03 bila menyentuh query daftar.** [Search service](../../lib/server/search.ts#L34).
- Ranking menyeleksi semua record aktif dan Markdown, memfilter serta mengurutkannya di Node. Mode tipe masih mengirim query kosong untuk tipe lain. Terukur 26–73 ms pada fixture kecil. Ambang lag koleksi panjang belum diketahui. Ukur representatif pada fixture besar. Lakukan prefilter atau penyempitan query dengan tetap mempertahankan semantik literal/Unicode.

## AUD-08 — Referensi terpisah antara materi dan tab
- **P2 · Pengalaman belajar · kompleksitas rendah · dependensi tidak ada.** [Seed](../../prisma/seed/netpath-curriculum-id.ts), [hub](../../components/learning/topic-hub-client.tsx).
- Seluruh 10 READY mempunyai sumber Markdown, tetapi query relasi menemukan 0 Resource per READY. Tab memperlihatkan Referensi (0). Beberapa OUTLINE switching memakai rujukan inter-VLAN generik untuk topik yang berbeda. Tautkan atau tampilkan sumber kurasi di hub dan kurasi tautan outline per protokol tanpa menimpa pilihan pemilik.

## AUD-09 — Verifikasi historis terlalu luas
- **P3 · Dokumentasi/QA · kompleksitas rendah · bergantung pada bukti AUD-02 dan AUD-05.** [Roadmap](../roadmap.md), [test plan](../test-plan.md), [perjalanan Playwright](../../tests/e2e/mvp-journey.spec.ts).
- Uji overflow mobile historis mengulang tujuh rute dan tidak masuk Topic Hub. Klaim semua halaman bebas overflow dan aksesibilitas penuh melebihi bukti. Angka Library/Roadmap/Resources statis dan beberapa rekap tes berasal dari milestone lama. Tautkan basis revisi, fixture, cakupan per halaman, artefak bukti, dan status gate terbaru. Angka dinamis Library ditangani di AUD-06.
