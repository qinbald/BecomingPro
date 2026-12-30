import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, open, readFile, realpath, rename, unlink } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import {
  BACKUP_FORMAT,
  backupEnvelopeHeaderSchema,
  backupSnapshotSchema,
  isCanonicalBase64,
  MAX_METADATA_BYTES,
  RESTORE_CONFIRMATION_PHRASE,
  SUPPORTED_BACKUP_SCHEMA_VERSION,
  type BackupCounts,
  type BackupData,
  type BackupSnapshot,
} from "../schemas/backup.ts";
import { DATA_SCHEMA_VERSION, LOCAL_ID, WorkspaceNotReadyError } from "./db.ts";
import { HttpError } from "./http.ts";
import { inspectRasterImage } from "./image-inspect.ts";
import { withWriteGate } from "./mutation-gate.ts";

export type BackupLimits = {
  maxImageBytes: number;
  maxTotalImageBytes: number;
  maxMetadataBytes: number;
  maxBackupBytes: number;
};

export const DEFAULT_BACKUP_LIMITS: BackupLimits = {
  maxImageBytes: 5 * 1024 * 1024,
  maxTotalImageBytes: 32 * 1024 * 1024,
  maxMetadataBytes: MAX_METADATA_BYTES,
  maxBackupBytes: 64 * 1024 * 1024,
};

export type RecoveryRecord = {
  filename: string;
  sha256: string;
  bytes: number;
};

export type ValidatedSnapshot = {
  snapshot: BackupSnapshot;
  decodedImages: Map<string, Uint8Array<ArrayBuffer>>;
  incomingDigest: string;
  counts: BackupCounts;
  totalImageBytes: number;
  metadataBytes: number;
  snapshotBytes: number;
};

const SHA256_RE = /^[0-9a-f]{64}$/;

