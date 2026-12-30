import type { PrismaClient } from "../../generated/prisma/client.ts";
import { foundationModule, foundationTopic } from "../../prisma/seed/foundation.ts";
import { DATA_SCHEMA_VERSION, LOCAL_ID, prismaErrorCode } from "./db.ts";
import { withWriteGate } from "./mutation-gate.ts";
import { SeedConflictError, validateSeedPackage } from "./seed-data.ts";

export { SeedConflictError };
const SEED_VERSION = 3;

export async function seedCurriculum(db: PrismaClient, timezone: string) {
  const data = validateSeedPackage();
  return withWriteGate(async () => {
    try {
      return await db.$transaction(async (tx) => {
        const meta = await tx.appMeta.findUnique({ where: { id: LOCAL_ID } });
        if (meta && (meta.dataSchemaVersion !== DATA_SCHEMA_VERSION || meta.seedVersion > SEED_VERSION)) {
          throw new SeedConflictError("Versi data atau seed belum didukung.");
        }

        const [
          existingModules,
          existingTopics,
          existingOutcomes,
          existingIllustrations,
          existingResources,
        ] = await Promise.all([
          tx.module.findMany({ select: { id: true, slug: true } }),
          tx.topic.findMany({ select: { id: true, moduleId: true, slug: true } }),
          tx.outcome.findMany({ select: { id: true, topicId: true } }),
          tx.illustration.findMany({ select: { id: true, topicId: true, kind: true, diagramKey: true, title: true } }),
          tx.resource.findMany({ select: { id: true, url: true, topicId: true } }),
        ]);

        const moduleById = new Map(existingModules.map((row) => [row.id, row]));
        const moduleBySlug = new Map(existingModules.map((row) => [row.slug, row.id]));
        const topicById = new Map(existingTopics.map((row) => [row.id, row]));
        const topicBySlug = new Map(existingTopics.map((row) => [row.moduleId + "/" + row.slug, row.id]));
        const outcomeById = new Map(existingOutcomes.map((row) => [row.id, row.topicId]));
        const illustrationById = new Map(existingIllustrations.map((row) => [row.id, row]));
        const illustrationKeys = new Set(
          existingIllustrations
            .filter((row) => row.kind === "BUILTIN" && row.diagramKey)
            .map((row) => row.topicId + "/" + row.diagramKey + "/" + row.title),
        );
        const resourceById = new Map(existingResources.map((row) => [row.id, row]));
        const matches: string[] = [];
        const remap = new Map<string, string>();

        const newModules = data.modules.filter((row) => {
          const found = moduleById.get(row.id);
          const slugOwner = moduleBySlug.get(row.slug);
          const legacy = row.id === foundationModule.id && found?.slug === foundationModule.slug;
          if ((slugOwner && slugOwner !== row.id) || (found && found.slug !== row.slug && !legacy)
            || (row.id === foundationModule.id && moduleBySlug.has(foundationModule.slug)
              && moduleBySlug.get(foundationModule.slug) !== row.id)) {
            throw new SeedConflictError("Konflik UUID atau slug modul " + row.slug + ".");
          }
          if (legacy) matches.push("dasar-jaringan → foundations");
          return !found;
        });

        const newTopics = data.topics.filter((row) => {
          const key = row.moduleId + "/" + row.slug;
          const slugOwner = topicBySlug.get(key);
          const found = topicById.get(row.id);
          const legacy = row.moduleId === foundationTopic.moduleId && row.slug === foundationTopic.slug;
          if (legacy && topicBySlug.has(row.moduleId + "/peran-switch-dan-router")) {
            throw new SeedConflictError("Topik peran-switch-dan-router perlu ditinjau karena dapat tumpang tindih dengan " + row.slug + ".");
          }
          if (found && (found.slug !== row.slug || found.moduleId !== row.moduleId)) {
            throw new SeedConflictError("Konflik UUID topik " + row.slug + ".");
          }
          if (slugOwner && slugOwner !== row.id) {
            if (!legacy || slugOwner !== foundationTopic.id) {
              throw new SeedConflictError("Konflik slug topik " + key + ".");
            }
            remap.set(row.id, slugOwner);
            matches.push(row.slug + " → " + slugOwner);
            return false;
          }
          if (legacy && topicById.has(foundationTopic.id)) {
            throw new SeedConflictError("Identitas topik Phase 0 berubah untuk " + row.slug + ".");
          }
          return !found;
        });

        const newOutcomes = data.outcomes.map((row) => ({
          ...row, topicId: remap.get(row.topicId) ?? row.topicId,
        })).filter((row) => {
          const owner = outcomeById.get(row.id);
          if (owner && owner !== row.topicId) throw new SeedConflictError("Konflik relasi outcome " + row.id + ".");
          return !owner;
        });

        const newIllustrations = data.illustrations.map((row) => ({
          ...row, topicId: remap.get(row.topicId) ?? row.topicId,
        })).filter((row) => {
          const found = illustrationById.get(row.id);
          if (found) {
            if (found.topicId !== row.topicId) {
              throw new SeedConflictError("Konflik relasi ilustrasi " + row.id + ".");
            }
            return false;
          }
          return !illustrationKeys.has(row.topicId + "/" + row.diagramKey + "/" + row.title);
        });

        const newResources = data.resources.filter((row) => !resourceById.has(row.id));

        if (newModules.length) await tx.module.createMany({ data: newModules });
        if (newTopics.length) await tx.topic.createMany({ data: newTopics });
        if (newOutcomes.length) await tx.outcome.createMany({ data: newOutcomes });
        if (newIllustrations.length) await tx.illustration.createMany({ data: newIllustrations });
        if (newResources.length) await tx.resource.createMany({ data: newResources });

        if (!(await tx.preference.findUnique({ where: { id: LOCAL_ID }, select: { id: true } }))) {
          await tx.preference.create({ data: { id: LOCAL_ID, timezone }, select: { id: true } });
        }
        if (!meta) {
          await tx.appMeta.create({ data: { id: LOCAL_ID, seedVersion: SEED_VERSION, dataSchemaVersion: DATA_SCHEMA_VERSION } });
        } else if (meta.seedVersion < SEED_VERSION) {
          await tx.appMeta.update({ where: { id: LOCAL_ID }, data: { seedVersion: SEED_VERSION } });
        }

        return {
          matched: matches,
          inserted: {
            modules: newModules.length,
            topics: newTopics.length,
            outcomes: newOutcomes.length,
            illustrations: newIllustrations.length,
            resources: newResources.length,
          },
          totals: {
            modules: existingModules.length + newModules.length,
            topics: existingTopics.length + newTopics.length,
            outcomes: existingOutcomes.length + newOutcomes.length,
            illustrations: existingIllustrations.length + newIllustrations.length,
            resources: existingResources.length + newResources.length,
            ready: await tx.topic.count({ where: { contentState: "READY" } }),
            outline: await tx.topic.count({ where: { contentState: "OUTLINE" } }),
            preferences: 1,
            appMeta: 1,
          },
        };
      }, { timeout: 10_000 });
    } catch (error) {
      if (prismaErrorCode(error) === "P2002") throw new SeedConflictError("Kunci seed bertabrakan. Transaksi dibatalkan.");
      throw error;
    }
  });
}
