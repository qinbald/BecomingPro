# Urutan perbaikan untuk persetujuan pemilik

| Urutan | Lingkup | Gate penerimaan |
| --- | --- | --- |
| 1 | AUD-01. Samakan kuota mutasi dengan snapshot yang benar-benar dapat diekspor. Pastikan recovery lolos validator import sebelum replace. Rancang jalur untuk DB yang sudah berada di luar batas. | Jalankan reproduksi 124 topik di fixture. Pada kegagalan recovery, data lama dan epoch utuh. Pada sukses, re-import recovery memulihkan keadaan lama. Uji tepat batas, overhead UTF-8/JSON, batas jumlah record, paralel, dan restore dari format v1. |
| 2 | AUD-02, AUD-03, AUD-04. Perbaiki baca mobile, deep link dan retensi draf. | 390/768/1280/1440 px pada seluruh tab pelajaran, tabel dan kode. Buat lebih dari 100 note/resource dan buka target dengan ID dari Search/Dashboard. Uji reload, navigasi, error dan konflik tanpa silent loss. |
| 3 | AUD-05, AUD-06, AUD-08. Fokus modal, interaksi tab, kelengkapan READY, dan penemuan sumber. | Fokus masuk/terkunci/kembali. Escape dan panah berfungsi. Materi pendek diberi status yang tepat. Data lama tetap dapat diedit. Sumber kurasi ditemukan dari pelajaran yang memakai sumber tersebut. |
| 4 | AUD-07, AUD-09. Ukur volume koleksi realistis, pertahankan ranking, rapikan bukti dan dokumen status. | Catat latensi dan memori pada perangkat sasaran, baseline dan perubahan. Ulangi lint/typecheck/unit/integration/build/E2E, tambah assertions di jalur yang gagal, dan perbarui matriks T01–T14. |

Gate kurikulum terpisah. Setelah keselamatan data dipastikan, tinjau Batch 01 melalui dry-run dan keputusan pemilik, selesaikan visual dan sumber, lalu uji contoh konfigurasi pada lab yang diotorisasi. Review laporan ini mendahului perubahan kode atau data apa pun.
