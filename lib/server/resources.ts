import type { z } from "zod";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import { normalizeSafeExternalUrl } from "../markdown/policy.ts";
import type { ResourceOrigin, resourceCreate, resourcePatch } from "../schemas/capture.ts";
import { HttpError } from "./http.ts";
import { requireActiveTopic } from "./learning.ts";
import { assertMetadataQuota } from "./notes.ts";
import { BUILTIN_RESOURCE_IDS } from "./seed-data.ts";

type Tx = Prisma.TransactionClient;

const topicRefSelect = {
  id: true,
  title: true,
  slug: true,
  moduleId: true,
  archivedAt: true,
  module: { select: { archivedAt: true } },
};

const resourceSelect = {
  id: true,
  topicId: true,
  title: true,
  type: true,
  url: true,
  citation: true,
  notes: true,
  attribution: true,
  studyStatus: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
  topic: { select: topicRefSelect },
};

type RawResource = Prisma.ResourceGetPayload<{ select: typeof resourceSelect }>;

const missingResource = () => new HttpError(404, "NOT_FOUND", "Sumber belajar tidak ditemukan.");
const archivedResource = () => new HttpError(422, "ARCHIVED", "Pulihkan sumber belajar terlebih dahulu sebelum menyuntingnya.");

export function resourceOriginForId(id: string): ResourceOrigin {
  return BUILTIN_RESOURCE_IDS.has(id) ? "BUILTIN" : "USER";
}

