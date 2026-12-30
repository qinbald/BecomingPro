import type { z } from "zod";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import type { noteCreate, notePatch } from "../schemas/capture.ts";
import { HttpError } from "./http.ts";
import { requireActiveTopic } from "./learning.ts";

type Tx = Prisma.TransactionClient;

const MAX_VERSION = 2_147_483_647;
const MAX_METADATA_BYTES = 12 * 1024 * 1024;

const topicRefSelect = {
  id: true,
  title: true,
  slug: true,
  moduleId: true,
  archivedAt: true,
  module: { select: { archivedAt: true } },
};

const noteSelect = {
  id: true,
  topicId: true,
  title: true,
  bodyMarkdown: true,
  kind: true,
  tagText: true,
  pinned: true,
  version: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
  topic: { select: topicRefSelect },
};

type RawNote = Prisma.NoteGetPayload<{ select: typeof noteSelect }>;

const missingNote = () => new HttpError(404, "NOT_FOUND", "Catatan tidak ditemukan.");
const archivedNote = () => new HttpError(422, "ARCHIVED", "Pulihkan catatan terlebih dahulu sebelum menyuntingnya.");
const noteConflict = () => new HttpError(
  409,
  "VERSION_CONFLICT",
  "Catatan telah berubah. Muat versi terbaru atau salin draf Anda.",
);

export function formatNoteDto(row: RawNote) {
  return {
    id: row.id,
    topicId: row.topicId,
    title: row.title,
    bodyMarkdown: row.bodyMarkdown,
    kind: row.kind,
    tagText: row.tagText,
    pinned: row.pinned,
    version: row.version,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    topic: row.topic
      ? {
          id: row.topic.id,
          title: row.topic.title,
          slug: row.topic.slug,
          moduleId: row.topic.moduleId,
          effectivelyArchived: Boolean(row.topic.archivedAt || row.topic.module.archivedAt),
        }
      : null,
  };
}

export async function assertMetadataQuota(tx: Tx, additionalBytes = 0) {
  const [usage] = await tx.$queryRaw<{ total: bigint | number }[]>`
    SELECT
      COALESCE((SELECT SUM(length(CAST("bodyMarkdown" AS BLOB)) + length(CAST("title" AS BLOB)) + length(CAST("summary" AS BLOB))) FROM "Topic"), 0)
      + COALESCE((SELECT SUM(length(CAST("bodyMarkdown" AS BLOB)) + length(CAST("title" AS BLOB))) FROM "Note"), 0)
      + COALESCE((SELECT SUM(length(CAST("title" AS BLOB)) + COALESCE(length(CAST("notes" AS BLOB)), 0) + COALESCE(length(CAST("citation" AS BLOB)), 0)) FROM "Resource"), 0)
      AS total
  `;
  if (Number(usage?.total ?? 0) + additionalBytes > MAX_METADATA_BYTES) {
    throw new HttpError(
      413,
      "METADATA_QUOTA_EXCEEDED",
      "Kapasitas metadata teks melebihi batas aman 12 MiB. Ekspor cadangan atau ringkas catatan sebelum menambah data.",
    );
  }
}

export async function listNotes(
  db: PrismaClient,
  filters: {
    topicId?: string;
    kind?: string;
    pinned?: boolean;
    tag?: string;
    q?: string;
    includeArchived: boolean;
    limit: number;
    offset: number;
  },
) {
  const { topicId, kind, pinned, tag, q, includeArchived, limit, offset } = filters;
  const where: Prisma.NoteWhereInput = {
    ...(includeArchived ? {} : { archivedAt: null }),
    ...(topicId !== undefined ? { topicId } : {}),
    ...(kind !== undefined ? { kind } : {}),
    ...(pinned !== undefined ? { pinned } : {}),
  };
  const orderBy: Prisma.NoteOrderByWithRelationInput[] = [
    { pinned: "desc" },
    { updatedAt: "desc" },
    { id: "asc" },
  ];

  if (q || tag) {
    const qNeedle = q?.toLocaleLowerCase("id");
    const tagNeedle = tag?.toLocaleLowerCase("id");
    const rows = await db.note.findMany({ where, orderBy, select: noteSelect });
    const filtered = rows.filter((row) => {
      if (tagNeedle && !(row.tagText ?? "").toLocaleLowerCase("id").includes(tagNeedle)) {
        return false;
      }
      if (qNeedle) {
        return (
          row.title.toLocaleLowerCase("id").includes(qNeedle)
          || row.bodyMarkdown.toLocaleLowerCase("id").includes(qNeedle)
          || (row.tagText ?? "").toLocaleLowerCase("id").includes(qNeedle)
        );
      }
      return true;
    });
    return {
      data: filtered.slice(offset, offset + limit).map(formatNoteDto),
      meta: { limit, offset, total: filtered.length },
    };
  }

  const [rows, total] = await db.$transaction([
    db.note.findMany({ where, select: noteSelect, orderBy, skip: offset, take: limit }),
    db.note.count({ where }),
  ]);
  return {
    data: rows.map(formatNoteDto),
    meta: { limit, offset, total },
  };
}

