import { randomUUID } from "node:crypto";
import type { z } from "zod";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import { getContinue, getProgress } from "../learning/progress.ts";
import { parseSelfChecksSafe } from "../learning/self-checks.ts";
import {
  type moduleCreate, type modulePatch, type outcomeCreate, type outcomePatch,
  type topicCreate, type topicPatch,
} from "../schemas/learning.ts";
import { DATA_SCHEMA_VERSION, LOCAL_ID, WorkspaceNotReadyError } from "./db.ts";
import { HttpError } from "./http.ts";
import { withWriteGate } from "./mutation-gate.ts";
import { BUILTIN_ILLUSTRATION_IDS, BUILTIN_RESOURCE_IDS } from "./seed-data.ts";

type Tx = Prisma.TransactionClient;
const order = [{ sortOrder: "asc" }, { id: "asc" }] as const;
const moduleSelect = { id: true, slug: true, title: true, summary: true, sortOrder: true, archivedAt: true };
const outcomeSelect = { id: true, topicId: true, text: true, checked: true, sortOrder: true };
const topicSelect = {
  id: true, moduleId: true, slug: true, title: true, summary: true, contentState: true, status: true,
  sortOrder: true, archivedAt: true, version: true, bookmarked: true, prerequisiteText: true,
  module: { select: { id: true, title: true, archivedAt: true } },
};
const activeTopic = { archivedAt: null, module: { archivedAt: null } };

const missing = () => new HttpError(404, "NOT_FOUND", "Record tidak ditemukan.");
const inactive = () => new HttpError(422, "ARCHIVED", "Pulihkan modul atau topik terlebih dahulu.");
const conflict = () => new HttpError(409, "VERSION_CONFLICT", "Topik telah berubah. Muat versi terbaru dan simpan salinan draf Anda.");

export function withLearningWrite<T>(db: PrismaClient, epoch: string, work: (tx: Tx) => Promise<T>) {
  return withWriteGate(() => db.$transaction(async (tx) => {
    const meta = await tx.appMeta.findUnique({
      where: { id: LOCAL_ID }, select: { workspaceEpoch: true, dataSchemaVersion: true },
    });
    if (meta?.dataSchemaVersion !== DATA_SCHEMA_VERSION) throw new WorkspaceNotReadyError();
    if (meta.workspaceEpoch !== epoch) {
      throw new HttpError(409, "WORKSPACE_RELOADED", "Ruang kerja telah berubah. Muat ulang halaman.");
    }
    return work(tx);
  }));
}

export async function readDashboard(db: PrismaClient) {
  const [modules, preference, recentNoteRows] = await db.$transaction([
    db.module.findMany({
      where: { archivedAt: null }, orderBy: [...order],
      select: { id: true, title: true, topics: {
        where: { archivedAt: null }, orderBy: [...order], select: { id: true, title: true, status: true, moduleId: true },
      } },
    }),
    db.preference.findUnique({ where: { id: LOCAL_ID }, select: { lastOpenedTopicId: true } }),
    db.note.findMany({
      where: { archivedAt: null },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: 5,
      select: {
        id: true,
        title: true,
        kind: true,
        tagText: true,
        pinned: true,
        topicId: true,
        updatedAt: true,
        topic: { select: { id: true, title: true, archivedAt: true, module: { select: { archivedAt: true } } } },
      },
    }),
  ]);
  if (!preference) throw new WorkspaceNotReadyError();
  const topics = modules.flatMap((module) => module.topics);
  return {
    ...getProgress(topics),
    modules: modules.map(({ id, title, topics }) => ({ id, title, ...getProgress(topics) })),
    continue: getContinue(topics, preference.lastOpenedTopicId),
    review: topics.filter(({ status }) => status === "REVIEW").slice(0, 25),
    recentNotes: recentNoteRows.map((note) => ({
      id: note.id,
      title: note.title,
      kind: note.kind,
      tagText: note.tagText,
      pinned: note.pinned,
      topicId: note.topicId,
      updatedAt: note.updatedAt,
      topic: note.topic
        ? {
            id: note.topic.id,
            title: note.topic.title,
            effectivelyArchived: Boolean(note.topic.archivedAt || note.topic.module.archivedAt),
          }
        : null,
    })),
  };
}

