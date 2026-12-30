import type { z } from "zod";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import { normalizeSafeExternalUrl } from "../markdown/policy.ts";
import type {
  illustrationImageFields,
  illustrationJsonCreate,
  illustrationPatch,
} from "../schemas/capture.ts";
import { HttpError } from "./http.ts";
import { inspectRasterImage, sanitizeOriginalFilename } from "./image-inspect.ts";
import { requireActiveTopic } from "./learning.ts";
import { BUILTIN_ILLUSTRATION_IDS } from "./seed-data.ts";

type Tx = Prisma.TransactionClient;

const order = [{ sortOrder: "asc" }, { id: "asc" }] as const;

const illustrationSelect = {
  id: true,
  topicId: true,
  title: true,
  alt: true,
  caption: true,
  kind: true,
  imageId: true,
  diagramKey: true,
  externalUrl: true,
  source: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
  image: {
    select: {
      id: true,
      originalName: true,
      mime: true,
      size: true,
      sha256: true,
      createdAt: true,
    },
  },
};

type RawIllustration = Prisma.IllustrationGetPayload<{ select: typeof illustrationSelect }>;

const missingTopic = () => new HttpError(404, "NOT_FOUND", "Topik tidak ditemukan.");
const missingIllustration = () => new HttpError(404, "NOT_FOUND", "Ilustrasi tidak ditemukan.");
const missingImage = () => new HttpError(404, "NOT_FOUND", "Gambar tidak ditemukan.");

export function formatIllustrationDto(row: RawIllustration) {
  return {
    id: row.id,
    topicId: row.topicId,
    title: row.title,
    alt: row.alt,
    caption: row.caption,
    kind: row.kind,
    diagramKey: row.diagramKey,
    imageId: row.imageId,
    imageUrl: row.imageId ? `/api/images/${row.imageId}` : null,
    image: row.image,
    externalUrl: row.externalUrl,
    source: row.source,
    sortOrder: row.sortOrder,
    origin: BUILTIN_ILLUSTRATION_IDS.has(row.id) ? "BUILTIN" : "USER",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listTopicIllustrations(db: Tx, topicId: string) {
  const topic = await db.topic.findUnique({ where: { id: topicId }, select: { id: true } });
  if (!topic) throw missingTopic();
  const rows = await db.illustration.findMany({
    where: { topicId },
    orderBy: [...order],
    select: illustrationSelect,
  });
  return rows.map(formatIllustrationDto);
}

export async function addJsonIllustration(
  tx: Tx,
  topicId: string,
  input: z.infer<typeof illustrationJsonCreate>,
) {
  await requireActiveTopic(tx, topicId);
  if (input.kind === "BUILTIN") {
    const created = await tx.illustration.create({
      data: {
        topicId,
        kind: "BUILTIN",
        diagramKey: input.diagramKey,
        imageId: null,
        externalUrl: null,
        title: input.title,
        alt: input.alt,
        caption: input.caption ?? null,
        source: input.source ?? null,
        sortOrder: input.sortOrder ?? 100,
      },
      select: illustrationSelect,
    });
    return formatIllustrationDto(created);
  }

  const normalizedUrl = normalizeSafeExternalUrl(input.externalUrl);
  if (!normalizedUrl) {
    throw new HttpError(422, "INVALID_URL", "Gunakan tautan http atau https yang valid tanpa kredensial.");
  }

  const created = await tx.illustration.create({
    data: {
      topicId,
      kind: "LINK",
      externalUrl: normalizedUrl,
      diagramKey: null,
      imageId: null,
      title: input.title,
      alt: input.alt,
      caption: input.caption ?? null,
      source: input.source ?? null,
      sortOrder: input.sortOrder ?? 100,
    },
    select: illustrationSelect,
  });
  return formatIllustrationDto(created);
}

export async function addImageIllustration(
  tx: Tx,
  topicId: string,
  fields: z.infer<typeof illustrationImageFields>,
  rawBytes: Uint8Array,
  rawFilename: string | null | undefined,
  limits: { maxImageBytes: number; maxTotalImageBytes: number },
) {
  await requireActiveTopic(tx, topicId);
  const inspected = inspectRasterImage(rawBytes, limits.maxImageBytes);

  const aggregate = await tx.image.aggregate({ _sum: { size: true } });
  const usedBytes = aggregate._sum.size ?? 0;
  if (usedBytes + inspected.size > limits.maxTotalImageBytes) {
    throw new HttpError(
      413,
      "IMAGE_QUOTA_EXCEEDED",
      "Kapasitas penyimpanan gambar kumulatif 32 MiB telah tercapai. Hapus ilustrasi gambar lama terlebih dahulu.",
    );
  }

  const image = await tx.image.create({
    data: {
      originalName: sanitizeOriginalFilename(rawFilename, inspected.mime),
      mime: inspected.mime,
      bytes: new Uint8Array(rawBytes),
      size: inspected.size,
      sha256: inspected.sha256,
    },
    select: { id: true },
  });

  const created = await tx.illustration.create({
    data: {
      topicId,
      kind: "IMAGE",
      imageId: image.id,
      diagramKey: null,
      externalUrl: null,
      title: fields.title,
      alt: fields.alt,
      caption: fields.caption ?? null,
      source: fields.source ?? null,
      sortOrder: fields.sortOrder ?? 100,
    },
    select: illustrationSelect,
  });

  return formatIllustrationDto(created);
}

export async function editIllustration(
  tx: Tx,
  id: string,
  input: z.infer<typeof illustrationPatch>,
) {
  const row = await tx.illustration.findUnique({ where: { id }, select: { id: true, topicId: true } });
  if (!row) throw missingIllustration();
  await requireActiveTopic(tx, row.topicId);
  const updated = await tx.illustration.update({
    where: { id },
    data: input,
    select: illustrationSelect,
  });
  return formatIllustrationDto(updated);
}

export async function removeIllustration(tx: Tx, id: string) {
  const row = await tx.illustration.findUnique({
    where: { id },
    select: { id: true, topicId: true, imageId: true },
  });
  if (!row) throw missingIllustration();
  await requireActiveTopic(tx, row.topicId);

  await tx.illustration.delete({ where: { id }, select: { id: true } });
  if (row.imageId) {
    const remaining = await tx.illustration.count({ where: { imageId: row.imageId } });
    if (remaining === 0) {
      await tx.image.delete({ where: { id: row.imageId }, select: { id: true } });
    }
  }
}

export async function readImageBinary(db: PrismaClient, id: string) {
  const row = await db.image.findUnique({
    where: { id },
    select: { id: true, mime: true, bytes: true, size: true, sha256: true },
  });
  if (!row) throw missingImage();
  return row;
}
