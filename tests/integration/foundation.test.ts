import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { openDatabase, SQLITE_BUSY_MS, WorkspaceNotReadyError } from "../../lib/server/db";
import { foundationModule, foundationOutcome, foundationTopic } from "../../prisma/seed/foundation";
import { topics } from "../../prisma/seed/netpath-curriculum-id";
import { createTestDatabase } from "../support/database";

it("applies tracked migrations twice and seeds stable defaults without overwriting edits", async () => {
  const fixture = createTestDatabase();
  try {
    await expect(openDatabase(fixture.path)).rejects.toBeInstanceOf(WorkspaceNotReadyError);
    expect(existsSync(fixture.path)).toBe(false);
    expect(fixture.migrate()).toContain("All migrations have been successfully applied.");
    expect(fixture.migrate()).toContain("No pending migrations");
    expect(JSON.parse(fixture.seed()).totals).toEqual({
      modules: 14, topics: 90, outcomes: 110, illustrations: 10, resources: 24,
      ready: 10, outline: 80, preferences: 1, appMeta: 1,
    });
    const db = await openDatabase(fixture.path);
    try {
      const starter = topics.find(({ slug }) => slug === foundationTopic.slug)!;
      const where = { id: starter.id };
      const firstOutcome = await db.outcome.findFirstOrThrow({ where: { topicId: starter.id } });
      expect(await db.topic.findUniqueOrThrow({ where })).toMatchObject({
        contentState: "READY", bodyMarkdown: starter.bodyMarkdown, status: "NOT_STARTED", version: 1,
      });
      expect(firstOutcome.checked).toBe(false);
      expect(await db.topic.count({ where: { status: "UNDERSTOOD" } })).toBe(0);
      expect(await db.preference.findUniqueOrThrow({ where: { id: "local" } })).toMatchObject({
        theme: "dark", timezone: "Asia/Jakarta", lastOpenedTopicId: null,
      });
      const changed = await db.topic.update({
        where, data: { title: "Judul milik pengguna", bodyMarkdown: "Draf pengguna →", status: "REVIEW", version: 2 },
      });
      const outcome = await db.outcome.update({ where: { id: firstOutcome.id }, data: { checked: true } });
      const preference = await db.preference.update({ where: { id: "local" }, data: { theme: "light" } });
      const meta = await db.appMeta.findUniqueOrThrow({ where: { id: "local" } });
      await db.$disconnect();

      expect(JSON.parse(fixture.seed()).inserted).toEqual({
        modules: 0, topics: 0, outcomes: 0, illustrations: 0, resources: 0,
      });
      const reopened = await openDatabase(fixture.path);
      try {
        expect(await reopened.topic.findUnique({ where })).toEqual(changed);
        expect(await reopened.outcome.findUnique({ where: { id: firstOutcome.id } })).toEqual(outcome);
        expect(await reopened.preference.findMany()).toEqual([preference]);
        expect(await reopened.appMeta.findMany()).toEqual([meta]);
        expect(await reopened.module.count()).toBe(14);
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

it("enforces foreign keys, scoped uniqueness and data checks on real SQLite", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    fixture.seed();
    const starter = topics.find(({ slug }) => slug === foundationTopic.slug)!;
    const db = await openDatabase(fixture.path);
    try {
      const [foreignKeys] = await db.$queryRaw<{ foreign_keys: bigint }[]>`PRAGMA foreign_keys`;
      const [journal] = await db.$queryRaw<{ journal_mode: string }[]>`PRAGMA journal_mode`;
      const [timeout] = await db.$queryRaw<{ timeout: bigint }[]>`PRAGMA busy_timeout`;
      expect(Number(foreignKeys.foreign_keys)).toBe(1);
      expect(journal.journal_mode).toBe("wal");
      expect(Number(timeout.timeout)).toBe(SQLITE_BUSY_MS);

      await expect(db.topic.create({ data: { ...foundationTopic, id: randomUUID() } }))
        .rejects.toMatchObject({ code: "P2002" });
      await expect(db.topic.create({ data: { ...foundationTopic, id: randomUUID(), moduleId: randomUUID() } }))
        .rejects.toMatchObject({ code: "P2003" });
      await expect(db.module.delete({ where: { id: foundationModule.id } })).rejects.toMatchObject({ code: "P2003" });
      await expect(db.preference.update({ where: { id: "local" }, data: { lastOpenedTopicId: randomUUID() } }))
        .rejects.toMatchObject({ code: "P2003" });
      for (const data of [{ status: "INVALID" }, { version: 0 }, { sortOrder: -1 }, { selfChecksJson: "{}" }]) {
        await expect(db.topic.update({ where: { id: starter.id }, data })).rejects.toThrow(/check constraint/i);
      }
      await expect(db.preference.create({ data: { id: "other", timezone: "UTC" } })).rejects.toThrow(/check constraint/i);
      expect(await db.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
      expect(await db.$queryRaw`PRAGMA integrity_check`).toEqual([{ integrity_check: "ok" }]);
    } finally {
      await db.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);

it("reports a conflicting starter slug and preserves the personal row", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    const original = await openDatabase(fixture.path);
    const personal = await original.module.create({ data: { ...foundationModule, id: randomUUID(), title: "Modul saya" } })
      .finally(() => original.$disconnect());
    expect(() => fixture.seed()).toThrow(/Konflik UUID atau slug modul/);
    const readback = await openDatabase(fixture.path);
    try {
      expect(await readback.module.findMany()).toEqual([personal]);
      expect(await readback.topic.count()).toBe(0);
      expect(await readback.appMeta.count()).toBe(0);
    } finally {
      await readback.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);

it("maps the known legacy topic without changing its content or checklist", async () => {
  const fixture = createTestDatabase();
  try {
    fixture.migrate();
    const db = await openDatabase(fixture.path);
    const snapshot = await db.$transaction(async (tx) => {
      const legacyModule = await tx.module.create({ data: foundationModule });
      const topic = await tx.topic.create({
        data: { ...foundationTopic, bodyMarkdown: "Draf pemilik", status: "REVIEW", bookmarked: true, version: 4 },
      });
      const outcome = await tx.outcome.create({ data: { ...foundationOutcome, checked: true } });
      const preference = await tx.preference.create({
        data: { theme: "light", timezone: "Asia/Jakarta", lastOpenedTopicId: topic.id },
      });
      const meta = await tx.appMeta.create({ data: { dataSchemaVersion: 1, seedVersion: 1 } });
      return { module: legacyModule, topic, outcome, preference, meta };
    }).finally(() => db.$disconnect());

    const first = JSON.parse(fixture.seed());
    expect(first.inserted).toEqual({ modules: 13, topics: 89, outcomes: 110, illustrations: 10, resources: 24 });
    expect(first.matched).toHaveLength(2);
    expect(first.totals).toEqual({
      modules: 14, topics: 90, outcomes: 111, illustrations: 10, resources: 24,
      ready: 9, outline: 81, preferences: 1, appMeta: 1,
    });
    expect(JSON.parse(fixture.seed()).inserted).toEqual({
      modules: 0, topics: 0, outcomes: 0, illustrations: 0, resources: 0,
    });
    const reopened = await openDatabase(fixture.path);
    try {
      expect(await reopened.topic.findUnique({ where: { id: snapshot.topic.id } })).toEqual(snapshot.topic);
      expect(await reopened.module.findUnique({ where: { id: snapshot.module.id } })).toEqual(snapshot.module);
      expect(await reopened.outcome.findUnique({ where: { id: snapshot.outcome.id } })).toEqual(snapshot.outcome);
      expect(await reopened.preference.findUnique({ where: { id: "local" } })).toEqual(snapshot.preference);
      expect(await reopened.appMeta.findUnique({ where: { id: "local" } })).toMatchObject({
        workspaceEpoch: snapshot.meta.workspaceEpoch, seedVersion: 3,
      });
      expect(await reopened.outcome.count({ where: { topicId: snapshot.topic.id } })).toBe(4);
      expect(await reopened.illustration.count({ where: { topicId: snapshot.topic.id, diagramKey: "topology" } })).toBe(1);
      expect(await reopened.resource.count()).toBe(24);
      expect(await reopened.$queryRaw`PRAGMA foreign_key_check`).toEqual([]);
    } finally {
      await reopened.$disconnect();
    }
  } finally {
    fixture.dispose();
  }
}, 30_000);