export async function listModules(db: PrismaClient, includeArchived: boolean, limit: number, offset: number) {
  const where = includeArchived ? {} : { archivedAt: null };
  const [data, total] = await db.$transaction([
    db.module.findMany({
      where, select: moduleSelect, orderBy: [...order], skip: offset, take: limit,
    }),
    db.module.count({ where }),
  ]);
  return { data, meta: { limit, offset, total } };
}

export async function listTopics(db: PrismaClient, filters: {
  moduleId?: string; status?: string; contentState?: string; includeArchived: boolean;
  q?: string; limit: number; offset: number;
}) {
  const { moduleId, status, contentState, includeArchived, q, limit, offset } = filters;
  const where = { ...(includeArchived ? {} : activeTopic), moduleId, status, contentState };
  const orderBy = [{ module: { sortOrder: "asc" } }, { moduleId: "asc" }, ...order] satisfies Prisma.TopicOrderByWithRelationInput[];
  if (q) {
    const needle = q.toLocaleLowerCase("id");
    const rows = await db.topic.findMany({ where, orderBy, select: topicSelect });
    const matches = rows.filter(({ title }) => title.toLocaleLowerCase("id").includes(needle));
    return { data: matches.slice(offset, offset + limit), meta: { limit, offset, total: matches.length } };
  }
  const [data, total] = await db.$transaction([
    db.topic.findMany({ where, select: topicSelect, orderBy, skip: offset, take: limit }),
    db.topic.count({ where }),
  ]);
  return { data, meta: { limit, offset, total } };
}

export async function readTopic(db: Tx, id: string) {
  const row = await db.topic.findUnique({ where: { id }, select: {
    ...topicSelect, bodyMarkdown: true, selfChecksJson: true,
    outcomes: { select: outcomeSelect, orderBy: [...order] },
    illustrations: {
      orderBy: [...order],
      select: {
        id: true, topicId: true, title: true, alt: true, caption: true, kind: true,
        imageId: true, diagramKey: true, externalUrl: true, source: true, sortOrder: true,
        createdAt: true, updatedAt: true,
        image: { select: { id: true, originalName: true, mime: true, size: true, sha256: true, createdAt: true } },
      },
    },
    notes: {
      where: { archivedAt: null },
      orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }, { id: "asc" }],
      select: {
        id: true, topicId: true, title: true, kind: true, tagText: true, pinned: true,
        version: true, createdAt: true, updatedAt: true,
      },
    },
    resources: {
      where: { archivedAt: null },
      orderBy: [{ updatedAt: "desc" }, { title: "asc" }, { id: "asc" }],
      select: {
        id: true, topicId: true, title: true, type: true, url: true, citation: true,
        notes: true, attribution: true, studyStatus: true, createdAt: true, updatedAt: true,
      },
    },
  } });
  if (!row) throw missing();
  const { selfChecksJson, illustrations, resources, ...topic } = row;
  const checks = parseSelfChecksSafe(selfChecksJson);
  return {
    ...topic,
    selfChecks: checks.items,
    selfChecksInvalid: checks.invalid,
    illustrations: illustrations.map((item) => ({
      ...item,
      imageUrl: item.imageId ? `/api/images/${item.imageId}` : null,
      origin: BUILTIN_ILLUSTRATION_IDS.has(item.id) ? "BUILTIN" as const : "USER" as const,
    })),
    resources: resources.map((item) => ({
      ...item,
      origin: BUILTIN_RESOURCE_IDS.has(item.id) ? "BUILTIN" as const : "USER" as const,
    })),
    effectivelyArchived: !!(topic.archivedAt || topic.module.archivedAt),
  };
}

function slugFromTitle(title: string) {
  return title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 85).replace(/-+$/, "") || "materi";
}

export async function addModule(tx: Tx, input: z.infer<typeof moduleCreate>) {
  const proposed = input.slug ?? slugFromTitle(input.title);
  const taken = !input.slug && await tx.module.findUnique({ where: { slug: proposed }, select: { id: true } });
  const slug = taken ? proposed + "-" + randomUUID().slice(0, 8) : proposed;
  return tx.module.create({ data: { ...input, slug, sortOrder: input.sortOrder ?? 100 }, select: moduleSelect });
}

export async function editModule(tx: Tx, id: string, { archived, ...fields }: z.infer<typeof modulePatch>) {
  const row = await tx.module.findUnique({ where: { id }, select: moduleSelect });
  if (!row) throw missing();
  const archivedAt = archived === undefined ? undefined : archived ? row.archivedAt ?? new Date() : null;
  return tx.module.update({ where: { id }, data: { ...fields, archivedAt }, select: moduleSelect });
}

