import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { openDatabase } from "../../lib/server/db";
import { addImageIllustration, addJsonIllustration, removeIllustration } from "../../lib/server/illustrations";
import { editModule, editTopic, readDashboard, withLearningWrite } from "../../lib/server/learning";
import { addNote, archiveNote, editNote, listNotes } from "../../lib/server/notes";
import { addResource, archiveResource, editResource, listResources } from "../../lib/server/resources";
import { searchWorkspace } from "../../lib/server/search";
import { foundationModule, foundationOutcome, foundationTopic } from "../../prisma/seed/foundation";
import { createTestDatabase } from "../support/database";
import { makeMinimalJpeg, makeMinimalPng, makeMinimalWebp } from "../support/images";

it("menerapkan migrasi Phase 1B secara non-destruktif tanpa menghapus data Phase 0/1A", async () => {
  const fixture = createTestDatabase();
  try {
    const foundationSqlPath = fileURLToPath(
      new URL("../../prisma/migrations/20261230000000_foundation/migration.sql", import.meta.url),
    );
    const foundationSql = readFileSync(foundationSqlPath, "utf8");
    const checksum = createHash("sha256").update(foundationSql).digest("hex");

    // Simulate an existing Phase 1A database before Phase 1B migration
    const raw = new DatabaseSync(fixture.path);
    try {
      raw.exec(`
        CREATE TABLE "_prisma_migrations" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "checksum" TEXT NOT NULL,
          "finished_at" DATETIME,
          "migration_name" TEXT NOT NULL,
          "logs" TEXT,
          "rolled_back_at" DATETIME,
          "started_at" DATETIME NOT NULL DEFAULT current_timestamp,
          "applied_steps_count" INTEGER UNSIGNED NOT NULL DEFAULT 0
        );
      `);
      raw.exec(foundationSql);
      raw.prepare(
        `INSERT INTO "_prisma_migrations" ("id","checksum","finished_at","migration_name","applied_steps_count")
         VALUES (?, ?, datetime('now'), '20261230000000_foundation', 1)`,
      ).run(randomUUID(), checksum);
      raw.prepare(
        `INSERT INTO "Module" ("id","title","slug","summary","sortOrder","updatedAt") VALUES (?, ?, ?, ?, ?, datetime('now'))`,
      ).run(foundationModule.id, foundationModule.title, foundationModule.slug, foundationModule.summary, foundationModule.sortOrder);
      raw.prepare(
        `INSERT INTO "Topic" ("id","moduleId","title","slug","summary","bodyMarkdown","contentState","status","sortOrder","bookmarked","selfChecksJson","version","updatedAt")
         VALUES (?, ?, ?, ?, ?, 'Draf pengguna 1A', 'OUTLINE', 'UNDERSTOOD', 100, 1, '[]', 5, datetime('now'))`,
      ).run(foundationTopic.id, foundationTopic.moduleId, "Judul editan pengguna", foundationTopic.slug, foundationTopic.summary);
      raw.prepare(
        `INSERT INTO "Outcome" ("id","topicId","text","checked","sortOrder","updatedAt") VALUES (?, ?, ?, 1, 100, datetime('now'))`,
      ).run(foundationOutcome.id, foundationOutcome.topicId, foundationOutcome.text);
      raw.prepare(
        `INSERT INTO "Preference" ("id","theme","timezone","lastOpenedTopicId","updatedAt") VALUES ('local', 'light', 'Asia/Jakarta', ?, datetime('now'))`,
      ).run(foundationTopic.id);
      raw.prepare(
        `INSERT INTO "AppMeta" ("id","seedVersion","dataSchemaVersion","workspaceEpoch","updatedAt") VALUES ('local', 2, 1, ?, datetime('now'))`,
      ).run(randomUUID());
    } finally {
      raw.close();
    }

    // Apply Phase 1B migration and seed non-destructively
    expect(fixture.migrate()).toContain("20261230120000_phase1b_capture");
    const seeded = JSON.parse(fixture.seed());
    expect(seeded.inserted.illustrations).toBe(10);
    expect(seeded.inserted.resources).toBe(24);

    const db = await openDatabase(fixture.path);
    try {
      const keptTopic = await db.topic.findUniqueOrThrow({ where: { id: foundationTopic.id } });
      expect(keptTopic).toMatchObject({
        title: "Judul editan pengguna",
        bodyMarkdown: "Draf pengguna 1A",
        status: "UNDERSTOOD",
        version: 5,
        bookmarked: true,
      });
      expect((await db.outcome.findUniqueOrThrow({ where: { id: foundationOutcome.id } })).checked).toBe(true);
      expect(await db.illustration.count({ where: { topicId: foundationTopic.id, diagramKey: "topology" } })).toBe(1);
      expect(await db.resource.count()).toBe(24);
      expect(await db.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
      expect(await db.$queryRaw`PRAGMA integrity_check`).toEqual([{ integrity_check: "ok" }]);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);

it("menegakkan CHECK constraint SQLite dan FK untuk model Phase 1B serta idempotensi seed", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    const first = JSON.parse(fixture.seed());
    expect(first.inserted).toMatchObject({ illustrations: 10, resources: 24 });

    const db = await openDatabase(fixture.path);
    try {
      const topic = await db.topic.findFirstOrThrow({ where: { contentState: "READY" } });
      const seededIllustration = await db.illustration.findFirstOrThrow({ where: { topicId: topic.id } });
      const seededResource = await db.resource.findFirstOrThrow();

      // User edits to seeded illustration and resource must survive re-seeding
      const editedIllustration = await db.illustration.update({
        where: { id: seededIllustration.id },
        data: { caption: "Keterangan tambahan pengguna" },
      });
      const editedResource = await db.resource.update({
        where: { id: seededResource.id },
        data: { studyStatus: "READ", notes: "Sudah dibaca sampai bab ARP." },
      });

      // DB-level CHECK constraints
      await expect(db.note.create({ data: { title: "Salah", kind: "UNKNOWN" } }))
        .rejects.toThrow(/check constraint/i);
      await expect(db.resource.create({ data: { title: "Kosong", type: "DOC", url: null, citation: null } }))
        .rejects.toThrow(/check constraint/i);
      await expect(db.illustration.create({
        data: { topicId: topic.id, title: "Salah", alt: "Alt", kind: "BUILTIN", diagramKey: "not-allowed", sortOrder: 100 },
      })).rejects.toThrow(/check constraint/i);
      await expect(db.illustration.create({
        data: {
          topicId: topic.id, title: "Campur", alt: "Alt", kind: "BUILTIN",
          diagramKey: "topology", externalUrl: "https://example.com", sortOrder: 100,
        },
      })).rejects.toThrow(/check constraint/i);
      await expect(db.image.create({
        data: {
          originalName: "x.svg", mime: "image/svg+xml", bytes: new Uint8Array([1, 2, 3]), size: 3, sha256: "a".repeat(64),
        },
      })).rejects.toThrow(/check constraint/i);
      await expect(db.note.create({ data: { title: "FK salah", topicId: randomUUID() } }))
        .rejects.toMatchObject({ code: "P2003" });

      await db.$disconnect();

      const second = JSON.parse(fixture.seed());
      expect(second.inserted).toEqual({ modules: 0, topics: 0, outcomes: 0, illustrations: 0, resources: 0 });

      const reopened = await openDatabase(fixture.path);
      try {
        expect(await reopened.illustration.findUnique({ where: { id: seededIllustration.id } })).toEqual(editedIllustration);
        expect(await reopened.resource.findUnique({ where: { id: seededResource.id } })).toEqual(editedResource);
        expect(await reopened.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
        expect(await reopened.$queryRaw`PRAGMA integrity_check`).toEqual([{ integrity_check: "ok" }]);
      } finally {
        await reopened.$disconnect();
      }
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);

it("menjaga batas kuota gambar 32 MiB secara atomik pada unggahan bersamaan dan membersihkan orphan", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      const meta = await db.appMeta.findUniqueOrThrow({ where: { id: "local" } });
      const topic = await db.topic.findFirstOrThrow({ where: { contentState: "READY" } });

      // Simulate 5 concurrent uploads (~120 bytes each) against a strict 350-byte cumulative cap
      const pngBytes = makeMinimalPng(8, 8, 60);
      const maxTotalImageBytes = pngBytes.byteLength * 2 + 10;

      const results = await Promise.allSettled(
        Array.from({ length: 5 }, (_, idx) =>
          withLearningWrite(db, meta.workspaceEpoch, (tx) =>
            addImageIllustration(
              tx,
              topic.id,
              { title: `Diagram ${idx}`, alt: `Alt ${idx}` },
              pngBytes,
              `diagram-${idx}.png`,
              { maxImageBytes: 5 * 1024 * 1024, maxTotalImageBytes },
            ),
          ),
        ),
      );

      const fulfilled = results.filter((r) => r.status === "fulfilled");
      const rejected = results.filter((r) => r.status === "rejected");
      expect(fulfilled).toHaveLength(2);
      expect(rejected).toHaveLength(3);
      for (const item of rejected) {
        expect((item as PromiseRejectedResult).reason).toMatchObject({ status: 413, code: "IMAGE_QUOTA_EXCEEDED" });
      }

      const agg = await db.image.aggregate({ _sum: { size: true }, _count: { id: true } });
      expect(agg._count.id).toBe(2);
      expect(agg._sum.size).toBe(pngBytes.byteLength * 2);
      expect(agg._sum.size!).toBeLessThanOrEqual(maxTotalImageBytes);

      // Shared image reference must NOT be deleted until last illustration referencing it is removed
      const firstVisual = (fulfilled[0] as PromiseFulfilledResult<Awaited<ReturnType<typeof addImageIllustration>>>).value;
      const sharedVisual = await db.illustration.create({
        data: {
          topicId: topic.id,
          title: "Salinan referensi gambar",
          alt: "Alt salinan",
          kind: "IMAGE",
          imageId: firstVisual.imageId,
          sortOrder: 300,
        },
      });

      await withLearningWrite(db, meta.workspaceEpoch, (tx) => removeIllustration(tx, firstVisual.id));
      expect(await db.image.findUnique({ where: { id: firstVisual.imageId! } })).not.toBeNull();

      await withLearningWrite(db, meta.workspaceEpoch, (tx) => removeIllustration(tx, sharedVisual.id));
      expect(await db.image.findUnique({ where: { id: firstVisual.imageId! } })).toBeNull();

      // JPEG and WebP uploads also work cleanly
      const jpegVisual = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addImageIllustration(tx, topic.id, { title: "Foto lab", alt: "Switch" }, makeMinimalJpeg(32, 24), "lab.jpg", {
          maxImageBytes: 5 * 1024 * 1024, maxTotalImageBytes: 32 * 1024 * 1024,
        }),
      );
      const webpVisual = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addImageIllustration(tx, topic.id, { title: "Skema WebP", alt: "Topologi" }, makeMinimalWebp(32, 24), "skema.webp", {
          maxImageBytes: 5 * 1024 * 1024, maxTotalImageBytes: 32 * 1024 * 1024,
        }),
      );
      expect(jpegVisual.image?.mime).toBe("image/jpeg");
      expect(webpVisual.image?.mime).toBe("image/webp");
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);

it("mempertahankan kemandirian catatan, konflik versi, retensi arsip, sumber, dan pencarian", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      const meta = await db.appMeta.findUniqueOrThrow({ where: { id: "local" } });
      const topic = await db.topic.findFirstOrThrow({ where: { slug: "mac-ip-arp-gateway" } });
      const outcomeBefore = await db.outcome.findMany({ where: { topicId: topic.id } });

      // Create notes & resources
      const note = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addNote(tx, {
          title: "Ringkasan ARP lokal",
          bodyMarkdown: "ARP broadcast hanya menjangkau satu domain broadcast.",
          kind: "GENERAL",
          tagText: "ringkasan, belum-paham",
          topicId: topic.id,
          pinned: true,
        }),
      );
      const practiceNote = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addNote(tx, {
          title: "Troubleshooting gateway ARP",
          bodyMarkdown: "Hasil `arp -a` menunjukkan MAC gateway berbeda setelah ganti router.",
          kind: "PRACTICE",
          tagText: "troubleshooting",
          topicId: null,
        }),
      );

      // Notes MUST NOT change topic status, version, body, or outcomes
      const topicAfterNote = await db.topic.findUniqueOrThrow({ where: { id: topic.id } });
      expect(topicAfterNote.status).toBe("NOT_STARTED");
      expect(topicAfterNote.version).toBe(topic.version);
      expect(topicAfterNote.bodyMarkdown).toBe(topic.bodyMarkdown);
      expect(await db.outcome.findMany({ where: { topicId: topic.id } })).toEqual(outcomeBefore);

      // Version conflict on concurrent note edit (T05)
      const edited = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        editNote(tx, note.id, { expectedVersion: 1, title: "Ringkasan ARP diperbarui" }),
      );
      expect(edited.version).toBe(2);
      await expect(
        withLearningWrite(db, meta.workspaceEpoch, (tx) =>
          editNote(tx, note.id, { expectedVersion: 1, title: "Timpa basi" }),
        ),
      ).rejects.toMatchObject({ status: 409, code: "VERSION_CONFLICT" });

      // User resource vs builtin resource
      const userRes = await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addResource(tx, {
          title: "Catatan buku TCP/IP Illustrated",
          type: "BOOK",
          citation: "Stevens, W. R. — TCP/IP Illustrated Vol. 1",
          topicId: topic.id,
          notes: "Bab ARP dan proxy ARP sangat jelas.",
        }),
      );
      expect(userRes.origin).toBe("USER");
      const builtinList = await listResources(db, { origin: "BUILTIN", includeArchived: false, limit: 50, offset: 0 });
      expect(builtinList.meta.total).toBe(24);
      expect(builtinList.data.every((item) => item.origin === "BUILTIN")).toBe(true);

      // Cannot remove both URL and citation on edit
      await expect(
        withLearningWrite(db, meta.workspaceEpoch, (tx) =>
          editResource(tx, userRes.id, { citation: null, url: null }),
        ),
      ).rejects.toMatchObject({ status: 422 });

      // Archive topic -> linked notes & resources RETAINED and searchable, but new link rejected
      await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        editTopic(tx, topic.id, { expectedVersion: topic.version, archived: true }),
      );
      await expect(
        withLearningWrite(db, meta.workspaceEpoch, (tx) =>
          addNote(tx, { title: "Catatan ke topik terarsip", topicId: topic.id }),
        ),
      ).rejects.toMatchObject({ status: 422, code: "ARCHIVED" });
      await expect(
        withLearningWrite(db, meta.workspaceEpoch, (tx) =>
          addJsonIllustration(tx, topic.id, { kind: "BUILTIN", diagramKey: "arp", title: "T", alt: "A" }),
        ),
      ).rejects.toMatchObject({ status: 422, code: "ARCHIVED" });

      const retainedNotes = await listNotes(db, { topicId: topic.id, includeArchived: false, limit: 10, offset: 0 });
      expect(retainedNotes.data).toHaveLength(1);
      expect(retainedNotes.data[0].topic?.effectivelyArchived).toBe(true);

      // Dashboard recentNotes returns active notes
      const dashboard = await readDashboard(db);
      expect(dashboard.recentNotes).toHaveLength(2);

      // Search excludes archived topic, includes retained active note & resource, safe against SQL/wildcard
      const arpSearch = await searchWorkspace(db, { q: "ARP", type: "all", limit: 25, offset: 0 });
      expect(arpSearch.topics.items.some((t) => t.id === topic.id)).toBe(false);
      expect(arpSearch.notes.items.some((n) => n.id === note.id && n.topicArchived)).toBe(true);
      expect(arpSearch.resources.items.some((r) => r.id === userRes.id && r.topicArchived)).toBe(true);

      const wildcardSearch = await searchWorkspace(db, { q: "%'; DROP TABLE Topic; --", type: "all", limit: 25, offset: 0 });
      expect(wildcardSearch.topics.total + wildcardSearch.notes.total + wildcardSearch.resources.total).toBe(0);

      // Archive note & resource -> excluded from default search and dashboard
      await withLearningWrite(db, meta.workspaceEpoch, (tx) => archiveNote(tx, practiceNote.id));
      await withLearningWrite(db, meta.workspaceEpoch, (tx) => archiveResource(tx, userRes.id));
      expect((await readDashboard(db)).recentNotes).toHaveLength(1);

      // Restore module/topic test (ensure archive module hides topics in search)
      await withLearningWrite(db, meta.workspaceEpoch, (tx) => editModule(tx, topic.moduleId, { archived: true }));
      const afterModArchive = await searchWorkspace(db, { q: "OSI", type: "topic", limit: 25, offset: 0 });
      expect(afterModArchive.topics.items.every((t) => t.moduleId !== topic.moduleId)).toBe(true);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);
