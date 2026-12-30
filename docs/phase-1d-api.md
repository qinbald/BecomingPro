# Kontrak API Phase 1D — Data Safety, Backup & Settings untuk AGY

Seluruh endpoint memakai guard lokal loopback (`Host` = `APP_ORIGIN` host, mutasi wajib `Origin` sama dengan `APP_ORIGIN`), `Cache-Control: private, no-store`, dan `X-Content-Type-Options: nosniff`.

## 1. Format Portable JSON Snapshot (`schemaVersion: 1`)

```json
{
  "format": "netpath-practical",
  "schemaVersion": 1,
  "createdAt": "2026-12-30T00:00:00.000Z",
  "data": {
    "modules": [],
    "topics": [],
    "outcomes": [],
    "notes": [],
    "resources": [],
    "illustrations": [],
    "images": [],
    "preference": { "id": "local", "theme": "dark", "timezone": "Asia/Jakarta", "lastOpenedTopicId": null, "updatedAt": "..." },
    "appMeta": { "id": "local", "seedVersion": 3, "dataSchemaVersion": 1, "updatedAt": "..." }
  }
}
```

- Mencakup seluruh record aktif maupun terarsip dari 9 model kanonis PRD (`Module`, `Topic`, `Outcome`, `Note`, `Resource`, `Illustration`, `Image`, `Preference`, `AppMeta`) termasuk UUID, status, checklist, bookmark, versi record, relasi, dan timestamp ISO-8601 UTC.
- Setiap `Image` diserialisasi dengan `id`, `originalName`, `mime`, `size`, `sha256`, `bytesBase64` (base64 kanonis RFC 4648), dan `createdAt`.
- **Tidak menyertakan** `.env`, kredensial, path lokal internal, file recovery, atau `workspaceEpoch` pada ekspor. Apabila file masuk menyertakan `workspaceEpoch`, nilai tersebut diabaikan; server selalu menghasilkan UUID epoch baru saat restore berhasil.

### Batas penyimpanan dan jumlah record
- Maksimal **5 MiB** per gambar (`MAX_IMAGE_BYTES`).
- Maksimal **32 MiB** total byte gambar terdekode (`MAX_TOTAL_IMAGE_BYTES`).
- Maksimal **12 MiB** metadata logis non-biner (UTF-8 aktual).
- Maksimal **64 MiB** total snapshot JSON (UTF-8 aktual, dibatasi pada stream sebelum parsing JSON).
- Batas jumlah record: `modules` ≤ 200, `topics` ≤ 5.000, `outcomes` ≤ 20.000, `notes` ≤ 10.000, `resources` ≤ 10.000, `illustrations` ≤ 5.000, `images` ≤ 5.000.

---

## 2. Endpoint Backup & Restore

### `GET /api/backup/export`
- Read-only dalam transaksi pembacaan database konsisten; tidak mengubah data dan tidak mencatat isi backup ke log.
- Mengembalikan `200 OK` dengan `Content-Type: application/json; charset=utf-8`, `Content-Disposition: attachment; filename="netpath-backup-YYYYMMDD-HHMMSSZ.json"`, `Content-Length`, dan `X-NetPath-Snapshot-Digest` (SHA-256 hex atas byte snapshot).

### `POST /api/backup/preview`
- **Header wajib:** `Origin`, `Content-Type: application/json`, `X-NetPath-Epoch`.
- **Body:** byte mentah file snapshot JSON (maks 64 MiB).
- **Perilaku:** read-only; memvalidasi seluruh skema, `schemaVersion`, UUID/singleton, keunikan slug/ID, seluruh foreign key, enum, timestamp, `selfChecksJson`, URL, tipe ilustrasi, base64 kanonis, signature biner/dimensi/MIME/SHA-256 gambar, serta anggaran metadata dan kuota gambar.
- **Respons `200`:**
  ```json
  {
    "data": {
      "valid": true,
      "format": "netpath-practical",
      "schemaVersion": 1,
      "snapshotCreatedAt": "2026-12-30T00:00:00.000Z",
      "incomingDigest": "<sha256-hex-byte-snapshot>",
      "currentDigest": "<sha256-hex-keadaan-logis-saat-ini>",
      "current": { "counts": { "...": 0 }, "imageBytes": 0 },
      "incoming": { "counts": { "...": 0 }, "imageBytes": 0, "metadataBytes": 0, "snapshotBytes": 0 },
      "warnings": ["..."]
    }
  }
  ```
- `incomingDigest` dan `currentDigest` berfungsi untuk integritas dan deteksi perubahan konsistensi, bukan autentikasi kriptografis sumber file.

