import { createHash } from "node:crypto";
import { z } from "zod";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import { isSafeMarkdownHref } from "../markdown/policy.ts";
import { BACKUP_FORMAT, MAX_METADATA_BYTES, SUPPORTED_BACKUP_SCHEMA_VERSION } from "../schemas/backup.ts";
import { safeExternalUrlSchema } from "../schemas/capture.ts";
import { idSchema, markdownSchema, parseSelfChecks, slugSchema, summarySchema, titleSchema } from "../schemas/learning.ts";
import { computeLogicalStateDigest, computeNonBinaryMetadataBytes, readBackupData } from "./backup.ts";
import { withWriteGate } from "./mutation-gate.ts";

const fields = {
  summary: summarySchema, prerequisiteText: summarySchema.nullable(), bodyMarkdown: markdownSchema,
  selfChecksJson: z.string().max(MAX_METADATA_BYTES).refine((value) => parseSelfChecks(value).success),
};
const expected = z.strictObject({ ...fields, contentState: z.literal("OUTLINE") });
const replacement = z.strictObject({ ...fields, contentState: z.literal("READY") });
const requiredHeadings = ["Tujuan", "Konsep", "Cara kerja", "Ilustrasi", "Contoh", "Kesalahan umum", "Latihan", "Sumber"];
const packageSchema = z.strictObject({
  format: z.literal("netpath-content-update"), version: z.literal(1), batchId: slugSchema,
  researchDate: z.iso.date(), purpose: z.string().trim().min(1).max(2_000),
  updates: z.array(z.strictObject({
    topicId: idSchema, moduleId: idSchema, topicSlug: slugSchema, title: titleSchema,
    expected, replacement,
    sources: z.array(z.strictObject({
      title: titleSchema, url: safeExternalUrlSchema, purpose: z.string().trim().min(1).max(1_000),
    })).min(1).max(100),
    visualBrief: z.strictObject({
      title: titleSchema, alt: z.string().trim().min(1).max(500), notes: z.string().trim().min(1).max(2_000),
    }),
  })).min(1).max(5_000),
});

type ContentPackage = z.output<typeof packageSchema>;
const curatedFields = ["summary", "prerequisiteText", "bodyMarkdown", "selfChecksJson", "contentState"] as const;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

