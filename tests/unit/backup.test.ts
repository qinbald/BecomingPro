import { createHash, randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  isCanonicalBase64,
  isValidIsoUtcTimestamp,
  preferencesPatchSchema,
  type BackupData,
} from "../../lib/schemas/backup";
import {
  computeLogicalStateDigest,
  DEFAULT_BACKUP_LIMITS,
  serializeSnapshotCanonical,
  validateSnapshotBytes,
} from "../../lib/server/backup";
import { readBoundedJsonBytes } from "../../lib/server/http";
import { makeMinimalPng } from "../support/images";

function makeValidBackupData(): BackupData {
  const modId = "11111111-1111-4111-8111-111111111111";
  const topId = "22222222-2222-4222-8222-222222222222";
  const outId = "33333333-3333-4333-8333-333333333333";
  const noteId = "44444444-4444-4444-8444-444444444444";
  const resId = "55555555-5555-4555-8555-555555555555";
  const imgId = "66666666-6666-4666-8666-666666666666";
  const illId = "77777777-7777-4777-8777-777777777777";
  const png = makeMinimalPng(16, 12);
  const sha = createHash("sha256").update(png).digest("hex");
  const ts = "2026-12-30T01:02:03.000Z";

  return {
    modules: [{
      id: modId, title: "Dasar jaringan", slug: "dasar-jaringan", summary: "Ringkasan",
      sortOrder: 100, archivedAt: null, createdAt: ts, updatedAt: ts,
    }],
    topics: [{
      id: topId, moduleId: modId, title: "Subnetting", slug: "subnetting", summary: "Ringkasan",
      bodyMarkdown: "## Konsep\nBelajar subnetting IPv4.", contentState: "READY", status: "UNDERSTOOD",
      prerequisiteText: "Biner", sortOrder: 100, bookmarked: true,
      selfChecksJson: JSON.stringify([{ question: "Berapa host /26?", answer: "62 host usable." }]),
      version: 3, archivedAt: null, createdAt: ts, updatedAt: ts,
    }],
    outcomes: [{
      id: outId, topicId: topId, text: "Hitung subnet /26", checked: true,
      sortOrder: 100, createdAt: ts, updatedAt: ts,
    }],
    notes: [{
      id: noteId, topicId: topId, title: "Catatan lab", bodyMarkdown: "Hasil uji `/26`.",
      kind: "PRACTICE", tagText: "subnetting", pinned: true, version: 2,
      archivedAt: null, createdAt: ts, updatedAt: ts,
    }],
    resources: [{
      id: resId, topicId: topId, title: "RFC 4632", type: "RFC",
      url: "https://www.rfc-editor.org/info/rfc4632/", citation: null, notes: "CIDR",
      attribution: "IETF", studyStatus: "READ", archivedAt: null, createdAt: ts, updatedAt: ts,
    }],
    images: [{
      id: imgId, originalName: "topologi.png", mime: "image/png", size: png.byteLength,
      sha256: sha, bytesBase64: Buffer.from(png).toString("base64"), createdAt: ts,
    }],
    illustrations: [{
      id: illId, topicId: topId, title: "Diagram lokal", alt: "Topologi LAN",
      caption: "Keterangan", kind: "IMAGE", imageId: imgId, diagramKey: null,
      externalUrl: null, source: "Pribadi", sortOrder: 100, createdAt: ts, updatedAt: ts,
    }],
    preference: {
      id: "local", theme: "light", timezone: "Asia/Jakarta", lastOpenedTopicId: topId, updatedAt: ts,
    },
    appMeta: {
      id: "local", seedVersion: 3, dataSchemaVersion: 1, updatedAt: ts,
    },
  };
}

function serializeToBytes(obj: unknown) {
  const text = JSON.stringify(obj);
  return { text, bytes: new Uint8Array(Buffer.from(text, "utf8")) };
}

