import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { exportWorkspaceBackup, readBackupData, validateSnapshotBytes } from "../../lib/server/backup";
import { applyContentUpdate, parseContentPackage, previewContentUpdate } from "../../lib/server/content-update";
import { openDatabase } from "../../lib/server/db";
import { foundationModule, foundationOutcome, foundationTopic } from "../../prisma/seed/foundation";
import { createTestDatabase } from "../support/database";
import { makeMinimalPng } from "../support/images";

const bytes = readFileSync(new URL("../../content/updates/netpath-fundamentals-batch-01.json", import.meta.url));
const pack = parseContentPackage(bytes);
const target = pack.updates[0];
const encode = (data: unknown) => Buffer.from(JSON.stringify(data));

it.each([false, true])("applies atomically and preserves workspace data (legacy=%s)", async (legacy) => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    if (legacy) {
      const old = await openDatabase(fixture.path);
      try {
        await old.module.create({ data: foundationModule });
        await old.topic.create({ data: { ...foundationTopic, bodyMarkdown: "Draf lama", status: "REVIEW" } });
        await old.outcome.create({ data: { ...foundationOutcome, checked: true } });
        await old.appMeta.create({ data: { seedVersion: 1, dataSchemaVersion: 1 } });
      } finally {
        await old.$disconnect();
      }
    }
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      await db.topic.update({ where: { id: target.topicId }, data: { status: "UNDERSTOOD", bookmarked: true, version: 3 } });
      const outcome = await db.outcome.findFirstOrThrow({ where: { topicId: target.topicId } });
      await db.outcome.update({ where: { id: outcome.id }, data: { checked: true } });
      await db.preference.update({ where: { id: "local" }, data: { theme: "light", lastOpenedTopicId: target.topicId } });
      await db.note.create({ data: { topicId: target.topicId, title: "Catatan uji", bodyMarkdown: "Draf privat" } });
      await db.resource.create({ data: { topicId: target.topicId, title: "Rujukan uji", type: "DOC", url: "https://example.org" } });
      const imageBytes = makeMinimalPng();
      const image = await db.image.create({ data: {
        originalName: "uji.png", mime: "image/png", bytes: new Uint8Array(imageBytes),
        size: imageBytes.length, sha256: createHash("sha256").update(imageBytes).digest("hex"),
      } });
      await db.illustration.create({ data: {
        topicId: target.topicId, imageId: image.id, kind: "IMAGE", alt: "Gambar uji", title: "Uji", sortOrder: 10,
      } });
      const snapshot = () => db.$transaction((tx) => readBackupData(tx, true));
      const before = await snapshot();
      const backup = await exportWorkspaceBackup(db);
      expect(validateSnapshotBytes(backup.bytes, Buffer.from(backup.bytes).toString("utf8")).counts.images).toBe(1);
      const plan = await previewContentUpdate(db, bytes);
      expect(plan.counts).toEqual({ ELIGIBLE: 11, ALREADY_APPLIED: 0, CONFLICT: 0, SKIP: 0 });
      expect(plan.ready).toBe(legacy ? 9 : 10);
      expect(await snapshot()).toEqual(before);
      expect(await applyContentUpdate(db, bytes, plan.planDigest)).toEqual({ applied: 11 });
      const after = await snapshot();
      const updates = new Map(pack.updates.map((row) => [row.topicId, row.replacement]));
      expect(after).toEqual({
        ...before,
        data: { ...before.data, topics: before.data.topics.map((topic, index) => {
          const replacement = updates.get(topic.id);
          return replacement ? { ...topic, ...replacement, version: topic.version + 1, updatedAt: after.data.topics[index].updatedAt } : topic;
        }) },
      });
      const rerun = await previewContentUpdate(db, bytes);
      expect(rerun.counts.ALREADY_APPLIED).toBe(11);
      expect(rerun.ready).toBe(legacy ? 20 : 21);
      expect(await applyContentUpdate(db, bytes, rerun.planDigest)).toEqual({ applied: 0 });
      expect(await snapshot()).toEqual(after);
      expect(await db.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 45_000);

it("reports conflicts and archives, rejects a stale plan, and rolls back on a later write failure", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      const plan = await previewContentUpdate(db, bytes);
      const [, second, third, fourth, fifth, sixth] = pack.updates;
      await db.topic.update({ where: { id: target.topicId }, data: { version: { increment: 1 } } });
      await expect(applyContentUpdate(db, bytes, plan.planDigest)).rejects.toThrow("Rencana sudah berubah");
      await db.topic.update({ where: { id: third.topicId }, data: { bodyMarkdown: "Edit pribadi" } });
      await db.topic.update({ where: { id: fourth.topicId }, data: { archivedAt: new Date() } });
      await db.module.update({ where: { id: fifth.moduleId }, data: { archivedAt: new Date() } });
      const modified = encode({ ...pack, updates: [
        target, second, third, fourth, fifth, sixth,
        { ...pack.updates[6], topicId: randomUUID() },
        { ...pack.updates[7], topicSlug: "slug-salah" },
        { ...pack.updates[8], moduleId: randomUUID() },
      ] });
      const conflictPlan = await previewContentUpdate(db, modified);
      expect(conflictPlan.entries.map((row) => row.state)).toEqual([
        "ELIGIBLE", "ELIGIBLE", "CONFLICT", "SKIP", "SKIP", "SKIP", "CONFLICT", "CONFLICT", "CONFLICT",
      ]);
      expect(conflictPlan.entries[2]).toMatchObject({ changedFields: ["bodyMarkdown"] });
      expect(JSON.stringify(conflictPlan)).not.toContain("Edit pribadi");
      await db.$executeRaw`CREATE TRIGGER fail_second_batch_update BEFORE UPDATE ON "Topic"
        WHEN NEW.slug = 'media-dan-ethernet' BEGIN SELECT RAISE(ABORT, 'uji rollback'); END`;
      await expect(applyContentUpdate(db, modified, conflictPlan.planDigest)).rejects.toThrow();
      expect(await previewContentUpdate(db, modified)).toEqual(conflictPlan);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 45_000);

it("rejects malformed fields, unsafe Markdown and metadata exceeding the snapshot quota", async () => {
  for (const update of [
    { ...target, replacement: { ...target.replacement, status: "UNDERSTOOD" } },
    { ...target, replacement: { ...target.replacement, selfChecksJson: "{}" } },
    { ...target, replacement: { ...target.replacement, bodyMarkdown: "é".repeat(55_000) } },
    { ...target, replacement: { ...target.replacement, bodyMarkdown: target.replacement.bodyMarkdown + "\n[x](javascript:alert)" } },
    { ...target, replacement: { ...target.replacement, bodyMarkdown: target.replacement.bodyMarkdown + "\n<img src=x>" } },
  ]) expect(() => parseContentPackage(encode({ ...pack, updates: [update] }))).toThrow();
  expect(() => parseContentPackage(encode({ ...pack, updates: [target, target] }))).toThrow();
  expect(() => parseContentPackage(encode({ ...pack, version: 9 }))).toThrow();

  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const db = await openDatabase(fixture.path);
    try {
      await db.note.createMany({ data: Array.from({ length: 63 }, () => ({
        title: "Uji kuota", bodyMarkdown: "\\".repeat(100_000),
      })) });
      const plan = await previewContentUpdate(db, bytes);
      expect(plan.quotaExceeded).toBe(true);
      await expect(applyContentUpdate(db, bytes, plan.planDigest)).rejects.toThrow("kuota metadata");
      expect(await db.topic.count({ where: { contentState: "READY" } })).toBe(10);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 45_000);

it("menjalankan CLI content:apply pada DB terisolasi dengan cadangan tervalidasi dan idempoten", () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const runCli = (args: string[]) => execFileSync(process.execPath, args, {
      env: fixture.env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 30_000,
    });

    const dryRun = JSON.parse(runCli(["scripts/content-dry-run.ts", "content/updates/netpath-fundamentals-batch-01.json"]));
    expect(dryRun.counts.ELIGIBLE).toBe(11);

    // Reject missing/bad plan digest
    expect(() => runCli(["scripts/content-apply.ts", "content/updates/netpath-fundamentals-batch-01.json"])).toThrow();
    expect(() => runCli([
      "scripts/content-apply.ts",
      "content/updates/netpath-fundamentals-batch-01.json",
      "--plan-digest",
      "0".repeat(64),
    ])).toThrow();

    // Valid apply creates verified portable backup in isolated recovery dir and applies 11 topics
    const applied = JSON.parse(runCli([
      "scripts/content-apply.ts",
      "content/updates/netpath-fundamentals-batch-01.json",
      "--plan-digest",
      dryRun.planDigest,
    ]));
    expect(applied.applied).toBe(11);
    expect(applied.integrity).toBe("ok");
    expect(applied.foreignKeyErrors).toBe(0);
    expect(applied.postApply.counts).toEqual({ ELIGIBLE: 0, ALREADY_APPLIED: 11, CONFLICT: 0, SKIP: 0 });
    expect(applied.postApply.ready).toBe(21);
    expect(applied.postApply.outline).toBe(69);

    const backupFile = join(dirname(fixture.path), "recovery", applied.backup.filename);
    const backupRaw = readFileSync(backupFile);
    expect(createHash("sha256").update(backupRaw).digest("hex")).toBe(applied.backup.sha256);
    expect(validateSnapshotBytes(new Uint8Array(backupRaw), backupRaw.toString("utf8")).counts.topics).toBe(90);

    // Re-running dry-run and apply yields 0 mutations
    const rerunDry = JSON.parse(runCli(["scripts/content-dry-run.ts", "content/updates/netpath-fundamentals-batch-01.json"]));
    expect(rerunDry.counts).toEqual({ ELIGIBLE: 0, ALREADY_APPLIED: 11, CONFLICT: 0, SKIP: 0 });
    const rerunApplied = JSON.parse(runCli([
      "scripts/content-apply.ts",
      "content/updates/netpath-fundamentals-batch-01.json",
      "--plan-digest",
      rerunDry.planDigest,
    ]));
    expect(rerunApplied.applied).toBe(0);
  } finally {
    fixture.dispose();
  }
}, 45_000);
