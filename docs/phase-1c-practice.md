# Phase 1C — Latihan Interaktif: Kontrak Domain & Acceptance Gate

Phase 1C mengintegrasikan latihan interaktif berjalan di client (pure TypeScript) tanpa endpoint perhitungan baru, tanpa tabel skor/riwayat latihan, dan tanpa koneksi internet.

## 1. Kontrak Domain untuk UI

### Logika inti (`lib/practice/netpath-practice-logic.ts`)
- `parseIPv4(input: string): number` — mengubah 4 octet desimal valid (`0–255`, tanpa leading zero/notasi ambigu) menjadi bilangan unsigned 32-bit.
- `formatIPv4(value: number): string` — memformat bilangan unsigned 32-bit (`0..2^32-1`) menjadi IPv4 bertitik.
- `calculateIPv4(ip: string, prefix: number): IPv4Result` — mendukung `/0`–`/32`, mengembalikan `{ ip, prefix, mask, network, lastAddress, broadcast: string | null, firstUsable, lastUsable, totalAddresses, usableAddresses, context, explanation }`.
  - `/0`–`/30`: `context = "CONVENTIONAL"`, `broadcast = lastAddress`, `usableAddresses = total - 2`.
  - `/31`: `context = "POINT_TO_POINT"` (RFC 3021), `broadcast = null`, `usableAddresses = 2`.
  - `/32`: `context = "HOST_ROUTE"`, `broadcast = null`, `usableAddresses = 1`.
- `createIPv4Exercise(rng?: () => number): IPv4Exercise` — menghasilkan soal subnetting konvensional `/24`–`/30`.
- `checkIPv4Exercise(exercise, submitted)` — memeriksa tiap bidang (`mask`, `network`, `broadcast`, `firstUsable`, `lastUsable`, `usableAddresses`) dan mengembalikan `steps: string[]` langkah penyelesaian.
- `createPacketJourney(mode: "SAME_SUBNET" | "CROSS_SUBNET"): PacketJourney` — mengembalikan `{ mode, nodes, edges, steps, assumptions }`. Pada langkah ARP, `arp !== null` dan `packet === null`.

### Helper presentasi & navigasi (`lib/practice/helpers.ts`)
- `formatIPv4Binary(ip)` & `getIPv4BinaryBreakdown(result)` — representasi biner 32-bit bertitik tanpa menduplikasi rumus subnet.
- `parsePrefixInput(raw)` & `parseNonNegativeIntegerInput(raw)` — validasi input teks UI (menolak kosong, desimal, negatif, karakter tak valid).
- `getIPv4ContextInfo(result)` — label konteks bahasa Indonesia, termasuk catatan aljabar untuk `/0` dan pengecualian `/31` & `/32`.
- `stepJourneyIndex(currentIndex, totalSteps, action)` — navigasi `prev`, `next`, `reset` yang terikat batas indeks.
- `findPhysicalPath(edges, fromId, toId)` — menelusuri jalur kabel fisik `journey.edges` melalui switch agar komunikasi logis ARP tidak menggambar link fisik baru.
- `getPracticeLinksForTopic(topicId, topicSlug)` — menghubungkan topik relevan (`subnetting-ipv4`, `ipv4-dan-cidr`, `mac-ip-arp-gateway`, `enkapsulasi-dan-perjalanan-paket`, dll.) ke `/practice?tool=...&topicId=...`.
- `buildSubnetCalculatorNoteDraft`, `buildSubnetExerciseNoteDraft`, `buildPacketJourneyNoteDraft` — menyusun draf Markdown untuk penyimpanan eksplisit ke `POST /api/notes` (`kind: "PRACTICE"`).

### Self-Check aman (`lib/learning/self-checks.ts`)
- `parseSelfChecksSafe(raw: string): { items: SelfCheckItem[]; invalid: boolean }` — memvalidasi `Topic.selfChecksJson` secara runtime tanpa melempar error saat JSON rusak.

### Perubahan kontrak API Phase 1A/1B
- `GET /api/topics/:id` tetap mempertahankan seluruh bidang sebelumnya dan menambahkan `selfChecksInvalid: boolean` agar topik dengan `selfChecksJson` korup tetap dapat dibuka tanpa gagal `422`. Validasi ketat saat menulis (`PATCH /api/topics/:id` dan `seed`) tetap dipertahankan.

## 2. Keterbatasan Simulasi & Model
- **IPv4 Subnet Lab:** hasil `/0` (`4.294.967.296` total, `4.294.967.294` konvensional) adalah perhitungan aljabar, bukan izin penugasan seluruh blok (karena blok khusus IANA seperti private, loopback, multicast, dokumentasi, dan reserved). Latihan acak dibatasi pada subnet konvensional `/24`–`/30`. Tidak ada penyimpanan skor atau riwayat latihan.
- **Packet Journey:** model pembelajaran konseptual IPv4 di atas Ethernet tanpa NAT, fragmentasi, tunnel, VLAN trunk, firewall, atau lalu lintas jaringan nyata. Cache ARP diasumsikan kosong di awal dan selalu berhasil. Bukan emulator jaringan penuh.

## 3. Perubahan Database
- **Tidak ada perubahan skema atau migrasi database pada Phase 1C.** Database lokal `data/netpath.db` dan seluruh data Phase 0/1A/1B tetap utuh tanpa modifikasi.

## 4. Status Penerimaan Terpisah (Backend vs UI)

| Area | Status | Keterangan |
| --- | --- | --- |
| Backend Phase 0, 1A, 1B | **Lulus (VERIFIED)** | Seluruh endpoint, migrasi non-destruktif, seed idempoten, dan pemeriksaan regresi Phase 1B lulus. |
| Domain Logic Phase 1C | **Lulus (VERIFIED)** | 100% pure TypeScript di client, 11 suite unit test (mencakup seluruh 7 kasus `netpath-practice-logic.test.mjs` + batas tambahan). |
| UI Phase 1C (`/practice`, `/learn/[topicId]` Self-Check & Safe Markdown) | **Lulus (VERIFIED)** | Terverifikasi melalui Playwright headless Edge (desktop & mobile 390px, 0 galat, 0 request eksternal). |
| UI Phase 1A & 1B (Dashboard penuh, Roadmap, Library, Notes, Resources, Search UI) | **Belum dibangun** | Belum memenuhi acceptance criteria antarmuka penuh; Phase 1 secara keseluruhan **belum** diklaim selesai. |

## 5. Risiko yang Belum Diselesaikan
- Antarmuka lengkap untuk Dashboard, Roadmap, Library, Notes, Resources, dan Global Search (UI Phase 1A/1B) masih perlu diselesaikan oleh AGY sebelum full MVP journey (`T13`) dapat dinyatakan selesai.
- Fitur export/preview/restore JSON portabel dan pemulihan (`P08`, `T11`–`T12`) masih dijadwalkan untuk Phase 1D.
- Pengujian Playwright headless Edge di lingkungan Windows ini memerlukan akses named-pipe di luar sandbox terbatas.