describe("portable backup schema, canonical serialization, dan digest (T11/T12)", () => {
  it("menghasilkan serialisasi kanonis dan digest deterministik tanpa bergantung urutan atau timestamp ekspor", () => {
    const dataA = makeValidBackupData();
    const extraMod = { ...dataA.modules[0], id: "00000000-0000-4000-8000-000000000001", slug: "awal" };
    const dataOrdered = { ...dataA, modules: [extraMod, dataA.modules[0]] };
    const dataReversed = { ...dataA, modules: [dataA.modules[0], extraMod] };

    expect(computeLogicalStateDigest(dataOrdered)).toBe(computeLogicalStateDigest(dataReversed));

    const export1 = serializeSnapshotCanonical(dataOrdered, new Date("2026-12-30T01:00:00.000Z"));
    const export2 = serializeSnapshotCanonical(dataReversed, new Date("2026-12-30T02:00:00.000Z"));
    expect(export1.digest).not.toBe(export2.digest); // different createdAt timestamp
    const parsed1 = validateSnapshotBytes(export1.bytes, export1.json);
    expect(parsed1.counts.images).toBe(1);
    expect(parsed1.snapshot.data.appMeta).not.toHaveProperty("workspaceEpoch");

    // Mutating a single version must change the logical digest
    const bumped = { ...dataOrdered, notes: [{ ...dataOrdered.notes[0], version: 9 }] };
    expect(computeLogicalStateDigest(bumped)).not.toBe(computeLogicalStateDigest(dataOrdered));
  });

  it("memvalidasi timestamp ISO UTC, canonical base64, dan preferensi timezone", () => {
    expect(isValidIsoUtcTimestamp("2026-12-30T01:02:03.000Z")).toBe(true);
    expect(isValidIsoUtcTimestamp("2026-02-30T00:00:00.000Z")).toBe(false);
    expect(isValidIsoUtcTimestamp("2026-12-30T01:02:03+07:00")).toBe(false);

    expect(isCanonicalBase64(Buffer.from("hello").toString("base64"))).toBe(true);
    expect(isCanonicalBase64("aGVsbG8")).toBe(false); // missing padding
    expect(isCanonicalBase64("aGVsbG8=\n")).toBe(false); // whitespace

    expect(preferencesPatchSchema.safeParse({ timezone: "Asia/Makassar" }).success).toBe(true);
    expect(preferencesPatchSchema.safeParse({ timezone: "Mars/Base" }).success).toBe(false);
    expect(preferencesPatchSchema.safeParse({}).success).toBe(false);
  });

  it("menolak versi skema tidak didukung, field tidak dikenal, dan singleton salah", () => {
    const valid = JSON.parse(serializeSnapshotCanonical(makeValidBackupData()).json);

    const wrongVersion = serializeToBytes({ ...valid, schemaVersion: 2 });
    expect(() => validateSnapshotBytes(wrongVersion.bytes, wrongVersion.text))
      .toThrow(/Versi skema snapshot \(2\) tidak didukung/);

    const unknownField = serializeToBytes({ ...valid, secretEnv: "leaked" });
    expect(() => validateSnapshotBytes(unknownField.bytes, unknownField.text))
      .toThrow(/tidak valid/);

    const badSingleton = serializeToBytes({
      ...valid,
      data: { ...valid.data, preference: { ...valid.data.preference, id: "other" } },
    });
    expect(() => validateSnapshotBytes(badSingleton.bytes, badSingleton.text))
      .toThrow(/tidak valid/);
  });

  it("menolak dangling FK, duplikasi slug/UUID, enum/timestamp/UUID rusak, dan ilustrasi tidak cocok", () => {
    const base = JSON.parse(serializeSnapshotCanonical(makeValidBackupData()).json);

    const cases: { name: string; mutate: (draft: typeof base) => void }[] = [
      { name: "dangling moduleId", mutate: (d) => { d.data.topics[0].moduleId = randomUUID(); } },
      { name: "dangling note topicId", mutate: (d) => { d.data.notes[0].topicId = randomUUID(); } },
      { name: "dangling illustration imageId", mutate: (d) => { d.data.illustrations[0].imageId = randomUUID(); } },
      { name: "dangling lastOpenedTopicId", mutate: (d) => { d.data.preference.lastOpenedTopicId = randomUUID(); } },
      { name: "duplicate module slug", mutate: (d) => { d.data.modules.push({ ...d.data.modules[0], id: randomUUID() }); } },
      { name: "invalid enum status", mutate: (d) => { d.data.topics[0].status = "MASTERED"; } },
      { name: "invalid timestamp", mutate: (d) => { d.data.notes[0].createdAt = "2026-02-31T00:00:00.000Z"; } },
      { name: "invalid UUID", mutate: (d) => { d.data.outcomes[0].id = "not-a-uuid"; } },
      { name: "invalid selfChecksJson", mutate: (d) => { d.data.topics[0].selfChecksJson = '[{"question":"no answer"}]'; } },
      { name: "javascript URL", mutate: (d) => { d.data.resources[0].url = "javascript:alert(1)"; } },
      { name: "mixed illustration fields", mutate: (d) => { d.data.illustrations[0].diagramKey = "vlan"; } },
    ];

    for (const testCase of cases) {
      const clone = structuredClone(base);
      testCase.mutate(clone);
      const payload = serializeToBytes(clone);
      expect(() => validateSnapshotBytes(payload.bytes, payload.text), testCase.name).toThrow();
    }
  });

  it("menolak gambar palsu (SVG/MIME spoof), checksum salah, base64 tidak kanonis, dan pelanggaran kuota", () => {
    const base = JSON.parse(serializeSnapshotCanonical(makeValidBackupData()).json);

    // SVG disguised as image/png
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');
    const spoofed = structuredClone(base);
    spoofed.data.images[0].bytesBase64 = svg.toString("base64");
    spoofed.data.images[0].size = svg.byteLength;
    spoofed.data.images[0].sha256 = createHash("sha256").update(svg).digest("hex");
    const spoofBytes = serializeToBytes(spoofed);
    expect(() => validateSnapshotBytes(spoofBytes.bytes, spoofBytes.text)).toThrow(/Format gambar tidak didukung/);

    // Checksum mismatch
    const badHash = structuredClone(base);
    badHash.data.images[0].sha256 = "0".repeat(64);
    const badHashBytes = serializeToBytes(badHash);
    expect(() => validateSnapshotBytes(badHashBytes.bytes, badHashBytes.text)).toThrow(/SHA-256/);

    // Non-canonical base64
    const badB64 = structuredClone(base);
    badB64.data.images[0].bytesBase64 = " " + badB64.data.images[0].bytesBase64;
    const badB64Bytes = serializeToBytes(badB64);
    expect(() => validateSnapshotBytes(badB64Bytes.bytes, badB64Bytes.text)).toThrow(/base64/i);

    // Tight limits
    const valid = serializeSnapshotCanonical(makeValidBackupData());
    expect(() => validateSnapshotBytes(valid.bytes, valid.json, {
      ...DEFAULT_BACKUP_LIMITS, maxTotalImageBytes: valid.imageBytes - 1,
    })).toThrow(/32 MiB/);
    expect(() => validateSnapshotBytes(valid.bytes, valid.json, {
      ...DEFAULT_BACKUP_LIMITS, maxMetadataBytes: valid.metadataBytes - 1,
    })).toThrow(/12 MiB/);
    expect(() => validateSnapshotBytes(valid.bytes, valid.json, {
      ...DEFAULT_BACKUP_LIMITS, maxBackupBytes: valid.bytes.byteLength - 1,
    })).toThrow(/64 MiB/);
  });

  it("membatasi stream JSON UTF-8 sebelum parsing", async () => {
    const req = (body: BodyInit, headers: Record<string, string> = {}) =>
      new Request("http://127.0.0.1:3000/api/backup/preview", {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body,
      });

    await expect(readBoundedJsonBytes(req('{"ok":"→"}'), 100)).resolves.toMatchObject({ text: '{"ok":"→"}' });
    await expect(readBoundedJsonBytes(req(" ".repeat(50) + "{}"), 20)).rejects.toMatchObject({ status: 413 });
    await expect(readBoundedJsonBytes(req("{}", { "content-length": "500" }), 20)).rejects.toMatchObject({ status: 413 });
    await expect(readBoundedJsonBytes(req(new Uint8Array([0xff, 0xfe])), 100)).rejects.toMatchObject({ status: 400 });
  });
});
