import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { RESTORE_CONFIRMATION_PHRASE } from "../../lib/schemas/backup";
import {
  DEFAULT_BACKUP_LIMITS,
  exportWorkspaceBackup,
  previewWorkspaceBackup,
  restoreWorkspaceBackup,
  validateSnapshotBytes,
} from "../../lib/server/backup";
import { openDatabase } from "../../lib/server/db";
import { addImageIllustration, addJsonIllustration } from "../../lib/server/illustrations";
import { addModule, editModule, editOutcome, editTopic, markOpened, withLearningWrite } from "../../lib/server/learning";
import { addNote, archiveNote, editNote, exportNoteMarkdown } from "../../lib/server/notes";
import { addResource, archiveResource, editResource } from "../../lib/server/resources";
import { createTestDatabase } from "../support/database";
import { makeMinimalJpeg, makeMinimalPng, makeMinimalWebp } from "../support/images";

it("melakukan round-trip export & restore pada DB terisolasi dengan kesetaraan penuh, arsip, gambar SHA-256, dan recovery valid (T11)", async () => {
  const sourceFixture = createTestDatabase();
  const targetFixture = createTestDatabase();
  try {
    sourceFixture.migrate();
    sourceFixture.seed();
    const srcDb = await openDatabase(sourceFixture.path);

    let exported: Awaited<ReturnType<typeof exportWorkspaceBackup>>;
    let noteToExportId: string;
    let pngBytes: Uint8Array;
    let jpegBytes: Uint8Array;
    let webpBytes: Uint8Array;

    try {
      const meta = await srcDb.appMeta.findUniqueOrThrow({ where: { id: "local" } });
      const epoch = meta.workspaceEpoch;
      const subnetTopic = await srcDb.topic.findFirstOrThrow({ where: { slug: "subnetting-ipv4" } });
      const arpTopic = await srcDb.topic.findFirstOrThrow({ where: { slug: "mac-ip-arp-gateway" } });
      const outcome = await srcDb.outcome.findFirstOrThrow({ where: { topicId: subnetTopic.id } });

      // Mutate rich user state including active & archived records, versions, outcomes, images, preferences
      await withLearningWrite(srcDb, epoch, async (tx) => {
        await editTopic(tx, subnetTopic.id, {
          expectedVersion: 1,
          status: "UNDERSTOOD",
          bookmarked: true,
          bodyMarkdown: subnetTopic.bodyMarkdown + "\n\nCatatan tambahan pengguna →",
        });
        await editOutcome(tx, outcome.id, { checked: true });
        await markOpened(tx, arpTopic.id);

        const customMod = await addModule(tx, { title: "Modul Arsip", summary: "Diarsipkan" });
        await editModule(tx, customMod.id, { archived: true });

        const note1 = await addNote(tx, {
          title: "Ringkasan subnetting",
          bodyMarkdown: "Blok /26 memuat 62 host usable.",
          kind: "PRACTICE",
          tagText: "subnetting, latihan",
          topicId: subnetTopic.id,
          pinned: true,
        });
        noteToExportId = note1.id;
        await editNote(tx, note1.id, { expectedVersion: 1, title: "Ringkasan subnetting v2" });

        const archivedNote = await addNote(tx, {
          title: "Catatan arsip",
          bodyMarkdown: "Harus ikut terbawa pada snapshot.",
          kind: "GENERAL",
        });
        await archiveNote(tx, archivedNote.id);

        const res = await addResource(tx, {
          title: "Buku Jaringan Komputer",
          type: "BOOK",
          citation: "Tanenbaum — Computer Networks",
          topicId: arpTopic.id,
          notes: "Bab Data Link",
        });
        await editResource(tx, res.id, { studyStatus: "READ" });
        const archivedRes = await addResource(tx, {
          title: "Arsip referensi",
          type: "ARTICLE",
          url: "https://example.com/arsip",
        });
        await archiveResource(tx, archivedRes.id);

        await addJsonIllustration(tx, arpTopic.id, {
          kind: "LINK",
          externalUrl: "https://www.rfc-editor.org/info/rfc826/",
          title: "Tautan RFC ARP",
          alt: "Referensi ARP",
        });

        pngBytes = makeMinimalPng(24, 16, 40);
        jpegBytes = makeMinimalJpeg(32, 24);
        webpBytes = makeMinimalWebp(20, 20);
        const limits = { maxImageBytes: 5 * 1024 * 1024, maxTotalImageBytes: 32 * 1024 * 1024 };
        await addImageIllustration(tx, subnetTopic.id, { title: "PNG Lab", alt: "PNG" }, pngBytes, "lab.png", limits);
        await addImageIllustration(tx, subnetTopic.id, { title: "JPEG Lab", alt: "JPEG" }, jpegBytes, "lab.jpg", limits);
        await addImageIllustration(tx, arpTopic.id, { title: "WebP Lab", alt: "WebP" }, webpBytes, "lab.webp", limits);
      });

      await srcDb.preference.update({
        where: { id: "local" },
        data: { theme: "light", timezone: "Asia/Makassar" },
      });

      // Individual note Markdown export must not mutate note
      const noteBeforeExport = await srcDb.note.findUniqueOrThrow({ where: { id: noteToExportId! } });
      const mdExport = await exportNoteMarkdown(srcDb, noteToExportId!);
      expect(mdExport.filename).toMatch(/^netpath-catatan-[0-9a-f]{8}\.md$/);
      expect(mdExport.markdown).toContain("# Ringkasan subnetting v2");
      expect(mdExport.markdown).toContain("Blok /26 memuat 62 host usable.");
      expect(await srcDb.note.findUniqueOrThrow({ where: { id: noteToExportId! } })).toEqual(noteBeforeExport);

      exported = await exportWorkspaceBackup(srcDb);
      expect(exported.counts.images).toBe(3);
      expect(exported.counts.notes).toBe(2);
    } finally {
      await srcDb.$disconnect();
    }

    // Restore into clean isolated target DB
    targetFixture.migrate();
    targetFixture.seed();
    const targetDb = await openDatabase(targetFixture.path);
    try {
      const targetMetaBefore = await targetDb.appMeta.findUniqueOrThrow({ where: { id: "local" } });
      const rawText = Buffer.from(exported!.bytes).toString("utf8");

      const preview = await previewWorkspaceBackup(targetDb, exported!.bytes, rawText, targetMetaBefore.workspaceEpoch);
      expect(preview.valid).toBe(true);
      expect(preview.incoming.counts.images).toBe(3);
      expect(preview.incoming.counts.notes).toBe(2);

      // Test exact cumulative image quota boundary succeeds
      const restored = await restoreWorkspaceBackup(
        targetDb,
        dirname(targetFixture.path),
        exported!.bytes,
        rawText,
        {
          epoch: targetMetaBefore.workspaceEpoch,
          confirmation: RESTORE_CONFIRMATION_PHRASE,
          incomingDigest: preview.incomingDigest,
          currentDigest: preview.currentDigest,
        },
        { ...DEFAULT_BACKUP_LIMITS, maxTotalImageBytes: exported!.imageBytes },
      );

      expect(restored.restored).toBe(true);
      expect(restored.workspaceEpoch).not.toBe(targetMetaBefore.workspaceEpoch);

      // Verify pre-restore recovery file exists on disk and validates as full NetPath snapshot
      const recoveryPath = join(dirname(targetFixture.path), "recovery", restored.recovery.filename);
      const recoveryRaw = readFileSync(recoveryPath);
      expect(recoveryRaw.byteLength).toBe(restored.recovery.bytes);
      expect(createHash("sha256").update(recoveryRaw).digest("hex")).toBe(restored.recovery.sha256);
      expect(validateSnapshotBytes(new Uint8Array(recoveryRaw), recoveryRaw.toString("utf8")).counts.images).toBe(0);

      // Re-export from target DB and verify exact logical equality across ALL persistent tables & image SHA-256
      const reExported = await exportWorkspaceBackup(targetDb);
      const srcParsed = JSON.parse(rawText);
      const dstParsed = JSON.parse(Buffer.from(reExported.bytes).toString("utf8"));
      expect(dstParsed.data).toEqual(srcParsed.data);

      // Verify actual stored Image BLOB bytes SHA-256 in target SQLite
      const restoredImages = await targetDb.image.findMany({ orderBy: { originalName: "asc" } });
      expect(restoredImages).toHaveLength(3);
      for (const img of restoredImages) {
        expect(createHash("sha256").update(img.bytes).digest("hex")).toBe(img.sha256);
      }

      // Verify old workspaceEpoch is now rejected with 409 WORKSPACE_RELOADED
      await expect(
        withLearningWrite(targetDb, targetMetaBefore.workspaceEpoch, async (tx) =>
          addNote(tx, { title: "Dari tab basi" }),
        ),
      ).rejects.toMatchObject({ status: 409, code: "WORKSPACE_RELOADED" });

      expect(await targetDb.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
      expect(await targetDb.$queryRaw`PRAGMA integrity_check`).toEqual([{ integrity_check: "ok" }]);
    } finally {
      await targetDb.$disconnect();
    }
  } finally {
    sourceFixture.dispose();
    targetFixture.dispose();
  }
}, 40_000);

it("menjaga database utuh pada rollback transaksi, gagal recovery, backup rusak, RESTORE_STALE, dan mutasi bersamaan (T12)", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      const dataDir = dirname(fixture.path);
      const meta = await db.appMeta.findUniqueOrThrow({ where: { id: "local" } });

      const initialExport = await exportWorkspaceBackup(db);
      const initialText = Buffer.from(initialExport.bytes).toString("utf8");

      // Add a personal note so current DB differs from initialExport
      await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addNote(tx, { title: "Catatan penting sebelum uji gagal", bodyMarkdown: "Tidak boleh hilang" }),
      );
      const beforeFailExport = await exportWorkspaceBackup(db);

      // 1. Corrupt backup rejected without altering DB
      const badBytes = new Uint8Array(Buffer.from('{"format":"netpath-practical","schemaVersion":99,"createdAt":"2026-12-30T00:00:00.000Z","data":{}}', "utf8"));
      await expect(
        previewWorkspaceBackup(db, badBytes, Buffer.from(badBytes).toString("utf8"), meta.workspaceEpoch),
      ).rejects.toMatchObject({ status: 422, code: "UNSUPPORTED_SCHEMA_VERSION" });

      // 2. Preview current state, then test recovery failure aborts restore
      const preview = await previewWorkspaceBackup(db, initialExport.bytes, initialText, meta.workspaceEpoch);
      await expect(
        restoreWorkspaceBackup(
          db,
          dataDir,
          initialExport.bytes,
          initialText,
          {
            epoch: meta.workspaceEpoch,
            confirmation: RESTORE_CONFIRMATION_PHRASE,
            incomingDigest: preview.incomingDigest,
            currentDigest: preview.currentDigest,
          },
          DEFAULT_BACKUP_LIMITS,
          {
            writeRecovery: async () => {
              throw new Error("Simulated disk full");
            },
          },
        ),
      ).rejects.toMatchObject({ status: 500, code: "RECOVERY_FAILED" });
      expect(await db.note.count()).toBe(1);

      // 3. Injected mid-transaction failure rolls back completely while preserving recovery file
      await expect(
        restoreWorkspaceBackup(
          db,
          dataDir,
          initialExport.bytes,
          initialText,
          {
            epoch: meta.workspaceEpoch,
            confirmation: RESTORE_CONFIRMATION_PHRASE,
            incomingDigest: preview.incomingDigest,
            currentDigest: preview.currentDigest,
          },
          DEFAULT_BACKUP_LIMITS,
          {
            beforeCommit: async () => {
              throw new Error("Injected mid-transaction failure");
            },
          },
        ),
      ).rejects.toThrow(/Injected mid-transaction failure/);

      const afterRollbackExport = await exportWorkspaceBackup(db);
      expect(JSON.parse(Buffer.from(afterRollbackExport.bytes).toString("utf8")).data)
        .toEqual(JSON.parse(Buffer.from(beforeFailExport.bytes).toString("utf8")).data);

      // 4. Mutate DB after preview -> RESTORE_STALE (409)
      await withLearningWrite(db, meta.workspaceEpoch, (tx) =>
        addNote(tx, { title: "Mutasi setelah preview" }),
      );
      await expect(
        restoreWorkspaceBackup(db, dataDir, initialExport.bytes, initialText, {
          epoch: meta.workspaceEpoch,
          confirmation: RESTORE_CONFIRMATION_PHRASE,
          incomingDigest: preview.incomingDigest,
          currentDigest: preview.currentDigest,
        }),
      ).rejects.toMatchObject({ status: 409, code: "RESTORE_STALE" });
      expect(await db.note.count()).toBe(2);

      // 5. Concurrent mutation vs restore under centralized write gate -> zero race, clean conflict on loser
      const freshPreview = await previewWorkspaceBackup(db, initialExport.bytes, initialText, meta.workspaceEpoch);
      const [restoreOutcome, mutateOutcome] = await Promise.allSettled([
        restoreWorkspaceBackup(db, dataDir, initialExport.bytes, initialText, {
          epoch: meta.workspaceEpoch,
          confirmation: RESTORE_CONFIRMATION_PHRASE,
          incomingDigest: freshPreview.incomingDigest,
          currentDigest: freshPreview.currentDigest,
        }),
        withLearningWrite(db, meta.workspaceEpoch, (tx) =>
          addNote(tx, { title: "Mutasi bersamaan saat restore" }),
        ),
      ]);

      // Exactly one succeeds and the other receives 409 (either WORKSPACE_RELOADED or RESTORE_STALE)
      expect(restoreOutcome.status === "fulfilled" || mutateOutcome.status === "fulfilled").toBe(true);
      expect(restoreOutcome.status === "rejected" || mutateOutcome.status === "rejected").toBe(true);
      if (restoreOutcome.status === "fulfilled") {
        expect((mutateOutcome as PromiseRejectedResult).reason).toMatchObject({ status: 409, code: "WORKSPACE_RELOADED" });
        expect(await db.note.count()).toBe(0);
      } else {
        expect(restoreOutcome.reason).toMatchObject({ status: 409, code: "RESTORE_STALE" });
        expect(await db.note.count()).toBe(3);
      }

      expect(await db.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
      expect(await db.$queryRaw`PRAGMA integrity_check`).toEqual([{ integrity_check: "ok" }]);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 40_000);
