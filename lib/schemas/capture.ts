import { z } from "zod";
import { isSafeExternalUrl, MAX_URL_LENGTH } from "../markdown/policy.ts";
import { idSchema, markdownSchema, orderSchema, titleSchema, versionSchema } from "./learning.ts";

export const BUILTIN_DIAGRAM_KEYS = [
  "topology",
  "osi",
  "packet",
  "arp",
  "subnet",
  "tcp",
  "dns",
  "dhcp",
  "vlan",
] as const;

export const NOTE_KINDS = ["GENERAL", "PRACTICE"] as const;
export const RESOURCE_TYPES = ["DOC", "VIDEO", "ARTICLE", "BOOK", "RFC", "TOOL", "OTHER"] as const;
export const RESOURCE_STUDY_STATUSES = ["SAVED", "READ"] as const;
export const RESOURCE_ORIGINS = ["BUILTIN", "USER"] as const;
export const ILLUSTRATION_KINDS = ["BUILTIN", "IMAGE", "LINK"] as const;
export const ALLOWED_IMAGE_MIMES = ["image/png", "image/jpeg", "image/webp"] as const;

export type BuiltinDiagramKey = (typeof BUILTIN_DIAGRAM_KEYS)[number];
export type NoteKind = (typeof NOTE_KINDS)[number];
export type ResourceType = (typeof RESOURCE_TYPES)[number];
export type ResourceStudyStatus = (typeof RESOURCE_STUDY_STATUSES)[number];
export type ResourceOrigin = (typeof RESOURCE_ORIGINS)[number];
export type IllustrationKind = (typeof ILLUSTRATION_KINDS)[number];
export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];

const utf8ByteLength = (value: string) => new TextEncoder().encode(value).byteLength;

function optionalNullableTrimmed(max: number) {
  return z.string().trim().max(max).transform((v) => (v.length ? v : null)).nullable().optional();
}

export const safeExternalUrlSchema = z.string().trim().min(1).max(MAX_URL_LENGTH).refine(
  (value) => isSafeExternalUrl(value),
  "Gunakan tautan http atau https yang valid tanpa kredensial.",
);

export const noteKindSchema = z.enum(NOTE_KINDS);
export const tagTextSchema = optionalNullableTrimmed(300);

export const noteCreate = z.strictObject({
  title: titleSchema,
  bodyMarkdown: markdownSchema.optional(),
  kind: noteKindSchema.optional(),
  tagText: tagTextSchema,
  topicId: idSchema.nullable().optional(),
  pinned: z.boolean().optional(),
});

export const notePatch = z.strictObject({
  title: titleSchema,
  bodyMarkdown: markdownSchema,
  kind: noteKindSchema,
  tagText: optionalNullableTrimmed(300),
  topicId: idSchema.nullable(),
  pinned: z.boolean(),
  archived: z.boolean(),
}).partial().extend({ expectedVersion: versionSchema });

export const noteDeleteBody = z.strictObject({
  expectedVersion: versionSchema,
});

export const resourceTypeSchema = z.enum(RESOURCE_TYPES);
export const resourceStudyStatusSchema = z.enum(RESOURCE_STUDY_STATUSES);
export const resourceOriginSchema = z.enum(RESOURCE_ORIGINS);

const nullableUrlSchema = z.union([
  z.null(),
  z.string().trim().transform((value) => (value.length ? value : null)),
]).refine(
  (value) => value === null || isSafeExternalUrl(value),
  "Gunakan tautan http atau https yang valid tanpa kredensial.",
);

const nullableCitationSchema = optionalNullableTrimmed(2_000);
const nullableAttributionSchema = optionalNullableTrimmed(2_000);
const nullableResourceNotesSchema = z.string()
  .refine((value) => utf8ByteLength(value) <= 10 * 1024, "Catatan sumber maksimal 10 KiB.")
  .transform((value) => (value.trim().length ? value : null))
  .nullable()
  .optional();

export const resourceCreate = z.strictObject({
  title: titleSchema,
  type: resourceTypeSchema,
  url: nullableUrlSchema.optional(),
  citation: nullableCitationSchema,
  notes: nullableResourceNotesSchema,
  attribution: nullableAttributionSchema,
  topicId: idSchema.nullable().optional(),
  studyStatus: resourceStudyStatusSchema.optional(),
}).refine(
  (data) => Boolean(data.url || data.citation),
  "Isi minimal salah satu dari tautan URL atau sitasi sumber.",
);

export const resourcePatch = z.strictObject({
  title: titleSchema,
  type: resourceTypeSchema,
  url: nullableUrlSchema,
  citation: optionalNullableTrimmed(2_000),
  notes: nullableResourceNotesSchema,
  attribution: optionalNullableTrimmed(2_000),
  topicId: idSchema.nullable(),
  studyStatus: resourceStudyStatusSchema,
  archived: z.boolean(),
}).partial();

export const diagramKeySchema = z.enum(BUILTIN_DIAGRAM_KEYS);
export const illustrationKindSchema = z.enum(ILLUSTRATION_KINDS);
export const altTextSchema = z.string().trim().min(1).max(500);
export const captionSchema = optionalNullableTrimmed(1_000);
export const sourceTextSchema = optionalNullableTrimmed(500);

const builtinIllustrationCreate = z.strictObject({
  kind: z.literal("BUILTIN"),
  diagramKey: diagramKeySchema,
  title: titleSchema,
  alt: altTextSchema,
  caption: captionSchema,
  source: sourceTextSchema,
  sortOrder: orderSchema.optional(),
});

const linkIllustrationCreate = z.strictObject({
  kind: z.literal("LINK"),
  externalUrl: safeExternalUrlSchema,
  title: titleSchema,
  alt: altTextSchema,
  caption: captionSchema,
  source: sourceTextSchema,
  sortOrder: orderSchema.optional(),
});

export const illustrationJsonCreate = z.discriminatedUnion("kind", [
  builtinIllustrationCreate,
  linkIllustrationCreate,
]);

export const illustrationImageFields = z.strictObject({
  kind: z.literal("IMAGE").optional(),
  title: titleSchema,
  alt: altTextSchema,
  caption: captionSchema,
  source: sourceTextSchema,
  sortOrder: orderSchema.optional(),
});

export const illustrationPatch = z.strictObject({
  title: titleSchema,
  alt: altTextSchema,
  caption: optionalNullableTrimmed(1_000),
  source: optionalNullableTrimmed(500),
  sortOrder: orderSchema,
}).partial();
