import { z } from "zod";
import { isSafeExternalUrl } from "../markdown/policy.ts";
import {
  ALLOWED_IMAGE_MIMES,
  altTextSchema,
  diagramKeySchema,
  ILLUSTRATION_KINDS,
  NOTE_KINDS,
  RESOURCE_STUDY_STATUSES,
  RESOURCE_TYPES,
} from "./capture.ts";
import {
  idSchema,
  markdownSchema,
  orderSchema,
  outcomeTextSchema,
  parseSelfChecks,
  slugSchema,
  stateSchema,
  statusSchema,
  summarySchema,
  titleSchema,
  versionSchema,
} from "./learning.ts";
import { themeSchema } from "./settings.ts";

export const BACKUP_FORMAT = "netpath-practical" as const;
export const SUPPORTED_BACKUP_SCHEMA_VERSION = 1 as const;
export const RESTORE_CONFIRMATION_PHRASE = "REPLACE MY DATA" as const;

export const MAX_METADATA_BYTES = 12 * 1024 * 1024;
export const SNAPSHOT_RECORD_LIMITS = {
  modules: 200,
  topics: 5_000,
  outcomes: 20_000,
  notes: 10_000,
  resources: 10_000,
  illustrations: 5_000,
  images: 5_000,
} as const;

const CONTROL_CHAR_RE = /[\u0000-\u001F\u007F]/;
const ISO_UTC_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const CANONICAL_BASE64_RE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

const utf8ByteLength = (value: string) => new TextEncoder().encode(value).byteLength;

export const timezoneSchema = z.string().min(1).max(100).refine((value) => {
  try {
    new Intl.DateTimeFormat("id-ID", { timeZone: value });
    return !/^[+-]/.test(value);
  } catch {
    return false;
  }
}, "Zona waktu IANA tidak valid.");

export const preferencesPatchSchema = z.strictObject({
  theme: themeSchema.optional(),
  timezone: timezoneSchema.optional(),
}).refine((data) => data.theme !== undefined || data.timezone !== undefined, {
  message: "Sertakan minimal satu pengaturan yang akan diubah.",
});

export function isValidIsoUtcTimestamp(raw: string): boolean {
  if (!ISO_UTC_RE.test(raw)) return false;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return false;
  // Ensure calendar date did not roll over (e.g. Feb 30 -> Mar 2)
  const [datePart, timePart] = raw.split("T");
  const iso = date.toISOString();
  if (!iso.startsWith(datePart + "T")) return false;
  const expectedHms = timePart.slice(0, 8);
  return iso.slice(11, 19) === expectedHms;
}

export const isoTimestampSchema = z.string().refine(
  isValidIsoUtcTimestamp,
  "Timestamp harus berupa format ISO-8601 UTC yang valid.",
);

export function isCanonicalBase64(raw: string): boolean {
  if (!raw || !CANONICAL_BASE64_RE.test(raw)) return false;
  const decoded = Buffer.from(raw, "base64");
  return decoded.toString("base64") === raw;
}

const nullableSafeUrlSchema = z.union([
  z.null(),
  z.string().min(1).max(2_048).refine((value) => value.trim() === value && isSafeExternalUrl(value)),
]);

const moduleSnapshotSchema = z.strictObject({
  id: idSchema,
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema.nullable(),
  sortOrder: orderSchema,
  archivedAt: isoTimestampSchema.nullable(),
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
});

const topicSnapshotSchema = z.strictObject({
  id: idSchema,
  moduleId: idSchema,
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
  bodyMarkdown: markdownSchema,
  contentState: stateSchema,
  status: statusSchema,
  prerequisiteText: summarySchema.nullable(),
  sortOrder: orderSchema,
  bookmarked: z.boolean(),
  selfChecksJson: z.string().refine((value) => parseSelfChecks(value).success),
  version: versionSchema,
  archivedAt: isoTimestampSchema.nullable(),
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
}).refine(
  (topic) => topic.contentState !== "READY" || topic.bodyMarkdown.trim().length > 0,
  "Topik READY tidak boleh memiliki materi kosong.",
);

const outcomeSnapshotSchema = z.strictObject({
  id: idSchema,
  topicId: idSchema,
  text: outcomeTextSchema,
  checked: z.boolean(),
  sortOrder: orderSchema,
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
});