export async function addTopic(tx: Tx, input: z.infer<typeof topicCreate>) {
  const parent = await tx.module.findUnique({ where: { id: input.moduleId }, select: { archivedAt: true } });
  if (!parent) throw missing();
  if (parent.archivedAt) throw inactive();
  const proposed = input.slug ?? slugFromTitle(input.title);
  const taken = !input.slug && await tx.topic.findUnique({
    where: { moduleId_slug: { moduleId: input.moduleId, slug: proposed } }, select: { id: true },
  });
  const slug = taken ? proposed + "-" + randomUUID().slice(0, 8) : proposed;
  const { id } = await tx.topic.create({
    data: { ...input, slug, sortOrder: input.sortOrder ?? 100 }, select: { id: true },
  });
  return readTopic(tx, id);
}

export async function editTopic(tx: Tx, id: string, input: z.infer<typeof topicPatch>) {
  const { expectedVersion, archived, selfChecks, ...fields } = input;
  const current = await readTopic(tx, id);
  if (current.version !== expectedVersion) throw conflict();
  if (current.module.archivedAt || (current.archivedAt && archived !== false)) throw inactive();
  if ((fields.contentState ?? current.contentState) === "READY"
    && !(fields.bodyMarkdown ?? current.bodyMarkdown).trim()) {
    throw new HttpError(422, "EMPTY_LESSON", "Isi materi sebelum menandainya siap dibaca.");
  }
  const changes = Object.entries(fields).some(([key, value]) => current[key as keyof typeof fields] !== value)
    || (archived !== undefined && archived !== !!current.archivedAt)
    || (selfChecks !== undefined && JSON.stringify(selfChecks) !== JSON.stringify(current.selfChecks));
  if (!changes) return current;
  if (expectedVersion === 2_147_483_647) throw conflict();
  const result = await tx.topic.updateMany({
    where: { id, version: expectedVersion },
    data: { ...fields, archivedAt: archived === undefined ? undefined : archived ? current.archivedAt ?? new Date() : null,
      selfChecksJson: selfChecks === undefined ? undefined : JSON.stringify(selfChecks), version: { increment: 1 } },
  });
  if (!result.count) throw conflict();
  return readTopic(tx, id);
}

export async function requireActiveTopic(tx: Tx, id: string) {
  const topic = await tx.topic.findUnique({ where: { id }, select: {
    archivedAt: true, module: { select: { archivedAt: true } },
  } });
  if (!topic) throw missing();
  if (topic.archivedAt || topic.module.archivedAt) throw inactive();
}

export async function markOpened(tx: Tx, id: string) {
  await requireActiveTopic(tx, id);
  await tx.preference.updateMany({ where: { id: LOCAL_ID, OR: [
    { lastOpenedTopicId: null }, { lastOpenedTopicId: { not: id } },
  ] }, data: { lastOpenedTopicId: id } });
  return { topicId: id };
}

export async function listOutcomes(db: Tx, topicId: string) {
  const topic = await db.topic.findUnique({ where: { id: topicId }, select: {
    outcomes: { select: outcomeSelect, orderBy: [...order] },
  } });
  if (!topic) throw missing();
  return topic.outcomes;
}

export async function addOutcome(tx: Tx, topicId: string, input: z.infer<typeof outcomeCreate>) {
  await requireActiveTopic(tx, topicId);
  return tx.outcome.create({ data: { ...input, topicId, sortOrder: input.sortOrder ?? 100 }, select: outcomeSelect });
}

export async function editOutcome(tx: Tx, id: string, input: z.infer<typeof outcomePatch>) {
  const row = await tx.outcome.findUnique({ where: { id }, select: outcomeSelect });
  if (!row) throw missing();
  await requireActiveTopic(tx, row.topicId);
  if (Object.entries(input).every(([key, value]) => row[key as keyof typeof input] === value)) return row;
  return tx.outcome.update({ where: { id }, data: input, select: outcomeSelect });
}

export async function removeOutcome(tx: Tx, id: string) {
  const row = await tx.outcome.findUnique({ where: { id }, select: { topicId: true } });
  if (!row) throw missing();
  await requireActiveTopic(tx, row.topicId);
  await tx.outcome.delete({ where: { id }, select: { id: true } });
}