export async function readNote(db: Tx, id: string) {
  const row = await db.note.findUnique({ where: { id }, select: noteSelect });
  if (!row) throw missingNote();
  return formatNoteDto(row);
}

export async function addNote(tx: Tx, input: z.infer<typeof noteCreate>) {
  if (input.topicId) {
    await requireActiveTopic(tx, input.topicId);
  }
  const bodyMarkdown = input.bodyMarkdown ?? "";
  await assertMetadataQuota(tx, Buffer.byteLength(input.title, "utf8") + Buffer.byteLength(bodyMarkdown, "utf8"));
  const created = await tx.note.create({
    data: {
      title: input.title,
      bodyMarkdown,
      kind: input.kind ?? "GENERAL",
      tagText: input.tagText ?? null,
      topicId: input.topicId ?? null,
      pinned: input.pinned ?? false,
    },
    select: noteSelect,
  });
  return formatNoteDto(created);
}

export async function editNote(tx: Tx, id: string, input: z.infer<typeof notePatch>) {
  const { expectedVersion, archived, ...fields } = input;
  const current = await tx.note.findUnique({ where: { id }, select: noteSelect });
  if (!current) throw missingNote();
  if (current.version !== expectedVersion) throw noteConflict();
  if (current.archivedAt && archived !== false) throw archivedNote();

  if (fields.topicId !== undefined && fields.topicId !== null && fields.topicId !== current.topicId) {
    await requireActiveTopic(tx, fields.topicId);
  }

  const changes =
    (fields.title !== undefined && fields.title !== current.title)
    || (fields.bodyMarkdown !== undefined && fields.bodyMarkdown !== current.bodyMarkdown)
    || (fields.kind !== undefined && fields.kind !== current.kind)
    || (fields.tagText !== undefined && fields.tagText !== current.tagText)
    || (fields.topicId !== undefined && fields.topicId !== current.topicId)
    || (fields.pinned !== undefined && fields.pinned !== current.pinned)
    || (archived !== undefined && archived !== Boolean(current.archivedAt));

  if (!changes) return formatNoteDto(current);
  if (expectedVersion === MAX_VERSION) throw noteConflict();

  const addedBytes =
    Math.max(0, Buffer.byteLength(fields.title ?? current.title, "utf8") - Buffer.byteLength(current.title, "utf8"))
    + Math.max(
      0,
      Buffer.byteLength(fields.bodyMarkdown ?? current.bodyMarkdown, "utf8")
        - Buffer.byteLength(current.bodyMarkdown, "utf8"),
    );
  if (addedBytes > 0) await assertMetadataQuota(tx, addedBytes);

  const result = await tx.note.updateMany({
    where: { id, version: expectedVersion },
    data: {
      ...fields,
      archivedAt: archived === undefined ? undefined : archived ? current.archivedAt ?? new Date() : null,
      version: { increment: 1 },
    },
  });
  if (!result.count) throw noteConflict();
  return readNote(tx, id);
}

export async function archiveNote(tx: Tx, id: string, expectedVersion?: number) {
  const current = await tx.note.findUnique({ where: { id }, select: { id: true, version: true, archivedAt: true } });
  if (!current) throw missingNote();
  if (expectedVersion !== undefined && current.version !== expectedVersion) throw noteConflict();
  if (current.archivedAt) return;
  if (current.version === MAX_VERSION) throw noteConflict();

  const result = await tx.note.updateMany({
    where: { id, version: current.version },
    data: { archivedAt: new Date(), version: { increment: 1 } },
  });
  if (!result.count) throw noteConflict();
}

export async function exportNoteMarkdown(db: PrismaClient, id: string) {
  const note = await readNote(db, id);
  const lines = [
    `# ${note.title}`,
    "",
    `- **Tipe:** ${note.kind === "PRACTICE" ? "Latihan (PRACTICE)" : "Umum (GENERAL)"}`,
    ...(note.topic ? [`- **Topik:** ${note.topic.title}${note.topic.effectivelyArchived ? " (terarsip)" : ""}`] : []),
    ...(note.tagText ? [`- **Tag:** ${note.tagText}`] : []),
    `- **Diperbarui (UTC):** ${note.updatedAt.toISOString()}`,
    ...(note.archivedAt ? [`- **Diarsipkan (UTC):** ${note.archivedAt.toISOString()}`] : []),
    "",
    "---",
    "",
    note.bodyMarkdown,
    "",
  ];
  const markdown = lines.join("\n");
  const bytes = new Uint8Array(Buffer.from(markdown, "utf8"));
  return {
    filename: `netpath-catatan-${note.id.slice(0, 8)}.md`,
    markdown,
    bytes,
  };
}
