import { createHash } from "node:crypto";
import { z } from "zod";
import {
  illustrationSpecs,
  modules,
  outcomes,
  sourceCatalog,
  topics,
} from "../../prisma/seed/netpath-curriculum-id.ts";
import {
  altTextSchema,
  captionSchema,
  diagramKeySchema,
  safeExternalUrlSchema,
  sourceTextSchema,
  type ResourceType,
} from "../schemas/capture.ts";
import {
  idSchema,
  markdownSchema,
  orderSchema,
  outcomeTextSchema,
  parseSelfChecks,
  slugSchema,
  stateSchema,
  summarySchema,
  titleSchema,
} from "../schemas/learning.ts";

export class SeedConflictError extends Error {}

const SEED_UUID_NAMESPACE = Buffer.from("7f12f48e5f444a7ea8b9243f589e4b10", "hex");

export function deterministicSeedUuid(name: string): string {
  const hash = createHash("sha1").update(SEED_UUID_NAMESPACE).update(name, "utf8").digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function classifyCatalogResourceType(entry: { key: string; url: string }): ResourceType {
  if (entry.url.includes("rfc-editor.org/")) return "RFC";
  if (entry.key === "packet-tracer") return "TOOL";
  return "DOC";
}

export const BUILTIN_ILLUSTRATION_IDS = new Set(
  illustrationSpecs.map((spec) => deterministicSeedUuid("illustration:" + spec.topicSlug + ":" + spec.diagramKey)),
);

export const BUILTIN_RESOURCE_IDS = new Set(
  sourceCatalog.map((entry) => deterministicSeedUuid("resource:" + entry.key)),
);

const identity = { id: idSchema, sortOrder: orderSchema };
const named = { ...identity, title: titleSchema, slug: slugSchema, summary: summarySchema };

const illustrationSpecSchema = z.strictObject({
  topicId: idSchema,
  topicSlug: slugSchema,
  kind: z.literal("BUILTIN"),
  diagramKey: diagramKeySchema,
  title: titleSchema,
  alt: altTextSchema,
  caption: captionSchema,
  source: sourceTextSchema,
});

const sourceCatalogEntrySchema = z.strictObject({
  key: slugSchema,
  title: titleSchema,
  url: safeExternalUrlSchema,
});

const packageSchema = z.strictObject({
  modules: z.array(z.strictObject(named)),
  topics: z.array(z.strictObject({
    ...named,
    moduleId: idSchema,
    contentState: stateSchema,
    prerequisiteText: summarySchema,
    bodyMarkdown: markdownSchema,
    selfChecksJson: z.string().refine((value) => parseSelfChecks(value).success),
  })),
  outcomes: z.array(z.strictObject({ ...identity, topicId: idSchema, text: outcomeTextSchema })),
  illustrationSpecs: z.array(illustrationSpecSchema),
  sourceCatalog: z.array(sourceCatalogEntrySchema),
});

function unique(keys: string[], field: string) {
  if (new Set(keys).size !== keys.length) throw new SeedConflictError("Paket memuat duplikasi " + field + ".");
}

export function validateSeedPackage(
  input: unknown = { modules, topics, outcomes, illustrationSpecs, sourceCatalog },
) {
  const normalized = input && typeof input === "object" && !Array.isArray(input)
    ? { illustrationSpecs, sourceCatalog, ...(input as Record<string, unknown>) }
    : input;
  const parsed = packageSchema.safeParse(normalized);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).slice(0, 8);
    throw new SeedConflictError("Paket kurikulum tidak valid pada " + fields.join(", ") + ".");
  }
  const data = parsed.data;
  unique([...data.modules, ...data.topics, ...data.outcomes].map(({ id }) => id), "UUID");
  unique(data.modules.map(({ slug }) => slug), "slug modul");
  unique(data.topics.map(({ moduleId, slug }) => moduleId + "/" + slug), "slug topik per modul");
  unique(data.sourceCatalog.map(({ key }) => key), "kunci sumber referensi");
  unique(data.sourceCatalog.map(({ url }) => url), "URL sumber referensi");

  const moduleIds = new Set(data.modules.map(({ id }) => id));
  const topicById = new Map(data.topics.map((topic) => [topic.id, topic]));
  const headings = ["Tujuan", "Konsep", "Cara kerja", "Ilustrasi", "Contoh", "Kesalahan umum", "Latihan", "Sumber"];
  for (const topic of data.topics) {
    if (!moduleIds.has(topic.moduleId)) throw new SeedConflictError("Modul topik tidak ada untuk " + topic.slug + ".");
    if (!topic.bodyMarkdown.trim()) throw new SeedConflictError("Naskah kosong pada " + topic.slug + ".");
    if (topic.contentState === "READY") {
      const sections = [...topic.bodyMarkdown.matchAll(/^## (.+)\r?$/gm)].map((match) => match[1].trim());
      const checks = parseSelfChecks(topic.selfChecksJson);
      if (!headings.every((heading) => sections.includes(heading))
        || !checks.success || checks.data.length < 2 || checks.data.length > 3) {
        throw new SeedConflictError("Bagian materi atau pertanyaan belum lengkap pada " + topic.slug + ".");
      }
    }
  }
  for (const outcome of data.outcomes) {
    if (!topicById.has(outcome.topicId)) throw new SeedConflictError("Topik outcome tidak ada untuk " + outcome.id + ".");
  }

  const illustrationOrderByTopic = new Map<string, number>();
  const illustrations = data.illustrationSpecs.map((spec) => {
    const topic = topicById.get(spec.topicId);
    if (!topic || topic.slug !== spec.topicSlug) {
      throw new SeedConflictError("Spesifikasi ilustrasi tidak cocok dengan topik " + spec.topicSlug + ".");
    }
    const nextOrder = (illustrationOrderByTopic.get(spec.topicId) ?? 0) + 100;
    illustrationOrderByTopic.set(spec.topicId, nextOrder);
    return {
      id: deterministicSeedUuid("illustration:" + spec.topicSlug + ":" + spec.diagramKey),
      topicId: spec.topicId,
      title: spec.title,
      alt: spec.alt,
      caption: spec.caption ?? null,
      kind: "BUILTIN" as const,
      diagramKey: spec.diagramKey,
      source: spec.source ?? null,
      sortOrder: nextOrder,
    };
  });
  unique(illustrations.map(({ id }) => id), "UUID ilustrasi");

  const resources = data.sourceCatalog.map((entry) => ({
    id: deterministicSeedUuid("resource:" + entry.key),
    topicId: null as string | null,
    title: entry.title,
    type: classifyCatalogResourceType(entry),
    url: entry.url,
    citation: null as string | null,
    notes: null as string | null,
    attribution: "Katalog referensi bawaan NetPath",
    studyStatus: "SAVED" as const,
  }));
  unique(resources.map(({ id }) => id), "UUID sumber referensi");

  return {
    modules: data.modules,
    topics: data.topics,
    outcomes: data.outcomes,
    illustrations,
    resources,
  };
}