export function formatResourceDto(row: RawResource) {
  return {
    id: row.id,
    topicId: row.topicId,
    title: row.title,
    type: row.type,
    url: row.url,
    citation: row.citation,
    notes: row.notes,
    attribution: row.attribution,
    studyStatus: row.studyStatus,
    origin: resourceOriginForId(row.id),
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

export async function listResources(
  db: PrismaClient,
  filters: {
    topicId?: string;
    scope?: "global" | "topic";
    type?: string;
    studyStatus?: string;
    origin?: ResourceOrigin;
    q?: string;
    includeArchived: boolean;
    limit: number;
    offset: number;
  },
) {
  const { topicId, scope, type, studyStatus, origin, q, includeArchived, limit, offset } = filters;
  const topicFilter: Prisma.ResourceWhereInput =
    topicId !== undefined
      ? { topicId }
      : scope === "global"
        ? { topicId: null }
        : scope === "topic"
          ? { topicId: { not: null } }
          : {};
  const where: Prisma.ResourceWhereInput = {
    ...(includeArchived ? {} : { archivedAt: null }),
    ...topicFilter,
    ...(type !== undefined ? { type } : {}),
    ...(studyStatus !== undefined ? { studyStatus } : {}),
  };
  const orderBy: Prisma.ResourceOrderByWithRelationInput[] = [
    { updatedAt: "desc" },
    { title: "asc" },
    { id: "asc" },
  ];

  if (q || origin) {
    const needle = q?.toLocaleLowerCase("id");
    const rows = await db.resource.findMany({ where, orderBy, select: resourceSelect });
    const filtered = rows.filter((row) => {
      if (origin && resourceOriginForId(row.id) !== origin) return false;
      if (needle) {
        return (
          row.title.toLocaleLowerCase("id").includes(needle)
          || (row.notes ?? "").toLocaleLowerCase("id").includes(needle)
          || (row.citation ?? "").toLocaleLowerCase("id").includes(needle)
          || (row.attribution ?? "").toLocaleLowerCase("id").includes(needle)
        );
      }
      return true;
    });
    return {
      data: filtered.slice(offset, offset + limit).map(formatResourceDto),
      meta: { limit, offset, total: filtered.length },
    };
  }

  const [rows, total] = await db.$transaction([
    db.resource.findMany({ where, select: resourceSelect, orderBy, skip: offset, take: limit }),
    db.resource.count({ where }),
  ]);
  return {
    data: rows.map(formatResourceDto),
    meta: { limit, offset, total },
  };
}

export async function readResource(db: Tx, id: string) {
  const row = await db.resource.findUnique({ where: { id }, select: resourceSelect });
  if (!row) throw missingResource();
  return formatResourceDto(row);
}

export async function addResource(tx: Tx, input: z.infer<typeof resourceCreate>) {
  if (input.topicId) {
    await requireActiveTopic(tx, input.topicId);
  }
  const normalizedUrl = input.url ? normalizeSafeExternalUrl(input.url) : null;
  if (input.url && !normalizedUrl) {
    throw new HttpError(422, "INVALID_URL", "Gunakan tautan http atau https yang valid tanpa kredensial.");
  }
  const citation = input.citation ?? null;
  if (!normalizedUrl && !citation) {
    throw new HttpError(422, "INVALID_INPUT", "Isi minimal salah satu dari tautan URL atau sitasi sumber.");
  }

  const addedBytes =
    Buffer.byteLength(input.title, "utf8")
    + Buffer.byteLength(input.notes ?? "", "utf8")
    + Buffer.byteLength(citation ?? "", "utf8");
  await assertMetadataQuota(tx, addedBytes);

  const created = await tx.resource.create({
    data: {
      title: input.title,
      type: input.type,
      url: normalizedUrl,
      citation,
      notes: input.notes ?? null,
      attribution: input.attribution ?? null,
      topicId: input.topicId ?? null,
      studyStatus: input.studyStatus ?? "SAVED",
    },
    select: resourceSelect,
  });
  return formatResourceDto(created);
}

export async function editResource(tx: Tx, id: string, input: z.infer<typeof resourcePatch>) {
  const { archived, ...fields } = input;
  const current = await tx.resource.findUnique({ where: { id }, select: resourceSelect });
  if (!current) throw missingResource();
  if (current.archivedAt && archived !== false) throw archivedResource();

  if (fields.topicId !== undefined && fields.topicId !== null && fields.topicId !== current.topicId) {
    await requireActiveTopic(tx, fields.topicId);
  }

  let nextUrl: string | null | undefined = undefined;
  if (fields.url !== undefined) {
    if (fields.url === null) {
      nextUrl = null;
    } else {
      const normalized = normalizeSafeExternalUrl(fields.url);
      if (!normalized) {
        throw new HttpError(422, "INVALID_URL", "Gunakan tautan http atau https yang valid tanpa kredensial.");
      }
      nextUrl = normalized;
    }
  }

  const effectiveUrl = nextUrl !== undefined ? nextUrl : current.url;
  const effectiveCitation = fields.citation !== undefined ? fields.citation : current.citation;
  if (!effectiveUrl && !effectiveCitation) {
    throw new HttpError(422, "INVALID_INPUT", "Isi minimal salah satu dari tautan URL atau sitasi sumber.");
  }

  const addedBytes =
    Math.max(0, Buffer.byteLength(fields.title ?? current.title, "utf8") - Buffer.byteLength(current.title, "utf8"))
    + Math.max(0, Buffer.byteLength(fields.notes ?? current.notes ?? "", "utf8") - Buffer.byteLength(current.notes ?? "", "utf8"))
    + Math.max(
      0,
      Buffer.byteLength(effectiveCitation ?? "", "utf8") - Buffer.byteLength(current.citation ?? "", "utf8"),
    );
  if (addedBytes > 0) await assertMetadataQuota(tx, addedBytes);

  const updated = await tx.resource.update({
    where: { id },
    data: {
      ...fields,
      url: nextUrl,
      archivedAt: archived === undefined ? undefined : archived ? current.archivedAt ?? new Date() : null,
    },
    select: resourceSelect,
  });
  return formatResourceDto(updated);
}

export async function archiveResource(tx: Tx, id: string) {
  const current = await tx.resource.findUnique({ where: { id }, select: { id: true, archivedAt: true } });
  if (!current) throw missingResource();
  if (current.archivedAt) return;
  await tx.resource.update({
    where: { id },
    data: { archivedAt: new Date() },
    select: { id: true },
  });
}