const noteSnapshotSchema = z.strictObject({
  id: idSchema,
  topicId: idSchema.nullable(),
  title: titleSchema,
  bodyMarkdown: markdownSchema,
  kind: z.enum(NOTE_KINDS),
  tagText: z.string().max(300).nullable(),
  pinned: z.boolean(),
  version: versionSchema,
  archivedAt: isoTimestampSchema.nullable(),
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
});

const resourceSnapshotSchema = z.strictObject({
  id: idSchema,
  topicId: idSchema.nullable(),
  title: titleSchema,
  type: z.enum(RESOURCE_TYPES),
  url: nullableSafeUrlSchema,
  citation: z.string().max(2_000).nullable(),
  notes: z.string().refine((value) => utf8ByteLength(value) <= 10 * 1024).nullable(),
  attribution: z.string().max(2_000).nullable(),
  studyStatus: z.enum(RESOURCE_STUDY_STATUSES),
  archivedAt: isoTimestampSchema.nullable(),
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
}).refine(
  (row) => Boolean(row.url?.trim() || row.citation?.trim()),
  "Sumber belajar wajib memiliki URL atau sitasi.",
);

const illustrationSnapshotSchema = z.strictObject({
  id: idSchema,
  topicId: idSchema,
  title: titleSchema,
  alt: altTextSchema,
  caption: z.string().max(1_000).nullable(),
  kind: z.enum(ILLUSTRATION_KINDS),
  imageId: idSchema.nullable(),
  diagramKey: diagramKeySchema.nullable(),
  externalUrl: nullableSafeUrlSchema,
  source: z.string().max(500).nullable(),
  sortOrder: orderSchema,
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
}).refine((row) => {
  if (row.kind === "BUILTIN") return row.diagramKey !== null && row.imageId === null && row.externalUrl === null;
  if (row.kind === "IMAGE") return row.imageId !== null && row.diagramKey === null && row.externalUrl === null;
  return row.externalUrl !== null && row.imageId === null && row.diagramKey === null;
}, "Kombinasi bidang ilustrasi tidak sesuai tipenya.");

const imageSnapshotSchema = z.strictObject({
  id: idSchema,
  originalName: z.string().trim().min(1).max(200).refine(
    (name) => !CONTROL_CHAR_RE.test(name) && !/[\\/]/.test(name),
    "Nama berkas gambar tidak valid.",
  ),
  mime: z.enum(ALLOWED_IMAGE_MIMES),
  size: z.number().int().min(1).max(5 * 1024 * 1024),
  sha256: z.string().regex(SHA256_HEX_RE),
  bytesBase64: z.string().min(1),
  createdAt: isoTimestampSchema,
});

const preferenceSnapshotSchema = z.strictObject({
  id: z.literal("local"),
  theme: themeSchema,
  timezone: timezoneSchema,
  lastOpenedTopicId: idSchema.nullable(),
  updatedAt: isoTimestampSchema,
});

const appMetaSnapshotSchema = z.strictObject({
  id: z.literal("local"),
  seedVersion: z.number().int().min(0).max(2_147_483_647),
  dataSchemaVersion: z.literal(SUPPORTED_BACKUP_SCHEMA_VERSION),
  workspaceEpoch: idSchema.optional(),
  updatedAt: isoTimestampSchema,
});

export const backupEnvelopeHeaderSchema = z.strictObject({
  format: z.literal(BACKUP_FORMAT),
  schemaVersion: z.number().int(),
  createdAt: isoTimestampSchema,
  data: z.unknown(),
});

export const backupSnapshotSchema = z.strictObject({
  format: z.literal(BACKUP_FORMAT),
  schemaVersion: z.literal(SUPPORTED_BACKUP_SCHEMA_VERSION),
  createdAt: isoTimestampSchema,
  data: z.strictObject({
    modules: z.array(moduleSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.modules),
    topics: z.array(topicSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.topics),
    outcomes: z.array(outcomeSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.outcomes),
    notes: z.array(noteSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.notes),
    resources: z.array(resourceSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.resources),
    illustrations: z.array(illustrationSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.illustrations),
    images: z.array(imageSnapshotSchema).max(SNAPSHOT_RECORD_LIMITS.images),
    preference: preferenceSnapshotSchema,
    appMeta: appMetaSnapshotSchema,
  }),
});

export type BackupSnapshot = z.infer<typeof backupSnapshotSchema>;
export type BackupData = BackupSnapshot["data"];
export type BackupCounts = {
  modules: number;
  topics: number;
  outcomes: number;
  notes: number;
  resources: number;
  illustrations: number;
  images: number;
};
