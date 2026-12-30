# Kontrak API Phase 1B untuk AGY

Gunakan alamat loopback aplikasi yang dikonfigurasi (`http://127.0.0.1:3000` secara bawaan). Seluruh respons JSON memakai amplop `{ data }` untuk hasil tunggal, `{ data, meta: { limit, offset, total } }` untuk daftar berpaginasi, serta `{ error: { code, message, requestId } }` untuk kesalahan dengan pesan berbahasa Indonesia.

Setiap permintaan mutasi (`POST`, `PATCH`, `DELETE`) wajib menyertakan header `Origin` yang sama dengan alamat aplikasi dan header `X-NetPath-Epoch` dari `GET /api/settings`. Seluruh respons menyertakan `Cache-Control: private, no-store` dan `X-Content-Type-Options: nosniff`.

## Pembaruan rute Phase 1A

| Rute | Perubahan Phase 1B |
| --- | --- |
| `GET /api/dashboard` | `recentNotes` kini mengembalikan hingga 5 catatan aktif terbaru (`id`, `title`, `kind`, `tagText`, `pinned`, `topicId`, `updatedAt`, `topic`). |
| `GET /api/topics/:id` | Selain `outcomes` dan `selfChecks`, respons kini menyertakan `illustrations`, `notes` aktif tertaut, dan `resources` aktif tertaut. |

## Catatan pribadi (`/api/notes`)

| Rute | Kontrak |
| --- | --- |
| `GET /api/notes` | Daftar catatan terurut (`pinned DESC`, `updatedAt DESC`, `id ASC`). Query opsional: `topicId`, `kind` (`GENERAL` / `PRACTICE`), `pinned` (`true` / `false`), `tag`, `q`, `includeArchived` (`false`), `limit` (1–100, default 25), `offset` (0–10000). |
| `POST /api/notes` | JSON: `title` (1–200 karakter), opsional `bodyMarkdown` (maksimal 100 KiB UTF-8), `kind` (`GENERAL` default, atau `PRACTICE`), `tagText` (maksimal 300 karakter), `topicId` (UUID topik aktif atau `null`), `pinned` (boolean). |
| `GET /api/notes/:id` | Detail lengkap catatan termasuk `bodyMarkdown`, `version`, dan metadata `topic` (`effectivelyArchived`). |
| `PATCH /api/notes/:id` | JSON wajib menyertakan `expectedVersion` bersama bidang yang diubah (`title`, `bodyMarkdown`, `kind`, `tagText`, `topicId`, `pinned`, `archived`). Mengembalikan `409 VERSION_CONFLICT` jika versi basi; pertahankan draf di sisi klien. |
| `DELETE /api/notes/:id` | Mengarsipkan catatan (status `204`, tanpa menghapus isi). Mendukung body kosong atau JSON opsional `{ expectedVersion }`. |

Gunakan `kind: "GENERAL"` bersama `tagText` (mis. `ringkasan`, `belum-paham`, `troubleshooting`) untuk ringkasan pemahaman, konsep yang belum dipahami, dan dokumentasi troubleshooting, serta `kind: "PRACTICE"` untuk hasil latihan praktik. Mutasi catatan tidak pernah mengubah status belajar, versi topik, materi kurikulum, atau checklist outcome. Catatan pada topik yang diarsipkan tetap tersimpan, dapat dibaca/dicari, dan menampilkan `topic.effectivelyArchived: true`.

## Sumber belajar (`/api/resources`)

| Rute | Kontrak |
| --- | --- |
| `GET /api/resources` | Daftar sumber belajar terurut (`updatedAt DESC`, `title ASC`, `id ASC`). Query opsional: `topicId`, `scope` (`global` / `topic`), `type` (`DOC`, `VIDEO`, `ARTICLE`, `BOOK`, `RFC`, `TOOL`, `OTHER`), `studyStatus` (`SAVED` / `READ`), `origin` (`BUILTIN` / `USER`), `q`, `includeArchived`, `limit`, `offset`. |
| `POST /api/resources` | JSON: `title` (1–200), `type`, minimal salah satu `url` (`http`/`https` tanpa kredensial, maksimal 2048 karakter) atau `citation` (maksimal 2000 karakter); opsional `notes` (maksimal 10 KiB UTF-8), `attribution` (maksimal 2000), `topicId` (UUID topik aktif atau `null` untuk referensi global), `studyStatus` (`SAVED` default atau `READ`). |
| `GET /api/resources/:id` | Detail sumber belajar termasuk `origin` (`BUILTIN` untuk 24 rujukan bawaan `sourceCatalog`, `USER` untuk sumber tambahan pengguna). |
| `PATCH /api/resources/:id` | Perbarui sebagian bidang (`title`, `type`, `url`, `citation`, `notes`, `attribution`, `topicId`, `studyStatus`, `archived`). Menolak `422` jika `url` dan `citation` keduanya kosong. |
| `DELETE /api/resources/:id` | Mengarsipkan sumber belajar (status `204`). |