function markdownSections(body: string) {
  const prose = body.replace(/^ *```[^\n]*\n[\s\S]*?^ *```[ \t]*$/gm, "\n[blok kode]\n")
    .replace(/\x60[^\x60\r\n]+\x60/g, "[kode]");
  const sections = [...prose.matchAll(/^## (.+)\r?$/gm)];
  const complete = requiredHeadings.every((name) => {
    const index = sections.findIndex((section) => section[1].trim() === name);
    if (index === -1) return false;
    const start = sections[index].index + sections[index][0].length;
    return !!prose.slice(start, sections[index + 1]?.index).trim();
  });
  const links = [...prose.matchAll(/\[[^\]\n]*\]\(([^)\n]+)\)/g)];
  const unsafe = /!\[|<(?:\/?[a-z][a-z0-9-]*(?:\s[^<>]*|\/?)>|!--|!doctype\b)/i.test(prose)
    || links.some(([, href]) => !isSafeMarkdownHref(href));
  const sourceUrls = new Set(links.filter((link) => link.index > (sections.findLast((s) => s[1].trim() === "Sumber")?.index ?? Infinity))
    .map(([, href]) => href.trim()));
  return { complete, unsafe, sourceUrls };
}

export function parseContentPackage(bytes: Uint8Array) {
  if (bytes.byteLength > MAX_METADATA_BYTES) throw new Error("Paket kurikulum melebihi 12 MiB.");
  let input: unknown;
  try {
    input = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new Error("Paket harus berupa JSON UTF-8 yang valid.");
  }
  const parsed = packageSchema.safeParse(input);
  if (!parsed.success) throw new Error("Field paket tidak valid pada " + parsed.error.issues[0]?.path.join(".") + ".");
  const data = parsed.data;
  if (new Set(data.updates.map((row) => row.topicId.toLowerCase())).size !== data.updates.length
      || new Set(data.updates.map((row) => row.moduleId.toLowerCase() + "/" + row.topicSlug)).size !== data.updates.length) {
    throw new Error("UUID atau slug per modul duplikat.");
  }
  for (const row of data.updates) {
    const checks = parseSelfChecks(row.replacement.selfChecksJson);
    const lesson = markdownSections(row.replacement.bodyMarkdown);
    if (!checks.success || checks.data.length !== 3 || !lesson.complete || lesson.unsafe
        || markdownSections(row.expected.bodyMarkdown).unsafe
        || row.sources.some(({ url }) => !lesson.sourceUrls.has(url))) {
      throw new Error("Naskah, sumber, atau self-check tidak valid pada " + row.topicSlug + ".");
    }
  }
  return data;
}

async function buildPlan(tx: Prisma.TransactionClient, pack: ContentPackage, now: Date) {
  const { data, workspaceEpoch } = await readBackupData(tx, false);
  const topics = new Map(data.topics.map((topic) => [topic.id, topic]));
  const modules = new Map(data.modules.map((module) => [module.id, module]));
  const eligible = new Map<string, ContentPackage["updates"][number]["replacement"]>();
  function classify(row: ContentPackage["updates"][number]) {
    const topic = topics.get(row.topicId);
    const parent = topic ? modules.get(topic.moduleId) : undefined;
    if (!topic) return { state: "CONFLICT", reason: "TOPIC_MISSING" } as const;
    if (!parent || topic.moduleId !== row.moduleId || topic.slug !== row.topicSlug) {
      return { state: "CONFLICT", reason: "IDENTITY_MISMATCH" } as const;
    }
    if (topic.archivedAt || parent.archivedAt) return { state: "SKIP", reason: "ARCHIVED" } as const;
    if (curatedFields.every((field) => topic[field] === row.replacement[field])) return { state: "ALREADY_APPLIED" } as const;
    const changedFields = curatedFields.filter((field) => topic[field] !== row.expected[field]);
    if (changedFields.length) return { state: "CONFLICT", reason: "CURATION_CHANGED", changedFields } as const;
    if (topic.version >= 2_147_483_647) return { state: "CONFLICT", reason: "VERSION_LIMIT" } as const;
    eligible.set(topic.id, row.replacement);
    return { state: "ELIGIBLE" } as const;
  }
  const entries = pack.updates.map((row) => ({
    topicId: row.topicId, slug: row.topicSlug, version: topics.get(row.topicId)?.version ?? null, ...classify(row),
  }));
  const packageDigest = digest(JSON.stringify(pack));
  const planDigest = digest(JSON.stringify([packageDigest, workspaceEpoch, computeLogicalStateDigest(data)]));
  const projected = data.topics.map((topic) => {
    const next = eligible.get(topic.id);
    return next ? { ...topic, ...next, version: topic.version + 1, updatedAt: now.toISOString() } : topic;
  });
  const metadataBytes = computeNonBinaryMetadataBytes({
    format: BACKUP_FORMAT, schemaVersion: SUPPORTED_BACKUP_SCHEMA_VERSION, createdAt: now.toISOString(),
    data: { ...data, topics: projected },
  });
  const counts = { ELIGIBLE: 0, ALREADY_APPLIED: 0, CONFLICT: 0, SKIP: 0 };
  for (const { state } of entries) counts[state]++;
  const ready = (rows: typeof data.topics) => rows.filter((topic) => topic.contentState === "READY").length;
  return {
    eligible,
    report: {
      batchId: pack.batchId, packageDigest, planDigest, counts, entries, metadataBytes,
      metadataLimit: MAX_METADATA_BYTES, quotaExceeded: metadataBytes > MAX_METADATA_BYTES,
      topicCount: data.topics.length, ready: ready(data.topics), projectedReady: ready(projected),
    },
  };
}

export async function previewContentUpdate(db: PrismaClient, bytes: Uint8Array) {
  const pack = parseContentPackage(bytes);
  return db.$transaction(async (tx) => (await buildPlan(tx, pack, new Date())).report);
}

// Used by isolated verification. Personal apply requires the approved Phase C backup workflow.
export async function applyContentUpdate(db: PrismaClient, bytes: Uint8Array, approvedPlanDigest: string) {
  const pack = parseContentPackage(bytes);
  return withWriteGate(() => db.$transaction(async (tx) => {
    const now = new Date();
    const { report, eligible } = await buildPlan(tx, pack, now);
    if (report.planDigest !== approvedPlanDigest) throw new Error("Rencana sudah berubah. Jalankan dry-run ulang.");
    if (report.quotaExceeded) throw new Error("Pembaruan melampaui kuota metadata 12 MiB.");
    for (const entry of report.entries) {
      const data = eligible.get(entry.topicId);
      if (!data || entry.version === null) continue;
      const result = await tx.topic.updateMany({
        where: { id: entry.topicId, version: entry.version, archivedAt: null, module: { archivedAt: null } },
        data: { ...data, version: { increment: 1 }, updatedAt: now },
      });
      if (result.count !== 1) throw new Error("Versi topik berubah. Transaksi dibatalkan.");
    }
    return { applied: eligible.size };
  }));
}