function sha256Bytes(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function sha256Utf8(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function byIdAsc<T extends { id: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

function toIso(date: Date): string {
  return date.toISOString();
}

function toIsoNullable(date: Date | null): string | null {
  return date ? date.toISOString() : null;
}

export function compactUtcStamp(date: Date): string {
  const iso = date.toISOString();
  return (
    iso.slice(0, 4) + iso.slice(5, 7) + iso.slice(8, 10)
    + "-" + iso.slice(11, 13) + iso.slice(14, 16) + iso.slice(17, 19) + "Z"
  );
}

export function computeCounts(data: BackupData): BackupCounts {
  return {
    modules: data.modules.length,
    topics: data.topics.length,
    outcomes: data.outcomes.length,
    notes: data.notes.length,
    resources: data.resources.length,
    illustrations: data.illustrations.length,
    images: data.images.length,
  };
}

/**
 * Produces a deterministic canonical JSON representation of the logical state
 * (excluding volatile export timestamp and workspaceEpoch, sorting every collection
 * by ID, and referencing images via their verified SHA-256 + metadata).
 * Used identically for preview and restore current-state digests.
 */
export function canonicalLogicalStateJson(data: BackupData): string {
  const canonical = {
    modules: byIdAsc(data.modules).map((m) => ({
      id: m.id,
      title: m.title,
      slug: m.slug,
      summary: m.summary,
      sortOrder: m.sortOrder,
      archivedAt: m.archivedAt,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    })),
    topics: byIdAsc(data.topics).map((t) => ({
      id: t.id,
      moduleId: t.moduleId,
      title: t.title,
      slug: t.slug,
      summary: t.summary,
      bodyMarkdown: t.bodyMarkdown,
      contentState: t.contentState,
      status: t.status,
      prerequisiteText: t.prerequisiteText,
      sortOrder: t.sortOrder,
      bookmarked: t.bookmarked,
      selfChecksJson: t.selfChecksJson,
      version: t.version,
      archivedAt: t.archivedAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    })),
    outcomes: byIdAsc(data.outcomes).map((o) => ({
      id: o.id,
      topicId: o.topicId,
      text: o.text,
      checked: o.checked,
      sortOrder: o.sortOrder,
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    })),
    notes: byIdAsc(data.notes).map((n) => ({
      id: n.id,
      topicId: n.topicId,
      title: n.title,
      bodyMarkdown: n.bodyMarkdown,
      kind: n.kind,
      tagText: n.tagText,
      pinned: n.pinned,
      version: n.version,
      archivedAt: n.archivedAt,
      createdAt: n.createdAt,
      updatedAt: n.updatedAt,
    })),
    resources: byIdAsc(data.resources).map((r) => ({
      id: r.id,
      topicId: r.topicId,
      title: r.title,
      type: r.type,
      url: r.url,
      citation: r.citation,
      notes: r.notes,
      attribution: r.attribution,
      studyStatus: r.studyStatus,
      archivedAt: r.archivedAt,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
    illustrations: byIdAsc(data.illustrations).map((il) => ({
      id: il.id,
      topicId: il.topicId,
      title: il.title,
      alt: il.alt,
      caption: il.caption,
      kind: il.kind,
      imageId: il.imageId,
      diagramKey: il.diagramKey,
      externalUrl: il.externalUrl,
      source: il.source,
      sortOrder: il.sortOrder,
      createdAt: il.createdAt,
      updatedAt: il.updatedAt,
    })),
    images: byIdAsc(data.images).map((img) => ({
      id: img.id,
      originalName: img.originalName,
      mime: img.mime,
      size: img.size,
      sha256: img.sha256,
      createdAt: img.createdAt,
    })),
    preference: {
      id: data.preference.id,
      theme: data.preference.theme,
      timezone: data.preference.timezone,
      lastOpenedTopicId: data.preference.lastOpenedTopicId,
      updatedAt: data.preference.updatedAt,
    },
    appMeta: {
      id: data.appMeta.id,
      seedVersion: data.appMeta.seedVersion,
      dataSchemaVersion: data.appMeta.dataSchemaVersion,
      updatedAt: data.appMeta.updatedAt,
    },
  };
  return JSON.stringify(canonical);
}

export function computeLogicalStateDigest(data: BackupData): string {
  return sha256Utf8(canonicalLogicalStateJson(data));
}

export function computeNonBinaryMetadataBytes(snapshot: BackupSnapshot): number {
  const withoutBase64 = {
    format: snapshot.format,
    schemaVersion: snapshot.schemaVersion,
    createdAt: snapshot.createdAt,
    data: {
      ...snapshot.data,
      images: snapshot.data.images.map((img) => ({
        id: img.id,
        originalName: img.originalName,
        mime: img.mime,
        size: img.size,
        sha256: img.sha256,
        createdAt: img.createdAt,
      })),
    },
  };
  return Buffer.byteLength(JSON.stringify(withoutBase64), "utf8");
}

export function serializeSnapshotCanonical(data: BackupData, createdAt = new Date()): {
  json: string;
  bytes: Uint8Array;
  digest: string;
  metadataBytes: number;
  imageBytes: number;
  counts: BackupCounts;
} {
  const snapshot: BackupSnapshot = {
    format: BACKUP_FORMAT,
    schemaVersion: SUPPORTED_BACKUP_SCHEMA_VERSION,
    createdAt: toIso(createdAt),
    data: {
      modules: byIdAsc(data.modules).map((m) => ({
        id: m.id,
        title: m.title,
        slug: m.slug,
        summary: m.summary,
        sortOrder: m.sortOrder,
        archivedAt: m.archivedAt,
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
      })),
      topics: byIdAsc(data.topics).map((t) => ({
        id: t.id,
        moduleId: t.moduleId,
        title: t.title,
        slug: t.slug,
        summary: t.summary,
        bodyMarkdown: t.bodyMarkdown,
        contentState: t.contentState,
        status: t.status,
        prerequisiteText: t.prerequisiteText,
        sortOrder: t.sortOrder,
        bookmarked: t.bookmarked,
        selfChecksJson: t.selfChecksJson,
        version: t.version,
        archivedAt: t.archivedAt,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      })),
      outcomes: byIdAsc(data.outcomes).map((o) => ({
        id: o.id,
        topicId: o.topicId,
        text: o.text,
        checked: o.checked,
        sortOrder: o.sortOrder,
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
      })),
      notes: byIdAsc(data.notes).map((n) => ({
        id: n.id,
        topicId: n.topicId,
        title: n.title,
        bodyMarkdown: n.bodyMarkdown,
        kind: n.kind,
        tagText: n.tagText,
        pinned: n.pinned,
        version: n.version,
        archivedAt: n.archivedAt,
        createdAt: n.createdAt,
        updatedAt: n.updatedAt,
      })),
      resources: byIdAsc(data.resources).map((r) => ({
        id: r.id,
        topicId: r.topicId,
        title: r.title,
        type: r.type,
        url: r.url,
        citation: r.citation,
        notes: r.notes,
        attribution: r.attribution,
        studyStatus: r.studyStatus,
        archivedAt: r.archivedAt,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
      illustrations: byIdAsc(data.illustrations).map((il) => ({
        id: il.id,
        topicId: il.topicId,
        title: il.title,
        alt: il.alt,
        caption: il.caption,
        kind: il.kind,
        imageId: il.imageId,
        diagramKey: il.diagramKey,
        externalUrl: il.externalUrl,
        source: il.source,
        sortOrder: il.sortOrder,
        createdAt: il.createdAt,
        updatedAt: il.updatedAt,
      })),
      images: byIdAsc(data.images).map((img) => ({
        id: img.id,
        originalName: img.originalName,
        mime: img.mime,
        size: img.size,
        sha256: img.sha256,
        bytesBase64: img.bytesBase64,
        createdAt: img.createdAt,
      })),
      preference: {
        id: "local",
        theme: data.preference.theme,
        timezone: data.preference.timezone,
        lastOpenedTopicId: data.preference.lastOpenedTopicId,
        updatedAt: data.preference.updatedAt,
      },
      appMeta: {
        id: "local",
        seedVersion: data.appMeta.seedVersion,
        dataSchemaVersion: SUPPORTED_BACKUP_SCHEMA_VERSION,
        updatedAt: data.appMeta.updatedAt,
      },
    },
  };

  const json = JSON.stringify(snapshot);
  const bytes = new Uint8Array(Buffer.from(json, "utf8"));
  const imageBytes = snapshot.data.images.reduce((sum, img) => sum + img.size, 0);
  const metadataBytes = computeNonBinaryMetadataBytes(snapshot);
  return {
    json,
    bytes,
    digest: sha256Bytes(bytes),
    metadataBytes,
    imageBytes,
    counts: computeCounts(snapshot.data),
  };
}

function assertUniqueStrings(values: readonly string[], label: string) {
  const seen = new Set<string>();
  for (const val of values) {
    if (seen.has(val)) {
      throw new HttpError(422, "DUPLICATE_IDENTIFIER", `Snapshot mengandung duplikasi ${label}: ${val}.`);
    }
    seen.add(val);
  }
}

export function validateSnapshotBytes(
  rawBytes: Uint8Array,
  rawText: string,
  limits: BackupLimits = DEFAULT_BACKUP_LIMITS,
): ValidatedSnapshot {
  if (rawBytes.byteLength === 0) {
    throw new HttpError(400, "INVALID_JSON", "Berkas snapshot kosong.");
  }
  if (rawBytes.byteLength > limits.maxBackupBytes) {
    throw new HttpError(413, "SNAPSHOT_TOO_LARGE", "Ukuran snapshot melebihi batas maksimal 64 MiB.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new HttpError(400, "INVALID_JSON", "Berkas snapshot bukan JSON UTF-8 yang valid.");
  }

  const envelope = backupEnvelopeHeaderSchema.safeParse(parsedJson);
  if (!envelope.success) {
    throw new HttpError(
      422,
      "INVALID_SNAPSHOT",
      "Format amplop snapshot tidak valid. Pastikan berkas berasal dari ekspor NetPath Practical.",
    );
  }
  if (envelope.data.schemaVersion !== SUPPORTED_BACKUP_SCHEMA_VERSION) {
    throw new HttpError(
      422,
      "UNSUPPORTED_SCHEMA_VERSION",
      `Versi skema snapshot (${envelope.data.schemaVersion}) tidak didukung oleh aplikasi ini (didukung: versi ${SUPPORTED_BACKUP_SCHEMA_VERSION}).`,
    );
  }

  const full = backupSnapshotSchema.safeParse(parsedJson);
  if (!full.success) {
    const firstIssue = full.error.issues[0];
    const path = firstIssue?.path.join(".") || "root";
    throw new HttpError(
      422,
      "INVALID_SNAPSHOT",
      `Struktur atau nilai data snapshot tidak valid pada bagian ${path}.`,
    );
  }

  const snapshot = full.data;
  const { modules, topics, outcomes, notes, resources, illustrations, images, preference } = snapshot.data;

  // Uniqueness checks
  assertUniqueStrings(modules.map((m) => m.id), "UUID modul");
  assertUniqueStrings(modules.map((m) => m.slug), "slug modul");
  assertUniqueStrings(topics.map((t) => t.id), "UUID topik");
  assertUniqueStrings(topics.map((t) => `${t.moduleId}/${t.slug}`), "slug topik dalam modul");
  assertUniqueStrings(outcomes.map((o) => o.id), "UUID outcome");
  assertUniqueStrings(notes.map((n) => n.id), "UUID catatan");
  assertUniqueStrings(resources.map((r) => r.id), "UUID sumber belajar");
  assertUniqueStrings(illustrations.map((il) => il.id), "UUID ilustrasi");
  assertUniqueStrings(images.map((img) => img.id), "UUID gambar");

  // Referential integrity checks
  const moduleIds = new Set(modules.map((m) => m.id));
  const topicIds = new Set(topics.map((t) => t.id));
  const imageIds = new Set(images.map((img) => img.id));

  for (const topic of topics) {
    if (!moduleIds.has(topic.moduleId)) {
      throw new HttpError(422, "DANGLING_REFERENCE", `Topik ${topic.id} merujuk ke modul yang tidak ada.`);
    }
  }
  for (const outcome of outcomes) {
    if (!topicIds.has(outcome.topicId)) {
      throw new HttpError(422, "DANGLING_REFERENCE", `Outcome ${outcome.id} merujuk ke topik yang tidak ada.`);
    }
  }
  for (const note of notes) {
    if (note.topicId !== null && !topicIds.has(note.topicId)) {
      throw new HttpError(422, "DANGLING_REFERENCE", `Catatan ${note.id} merujuk ke topik yang tidak ada.`);
    }
  }
  for (const resource of resources) {
    if (resource.topicId !== null && !topicIds.has(resource.topicId)) {
      throw new HttpError(422, "DANGLING_REFERENCE", `Sumber belajar ${resource.id} merujuk ke topik yang tidak ada.`);
    }
  }
  for (const illustration of illustrations) {
    if (!topicIds.has(illustration.topicId)) {
      throw new HttpError(422, "DANGLING_REFERENCE", `Ilustrasi ${illustration.id} merujuk ke topik yang tidak ada.`);
    }
    if (illustration.imageId !== null && !imageIds.has(illustration.imageId)) {
      throw new HttpError(422, "DANGLING_REFERENCE", `Ilustrasi ${illustration.id} merujuk ke gambar yang tidak ada.`);
    }
  }
  if (preference.lastOpenedTopicId !== null && !topicIds.has(preference.lastOpenedTopicId)) {
    throw new HttpError(422, "DANGLING_REFERENCE", "Preferensi topik terakhir dibuka merujuk ke topik yang tidak ada.");
  }

  // Metadata UTF-8 budget check (non-binary)
  const metadataBytes = computeNonBinaryMetadataBytes(snapshot);
  if (metadataBytes > limits.maxMetadataBytes) {
    throw new HttpError(
      413,
      "METADATA_QUOTA_EXCEEDED",
      "Ukuran metadata non-biner snapshot melampaui batas maksimal 12 MiB.",
    );
  }

  // Canonical Base64, binary raster signature, dimension, MIME, SHA-256, and cumulative quota checks
  const decodedImages = new Map<string, Uint8Array<ArrayBuffer>>();
  let totalImageBytes = 0;

  for (const img of images) {
    if (!isCanonicalBase64(img.bytesBase64)) {
      throw new HttpError(422, "INVALID_BASE64", `Payload base64 pada gambar ${img.id} tidak kanonis atau rusak.`);
    }
    const rawBuf = Buffer.from(img.bytesBase64, "base64");
    if (rawBuf.byteLength !== img.size) {
      throw new HttpError(422, "IMAGE_SIZE_MISMATCH", `Ukuran byte gambar ${img.id} tidak sesuai metadata.`);
    }
    const bytes = new Uint8Array(rawBuf);
    const inspected = inspectRasterImage(bytes, limits.maxImageBytes);
    if (inspected.mime !== img.mime) {
      throw new HttpError(422, "IMAGE_MIME_MISMATCH", `MIME gambar ${img.id} tidak cocok dengan signature berkas.`);
    }
    if (inspected.sha256 !== img.sha256) {
      throw new HttpError(422, "IMAGE_CHECKSUM_MISMATCH", `Checksum SHA-256 gambar ${img.id} tidak cocok.`);
    }
    totalImageBytes += inspected.size;
    if (totalImageBytes > limits.maxTotalImageBytes) {
      throw new HttpError(
        413,
        "IMAGE_QUOTA_EXCEEDED",
        "Total ukuran gambar pada snapshot melampaui batas kumulatif 32 MiB.",
      );
    }
    decodedImages.set(img.id, bytes);
  }

  return {
    snapshot,
    decodedImages,
    incomingDigest: sha256Bytes(rawBytes),
    counts: computeCounts(snapshot.data),
    totalImageBytes,
    metadataBytes,
    snapshotBytes: rawBytes.byteLength,
  };
}

export async function readBackupData(
  db: Prisma.TransactionClient,
  includeImageBytes: boolean,
): Promise<{ data: BackupData; workspaceEpoch: string }> {
  const [modules, topics, outcomes, notes, resources, illustrations, images, preference, appMeta] =
    await Promise.all([
      db.module.findMany({ orderBy: { id: "asc" } }),
      db.topic.findMany({ orderBy: { id: "asc" } }),
      db.outcome.findMany({ orderBy: { id: "asc" } }),
      db.note.findMany({ orderBy: { id: "asc" } }),
      db.resource.findMany({ orderBy: { id: "asc" } }),
      db.illustration.findMany({ orderBy: { id: "asc" } }),
      includeImageBytes
        ? db.image.findMany({ orderBy: { id: "asc" } })
        : db.image.findMany({
            orderBy: { id: "asc" },
            select: { id: true, originalName: true, mime: true, size: true, sha256: true, createdAt: true },
          }),
      db.preference.findUnique({ where: { id: LOCAL_ID } }),
      db.appMeta.findUnique({ where: { id: LOCAL_ID } }),
    ]);

  if (!preference || !appMeta || appMeta.dataSchemaVersion !== DATA_SCHEMA_VERSION) {
    throw new WorkspaceNotReadyError();
  }

  const data: BackupData = {
    modules: modules.map((m) => ({
      id: m.id,
      title: m.title,
      slug: m.slug,
      summary: m.summary,
      sortOrder: m.sortOrder,
      archivedAt: toIsoNullable(m.archivedAt),
      createdAt: toIso(m.createdAt),
      updatedAt: toIso(m.updatedAt),
    })),
    topics: topics.map((t) => ({
      id: t.id,
      moduleId: t.moduleId,
      title: t.title,
      slug: t.slug,
      summary: t.summary,
      bodyMarkdown: t.bodyMarkdown,
      contentState: t.contentState as "OUTLINE" | "READY",
      status: t.status as "NOT_STARTED" | "IN_PROGRESS" | "UNDERSTOOD" | "REVIEW",
      prerequisiteText: t.prerequisiteText,
      sortOrder: t.sortOrder,
      bookmarked: t.bookmarked,
      selfChecksJson: t.selfChecksJson,
      version: t.version,
      archivedAt: toIsoNullable(t.archivedAt),
      createdAt: toIso(t.createdAt),
      updatedAt: toIso(t.updatedAt),
    })),
    outcomes: outcomes.map((o) => ({
      id: o.id,
      topicId: o.topicId,
      text: o.text,
      checked: o.checked,
      sortOrder: o.sortOrder,
      createdAt: toIso(o.createdAt),
      updatedAt: toIso(o.updatedAt),
    })),
    notes: notes.map((n) => ({
      id: n.id,
      topicId: n.topicId,
      title: n.title,
      bodyMarkdown: n.bodyMarkdown,
      kind: n.kind as "GENERAL" | "PRACTICE",
      tagText: n.tagText,
      pinned: n.pinned,
      version: n.version,
      archivedAt: toIsoNullable(n.archivedAt),
      createdAt: toIso(n.createdAt),
      updatedAt: toIso(n.updatedAt),
    })),
    resources: resources.map((r) => ({
      id: r.id,
      topicId: r.topicId,
      title: r.title,
      type: r.type as BackupData["resources"][number]["type"],
      url: r.url,
      citation: r.citation,
      notes: r.notes,
      attribution: r.attribution,
      studyStatus: r.studyStatus as "SAVED" | "READ",
      archivedAt: toIsoNullable(r.archivedAt),
      createdAt: toIso(r.createdAt),
      updatedAt: toIso(r.updatedAt),
    })),
    illustrations: illustrations.map((il) => ({
      id: il.id,
      topicId: il.topicId,
      title: il.title,
      alt: il.alt,
      caption: il.caption,
      kind: il.kind as "BUILTIN" | "IMAGE" | "LINK",
      imageId: il.imageId,
      diagramKey: il.diagramKey as BackupData["illustrations"][number]["diagramKey"],
      externalUrl: il.externalUrl,
      source: il.source,
      sortOrder: il.sortOrder,
      createdAt: toIso(il.createdAt),
      updatedAt: toIso(il.updatedAt),
    })),
    images: images.map((img) => ({
      id: img.id,
      originalName: img.originalName,
      mime: img.mime as "image/png" | "image/jpeg" | "image/webp",
      size: img.size,
      sha256: img.sha256,
      bytesBase64: "bytes" in img && img.bytes instanceof Uint8Array ? Buffer.from(img.bytes).toString("base64") : "",
      createdAt: toIso(img.createdAt),
    })),
    preference: {
      id: "local",
      theme: preference.theme as "light" | "dark" | "system",
      timezone: preference.timezone,
      lastOpenedTopicId: preference.lastOpenedTopicId,
      updatedAt: toIso(preference.updatedAt),
    },
    appMeta: {
      id: "local",
      seedVersion: appMeta.seedVersion,
      dataSchemaVersion: SUPPORTED_BACKUP_SCHEMA_VERSION,
      updatedAt: toIso(appMeta.updatedAt),
    },
  };

  return { data, workspaceEpoch: appMeta.workspaceEpoch };
}

function readCurrentBackupData(db: PrismaClient, includeImageBytes: boolean) {
  return db.$transaction((tx) => readBackupData(tx, includeImageBytes));
}

export async function exportWorkspaceBackup(
  db: PrismaClient,
  limits: BackupLimits = DEFAULT_BACKUP_LIMITS,
) {
  const { data } = await readCurrentBackupData(db, true);
  const now = new Date();
  const serialized = serializeSnapshotCanonical(data, now);

  if (serialized.imageBytes > limits.maxTotalImageBytes) {
    throw new HttpError(413, "IMAGE_QUOTA_EXCEEDED", "Total ukuran gambar melampaui batas ekspor 32 MiB.");
  }
  if (serialized.metadataBytes > limits.maxMetadataBytes) {
    throw new HttpError(413, "METADATA_QUOTA_EXCEEDED", "Ukuran metadata non-biner melampaui batas ekspor 12 MiB.");
  }
  if (serialized.bytes.byteLength > limits.maxBackupBytes) {
    throw new HttpError(413, "SNAPSHOT_TOO_LARGE", "Ukuran file ekspor melampaui batas maksimal 64 MiB.");
  }

  return {
    filename: `netpath-backup-${compactUtcStamp(now)}.json`,
    bytes: serialized.bytes,
    digest: serialized.digest,
    counts: serialized.counts,
    imageBytes: serialized.imageBytes,
    metadataBytes: serialized.metadataBytes,
  };
}

export async function previewWorkspaceBackup(
  db: PrismaClient,
  rawBytes: Uint8Array,
  rawText: string,
  epoch: string,
  limits: BackupLimits = DEFAULT_BACKUP_LIMITS,
) {
  const validated = validateSnapshotBytes(rawBytes, rawText, limits);
  const currentState = await readCurrentBackupData(db, false);
  if (currentState.workspaceEpoch !== epoch) {
    throw new HttpError(409, "WORKSPACE_RELOADED", "Ruang kerja telah berubah. Muat ulang halaman.");
  }

  const currentCounts = computeCounts(currentState.data);
  const currentImageBytes = currentState.data.images.reduce((sum, img) => sum + img.size, 0);
  const currentDigest = computeLogicalStateDigest(currentState.data);

  const warnings: string[] = [
    "Pemulihan bersifat ganti seluruh data (replace-only). Seluruh data saat ini akan digantikan oleh isi snapshot.",
    "Simpan atau salin draf catatan/materi yang belum tersimpan sebelum melanjutkan pemulihan.",
  ];
  if (validated.counts.notes < currentCounts.notes) {
    warnings.push(`Jumlah catatan berkurang dari ${currentCounts.notes} menjadi ${validated.counts.notes}.`);
  }
  if (validated.counts.topics < currentCounts.topics) {
    warnings.push(`Jumlah topik berkurang dari ${currentCounts.topics} menjadi ${validated.counts.topics}.`);
  }
  if (validated.snapshot.data.appMeta.seedVersion !== currentState.data.appMeta.seedVersion) {
    warnings.push(
      `Versi seed berbeda (saat ini ${currentState.data.appMeta.seedVersion}, snapshot ${validated.snapshot.data.appMeta.seedVersion}). Seed otomatis tidak dijalankan setelah pemulihan.`,
    );
  }

  return {
    valid: true,
    format: validated.snapshot.format,
    schemaVersion: validated.snapshot.schemaVersion,
    snapshotCreatedAt: validated.snapshot.createdAt,
    incomingDigest: validated.incomingDigest,
    currentDigest,
    current: {
      counts: currentCounts,
      imageBytes: currentImageBytes,
    },
    incoming: {
      counts: validated.counts,
      imageBytes: validated.totalImageBytes,
      metadataBytes: validated.metadataBytes,
      snapshotBytes: validated.snapshotBytes,
    },
    warnings,
  };
}

function assertPathContained(parent: string, child: string) {
  const rel = relative(parent, child);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) {
    throw new Error("Recovery directory escapes DATA_DIR.");
  }
}

export async function writePreRestoreRecovery(
  dataDir: string,
  payloadBytes: Uint8Array,
  expectedSha256: string,
  now = new Date(),
): Promise<RecoveryRecord> {
  const realDataDir = await realpath(dataDir);
  const recoveryDir = resolve(realDataDir, "recovery");
  assertPathContained(realDataDir, recoveryDir);

  await mkdir(recoveryDir, { recursive: true });
  const recoveryStat = await lstat(recoveryDir);
  if (!recoveryStat.isDirectory() || recoveryStat.isSymbolicLink()) {
    throw new Error("Recovery directory is invalid.");
  }
  const realRecoveryDir = await realpath(recoveryDir);
  assertPathContained(realDataDir, realRecoveryDir);

  const filename = `pre-restore-${compactUtcStamp(now)}-${randomUUID().slice(0, 8)}.json`;
  const tmpPath = resolve(realRecoveryDir, `.${filename}.tmp`);
  const finalPath = resolve(realRecoveryDir, filename);
  assertPathContained(realRecoveryDir, tmpPath);
  assertPathContained(realRecoveryDir, finalPath);

  let handle: Awaited<ReturnType<typeof open>> | undefined;
  let tmpCreated = false;
  try {
    handle = await open(tmpPath, "wx");
    tmpCreated = true;
    await handle.writeFile(payloadBytes);
    await handle.sync();
    await handle.close();
    handle = undefined;

    await rename(tmpPath, finalPath);
    tmpCreated = false;

    const verifiedBytes = await readFile(finalPath);
    if (verifiedBytes.byteLength !== payloadBytes.byteLength || sha256Bytes(verifiedBytes) !== expectedSha256) {
      throw new Error("Recovery file verification checksum mismatch.");
    }

    return { filename, sha256: expectedSha256, bytes: payloadBytes.byteLength };
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    if (tmpCreated) await unlink(tmpPath).catch(() => {});
    throw error;
  }
}

export type RestoreHeaders = {
  epoch: string;
  confirmation: string;
  incomingDigest: string;
  currentDigest: string;
};

export type RestoreTestHooks = {
  writeRecovery?: typeof writePreRestoreRecovery;
  beforeCommit?: (tx: Prisma.TransactionClient) => Promise<void>;
};

export async function restoreWorkspaceBackup(
  db: PrismaClient,
  dataDir: string,
  rawBytes: Uint8Array,
  rawText: string,
  headers: RestoreHeaders,
  limits: BackupLimits = DEFAULT_BACKUP_LIMITS,
  hooks?: RestoreTestHooks,
) {
  if (headers.confirmation !== RESTORE_CONFIRMATION_PHRASE) {
    throw new HttpError(
      422,
      "RESTORE_CONFIRMATION_REQUIRED",
      `Konfirmasi eksplisit wajib diisi persis "${RESTORE_CONFIRMATION_PHRASE}".`,
    );
  }
  if (!SHA256_RE.test(headers.incomingDigest) || !SHA256_RE.test(headers.currentDigest)) {
    throw new HttpError(422, "INVALID_DIGEST", "Digest pratinjau tidak valid. Jalankan pratinjau ulang.");
  }

  // Always re-validate full incoming snapshot on server; never trust preview results
  const validated = validateSnapshotBytes(rawBytes, rawText, limits);
  if (validated.incomingDigest !== headers.incomingDigest) {
    throw new HttpError(
      409,
      "SNAPSHOT_MISMATCH",
      "Berkas snapshot tidak sama dengan berkas yang dipratinjau. Jalankan pratinjau ulang.",
    );
  }

  const recoveryWriter = hooks?.writeRecovery ?? writePreRestoreRecovery;

  return withWriteGate(async () => {
    const currentState = await readCurrentBackupData(db, true);
    if (currentState.workspaceEpoch !== headers.epoch) {
      throw new HttpError(409, "WORKSPACE_RELOADED", "Ruang kerja telah berubah. Muat ulang halaman.");
    }

    const liveCurrentDigest = computeLogicalStateDigest(currentState.data);
    if (liveCurrentDigest !== headers.currentDigest) {
      throw new HttpError(
        409,
        "RESTORE_STALE",
        "Data berubah sejak pratinjau dibuat. Lakukan pratinjau ulang sebelum memulihkan data.",
      );
    }

    // Create & verify pre-restore recovery snapshot while holding write gate
    const currentExport = serializeSnapshotCanonical(currentState.data, new Date());
    let recovery: RecoveryRecord;
    try {
      recovery = await recoveryWriter(dataDir, currentExport.bytes, currentExport.digest, new Date());
    } catch {
      throw new HttpError(
        500,
        "RECOVERY_FAILED",
        "Cadangan pemulihan gagal dibuat sebelum restore. Pemulihan dibatalkan dan data Anda tetap utuh.",
      );
    }

    const { modules, topics, outcomes, notes, resources, illustrations, images, preference, appMeta } =
      validated.snapshot.data;

    let newWorkspaceEpoch = randomUUID();
    while (newWorkspaceEpoch === currentState.workspaceEpoch) {
      newWorkspaceEpoch = randomUUID();
    }

    await db.$transaction(async (tx) => {
      // 1. Delete existing records in reverse dependency order (FKs stay ON)
      await tx.preference.deleteMany();
      await tx.illustration.deleteMany();
      await tx.outcome.deleteMany();
      await tx.note.deleteMany();
      await tx.resource.deleteMany();
      await tx.topic.deleteMany();
      await tx.module.deleteMany();
      await tx.image.deleteMany();
      await tx.appMeta.deleteMany();

      // 2. Insert incoming records parent-before-child preserving IDs, versions, statuses, timestamps, bytes
      if (modules.length) {
        await tx.module.createMany({
          data: modules.map((m) => ({
            id: m.id,
            title: m.title,
            slug: m.slug,
            summary: m.summary,
            sortOrder: m.sortOrder,
            archivedAt: m.archivedAt ? new Date(m.archivedAt) : null,
            createdAt: new Date(m.createdAt),
            updatedAt: new Date(m.updatedAt),
          })),
        });
      }

      if (topics.length) {
        await tx.topic.createMany({
          data: topics.map((t) => ({
            id: t.id,
            moduleId: t.moduleId,
            title: t.title,
            slug: t.slug,
            summary: t.summary,
            bodyMarkdown: t.bodyMarkdown,
            contentState: t.contentState,
            status: t.status,
            prerequisiteText: t.prerequisiteText,
            sortOrder: t.sortOrder,
            bookmarked: t.bookmarked,
            selfChecksJson: t.selfChecksJson,
            version: t.version,
            archivedAt: t.archivedAt ? new Date(t.archivedAt) : null,
            createdAt: new Date(t.createdAt),
            updatedAt: new Date(t.updatedAt),
          })),
        });
      }

      if (outcomes.length) {
        await tx.outcome.createMany({
          data: outcomes.map((o) => ({
            id: o.id,
            topicId: o.topicId,
            text: o.text,
            checked: o.checked,
            sortOrder: o.sortOrder,
            createdAt: new Date(o.createdAt),
            updatedAt: new Date(o.updatedAt),
          })),
        });
      }

      if (notes.length) {
        await tx.note.createMany({
          data: notes.map((n) => ({
            id: n.id,
            topicId: n.topicId,
            title: n.title,
            bodyMarkdown: n.bodyMarkdown,
            kind: n.kind,
            tagText: n.tagText,
            pinned: n.pinned,
            version: n.version,
            archivedAt: n.archivedAt ? new Date(n.archivedAt) : null,
            createdAt: new Date(n.createdAt),
            updatedAt: new Date(n.updatedAt),
          })),
        });
      }

      if (resources.length) {
        await tx.resource.createMany({
          data: resources.map((r) => ({
            id: r.id,
            topicId: r.topicId,
            title: r.title,
            type: r.type,
            url: r.url,
            citation: r.citation,
            notes: r.notes,
            attribution: r.attribution,
            studyStatus: r.studyStatus,
            archivedAt: r.archivedAt ? new Date(r.archivedAt) : null,
            createdAt: new Date(r.createdAt),
            updatedAt: new Date(r.updatedAt),
          })),
        });
      }

      for (const img of images) {
        const decoded = validated.decodedImages.get(img.id)!;
        await tx.image.create({
          data: {
            id: img.id,
            originalName: img.originalName,
            mime: img.mime,
            bytes: decoded,
            size: img.size,
            sha256: img.sha256,
            createdAt: new Date(img.createdAt),
          },
          select: { id: true },
        });
      }

      if (illustrations.length) {
        await tx.illustration.createMany({
          data: illustrations.map((il) => ({
            id: il.id,
            topicId: il.topicId,
            title: il.title,
            alt: il.alt,
            caption: il.caption,
            kind: il.kind,
            imageId: il.imageId,
            diagramKey: il.diagramKey,
            externalUrl: il.externalUrl,
            source: il.source,
            sortOrder: il.sortOrder,
            createdAt: new Date(il.createdAt),
            updatedAt: new Date(il.updatedAt),
          })),
        });
      }

      await tx.preference.create({
        data: {
          id: LOCAL_ID,
          theme: preference.theme,
          timezone: preference.timezone,
          lastOpenedTopicId: preference.lastOpenedTopicId,
          updatedAt: new Date(preference.updatedAt),
        },
        select: { id: true },
      });

      await tx.appMeta.create({
        data: {
          id: LOCAL_ID,
          seedVersion: appMeta.seedVersion,
          dataSchemaVersion: SUPPORTED_BACKUP_SCHEMA_VERSION,
          workspaceEpoch: newWorkspaceEpoch,
          updatedAt: new Date(appMeta.updatedAt),
        },
        select: { id: true },
      });

      if (hooks?.beforeCommit) {
        await hooks.beforeCommit(tx);
      }

      // 3. Verify exact counts & FK integrity before commit
      const [cMod, cTop, cOut, cNote, cRes, cIll, cImg] = await Promise.all([
        tx.module.count(),
        tx.topic.count(),
        tx.outcome.count(),
        tx.note.count(),
        tx.resource.count(),
        tx.illustration.count(),
        tx.image.count(),
      ]);
      if (
        cMod !== modules.length
        || cTop !== topics.length
        || cOut !== outcomes.length
        || cNote !== notes.length
        || cRes !== resources.length
        || cIll !== illustrations.length
        || cImg !== images.length
      ) {
        throw new Error("Restored row count verification failed.");
      }

      const fkErrors = await tx.$queryRaw<unknown[]>`PRAGMA foreign_key_check`;
      if (fkErrors.length > 0) {
        throw new Error("Restored foreign key integrity verification failed.");
      }
    }, { timeout: 30_000 });

    return {
      restored: true,
      schemaVersion: SUPPORTED_BACKUP_SCHEMA_VERSION,
      workspaceEpoch: newWorkspaceEpoch,
      incomingDigest: validated.incomingDigest,
      counts: validated.counts,
      recovery,
    };
  });
}