### `POST /api/backup/restore`
- Sifat: **replace-only** (bukan merge). Tidak menjalankan seed otomatis setelah restore.
- **Header wajib:**
  - `Origin` (sesuai `APP_ORIGIN`)
  - `Content-Type: application/json`
  - `X-NetPath-Epoch` (epoch ruang kerja aktif)
  - `X-NetPath-Restore-Confirm: REPLACE MY DATA` (persis, case-sensitive)
  - `X-NetPath-Incoming-Digest` (64-hex SHA-256 dari hasil preview)
  - `X-NetPath-Current-Digest` (64-hex SHA-256 dari hasil preview)
- **Body:** byte mentah file snapshot JSON yang sama dengan preview.
- **Urutan server (di dalam exclusive `withWriteGate`):**
  1. Validasi ulang penuh terhadap seluruh snapshot (tidak mempercayai hasil preview atau digest klien).
  2. Cocokkan `incomingDigest` aktual terhadap header (`409 SNAPSHOT_MISMATCH` jika berbeda).
  3. Verifikasi `workspaceEpoch` (`409 WORKSPACE_RELOADED` jika basi).
  4. Hitung ulang `currentDigest` dari database aktual (`409 RESTORE_STALE` jika ada perubahan sejak preview).
  5. Simpan & verifikasi cadangan pra-restore ke `<DATA_DIR>/recovery/pre-restore-YYYYMMDD-HHMMSSZ-<id8>.json` memakai file sementara eksklusif (`wx`) + `fsync` + atomic rename + cek ulang SHA-256. Jika gagal, restore dibatalkan (`500 RECOVERY_FAILED`) tanpa mengubah database.
  6. Jalankan satu transaksi SQLite dengan `PRAGMA foreign_keys = ON`: hapus tabel dalam urutan reverse dependency (`Preference` → `Illustration` → `Outcome` → `Note` → `Resource` → `Topic` → `Module` → `Image` → `AppMeta`), masukkan data baru urutan parent→child, rotasi `workspaceEpoch` baru, dan verifikasi jumlah baris + `PRAGMA foreign_key_check` sebelum commit.
- **Respons `200`:** `{ data: { restored: true, schemaVersion: 1, workspaceEpoch: "<uuid-baru>", incomingDigest, counts, recovery: { filename, sha256, bytes } } }`.
- Setelah sukses, UI wajib mengarahkan pemuatan ulang ruang kerja agar seluruh cache/state/epoch diperbarui. Tab lama yang mengirim epoch sebelumnya akan ditolak dengan `409 WORKSPACE_RELOADED`.

---

## 3. Endpoint Settings, Storage Usage & Ekspor Catatan

| Rute | Kontrak |
| --- | --- |
| `GET /api/settings` | Kontrak Phase 0 dipertahankan persis (`dataSchemaVersion`, `theme`, `timezone`, `workspaceEpoch`). |
| `PATCH /api/settings` | Kontrak Phase 0 dipertahankan (`{ theme }`). |
| `GET /api/settings/overview` | Mengembalikan `appVersion` (dari `package.json`), `dataSchemaVersion`, `seedVersion`, `workspaceEpoch`, `theme`, `timezone`, `limits`, `storage` (`imageCount`, `imageBytesUsed`, `imageBytesRemaining`, `metadataBytesUsed`, dan `databaseFileBytes` secara terpisah dari ukuran gambar), `counts` seluruh entitas, serta metadata aman `dataLocation`. |
| `PATCH /api/settings/preferences` | Memperbarui `theme` dan/atau `timezone` (validasi IANA ketat) dengan header `X-NetPath-Epoch`. |
| `GET /api/notes/:id/export` | Read-only; mengunduh catatan individual sebagai `text/markdown; charset=utf-8` (`netpath-catatan-<id8>.md`) tanpa mengubah data sumber. |

---

## 4. Pemulihan Manual & Pengelolaan Folder Recovery

- File cadangan pra-restore disimpan di `<DATA_DIR>/recovery/` (default: `data/recovery/pre-restore-*.json`) dan **tidak pernah dihapus otomatis** pada MVP, baik restore berhasil maupun gagal.
- Untuk memulihkan keadaan sebelum restore: buka `/settings`, pilih file `pre-restore-*.json` yang diinginkan dari `data/recovery/`, jalankan **Pratinjau Snapshot**, ketik `REPLACE MY DATA`, lalu konfirmasi pemulihan.
- Pembersihan berkas recovery lama dilakukan manual oleh pemilik ketika sudah tidak diperlukan.