Backend tidak pernah melakukan pengunduhan, scraping, atau fetch otomatis ke URL eksternal. Saat AGY menampilkan tautan eksternal, buka dengan `rel="noopener noreferrer"`.

## Ilustrasi dan gambar lokal (`/api/topics/:id/illustrations`, `/api/illustrations/:id`, `/api/images/:id`)

| Rute | Kontrak |
| --- | --- |
| `GET /api/topics/:id/illustrations` | Metadata ilustrasi milik topik terurut (`sortOrder ASC`, `id ASC`). Menyertakan `kind` (`BUILTIN`, `IMAGE`, `LINK`), `diagramKey`, `imageId`, `imageUrl` (`/api/images/:id` untuk `IMAGE`), `image` (metadata tanpa byte), `externalUrl`, `source`, dan `origin`. |
| `POST /api/topics/:id/illustrations` (JSON) | Untuk `kind: "BUILTIN"` (`diagramKey` wajib masuk allowlist: `topology`, `osi`, `packet`, `arp`, `subnet`, `tcp`, `dns`, `dhcp`, `vlan`) atau `kind: "LINK"` (`externalUrl` wajib `http`/`https` aman). Wajib menyertakan `title` (1–200) dan `alt` (1–500); opsional `caption` (maksimal 1000), `source` (maksimal 500), `sortOrder` (0–1000000). |
| `POST /api/topics/:id/illustrations` (`multipart/form-data`) | Untuk `kind: "IMAGE"`. Batas permintaan 6 MiB, batas gambar 5 MiB per berkas, batas kumulatif 32 MiB, batas dimensi 4096×4096 piksel (maks 16 MP). Bidang: `file` (atau `image`), `title`, `alt`, opsional `kind="IMAGE"`, `caption`, `source`, `sortOrder`. Hanya menerima PNG, JPEG, dan WebP asli berdasarkan signature dan struktur biner; HTML dan SVG ditolak dengan `415`. |
| `PATCH /api/illustrations/:id` | Perbarui metadata ilustrasi (`title`, `alt`, `caption`, `source`, `sortOrder`) pada topik aktif. Untuk mengganti aset gambar, hapus lalu unggah ulang. |
| `DELETE /api/illustrations/:id` | Menghapus ilustrasi secara atomik (status `204`) dan membersihkan record `Image` jika tidak lagi dirujuk oleh ilustrasi lain. |
| `GET /api/images/:id` | Mengembalikan byte biner gambar dengan `Content-Type` tepercaya dari database, `Content-Length`, `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`, dan `Content-Security-Policy: default-src 'none'; sandbox`. |

## Pencarian global (`/api/search`)

| Rute | Kontrak |
| --- | --- |
| `GET /api/search` | Query: `q` (maksimal 200 karakter), `type` (`all` default, `topic`, `note`, `resource`), `limit` (1–25 per grup, default 25), `offset` (0–10000). Mengembalikan `{ query, topics: { items, total }, notes: { items, total }, resources: { items, total } }`. |

Pencarian menggunakan pencocokan literal case-insensitive (aman dari wildcard `%`/`_` dan injeksi SQL) dengan peringkat judul sama persis > awalan judul > mengandung di judul > isi/ringkasan/catatan. Topik dari modul atau topik terarsip dikecualikan; catatan dan sumber belajar aktif tetap muncul meskipun topik tertaut diarsipkan (ditandai `topicArchived: true`). Cuplikan `snippet` berupa teks polos tanpa HTML mentah.

## Kebijakan Markdown aman untuk AGY

Helper bersama tersedia di `lib/markdown/policy.ts` (`isSafeExternalUrl`, `isSafeMarkdownHref`, `isSafeMarkdownImageSrc`, `escapeHtml`, `markdownToPlainText`). Gunakan fungsi tersebut saat merender materi dan catatan agar HTML mentah dinonaktifkan, skema tautan berbahaya diblokir, dan gambar Markdown hanya mengizinkan jalur internal `/api/images/<uuid>`.
