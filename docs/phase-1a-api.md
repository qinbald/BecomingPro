# Kontrak API Phase 1A untuk AGY

Gunakan alamat loopback aplikasi. Respons sukses memakai `{ data }`, daftar berpaginasi juga menyertakan `meta: { limit, offset, total }`. Permintaan mutasi memerlukan Origin yang sama dengan aplikasi dan header `X-NetPath-Epoch` dari `GET /api/settings`. Kirim payload sebagai `application/json`. Kesalahan menyediakan `error.code`, pesan Indonesia, dan `error.requestId`.

| Rute | Kontrak |
| --- | --- |
| `GET /api/dashboard` | `activeCount`, `understoodCount`, `reviewCount`, `progressPercent`, progres per modul, antrean `review` dan pilihan `continue`. `recentNotes` berupa array kosong pada 1A. |
| `GET /api/modules` | Modul terurut. Query `includeArchived`, `limit`, `offset`. |
| `POST /api/modules` | `title`, opsional `slug`, `summary`, `sortOrder`. |
| `PATCH /api/modules/:id` | Ubah `title`, `summary`, `sortOrder` atau `archived`. `DELETE` mengarsipkan modul. |
| `GET /api/topics` | Ringkasan terurut. Query `moduleId`, `status`, `contentState`, `includeArchived`, `q`, `limit`, `offset`. Pencarian literal pada judul. |
| `POST /api/topics` | `moduleId`, `title`, opsional `slug`, `summary`, `sortOrder`, `prerequisiteText`, `bodyMarkdown`. |
| `GET /api/topics/:id` | Naskah Markdown, hasil parse `selfChecks`, `outcomes`, `version`, status belajar dan `effectivelyArchived`. |
| `PATCH /api/topics/:id` | Kirim `expectedVersion` dengan field yang berubah. Mendukung title, summary, sortOrder, prerequisiteText, bodyMarkdown, contentState, status, bookmarked, selfChecks, dan archived. |
| `POST /api/topics/:id/opened` | Payload `{}`. Catat topik aktif yang terakhir dibuka. Panggil setelah topik berhasil dimuat. |
| `GET/POST /api/topics/:id/outcomes` | Baca checklist atau tambah butir dengan `text` dan opsional `sortOrder`. |
| `PATCH /api/outcomes/:id` | Ubah `checked`, `text` atau `sortOrder`. Minta konfirmasi pengguna sebelum memanggil `DELETE` untuk menghapus butir. |

`NOT_STARTED` berarti Belum mulai, `IN_PROGRESS` Sedang dipelajari, `UNDERSTOOD` Dikuasai, dan `REVIEW` Perlu diulang. Tampilkan `OUTLINE` sebagai kerangka materi. `READY` menunjukkan naskah siap dibaca. Checklist memberi umpan balik mandiri. Perubahannya tidak menaikkan status belajar atau versi topik.

Pilihan lanjut belajar mengembalikan alasan `LAST_OPENED`, `IN_PROGRESS`, `NOT_STARTED`, `REVIEW`, atau `REVISIT`. Saat tidak ada topik aktif, `continue` dan `progressPercent` bernilai `null`. Arsip modul membuat seluruh topiknya efektif terarsip. Formulir edit topik memakai versi terbaru dan mempertahankan draf saat menerima `409 VERSION_CONFLICT`. `409 WORKSPACE_RELOADED` meminta pengguna memuat ulang workspace.

`bodyMarkdown` datang sebagai teks sumber. Saat AGY memasang pembaca dan editor, gunakan renderer Markdown yang menonaktifkan HTML mentah, membatasi skema tautan dan memblokir embed gambar jarak jauh sesuai PRD. Tampilkan pertanyaan sebelum jawaban dibuka. Naskah, metadata ilustrasi, dan urutan rekomendasi mengikuti paket kurikulum. Untuk metadata topik lama, gunakan ID dari lookup `(moduleId, slug)` sehingga alias Phase 0 diarahkan ke topik aktual.
