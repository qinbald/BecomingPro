import "server-only";

import { stat } from "node:fs/promises";
import { basename } from "node:path";
import packageJson from "../../package.json";
import { MAX_METADATA_BYTES } from "../schemas/backup.ts";
import { themeSchema, type Theme } from "../schemas/settings.ts";
import { loadConfig } from "./config.ts";
import { DATA_SCHEMA_VERSION, getDatabase, LOCAL_ID, WorkspaceNotReadyError } from "./db.ts";
import { withWriteGate } from "./mutation-gate.ts";

export class WorkspaceReloadedError extends Error {}

const metaSelect = { dataSchemaVersion: true, workspaceEpoch: true, seedVersion: true };
const preferenceSelect = { theme: true, timezone: true };
const APP_VERSION = typeof packageJson.version === "string" ? packageJson.version : "0.1.0";

export async function readSettings() {
  const db = await getDatabase();
  const [meta, preference] = await db.$transaction([
    db.appMeta.findUnique({ where: { id: LOCAL_ID }, select: { dataSchemaVersion: true, workspaceEpoch: true } }),
    db.preference.findUnique({ where: { id: LOCAL_ID }, select: preferenceSelect }),
  ]);

  if (!preference || meta?.dataSchemaVersion !== DATA_SCHEMA_VERSION) {
    throw new WorkspaceNotReadyError();
  }

  return { ...meta, ...preference, theme: themeSchema.parse(preference.theme) };
}

export async function saveTheme(theme: Theme, workspaceEpoch: string) {
  const db = await getDatabase();
  return withWriteGate(() => db.$transaction(async (tx) => {
    const meta = await tx.appMeta.findUnique({
      where: { id: LOCAL_ID },
      select: { dataSchemaVersion: true, workspaceEpoch: true },
    });
    if (meta?.dataSchemaVersion !== DATA_SCHEMA_VERSION) throw new WorkspaceNotReadyError();
    if (meta.workspaceEpoch !== workspaceEpoch) throw new WorkspaceReloadedError();

    const where = { id: LOCAL_ID };
    const preference = await tx.preference.findUnique({ where, select: preferenceSelect });
    if (!preference) throw new WorkspaceNotReadyError();
    if (preference.theme !== theme) await tx.preference.update({ where, data: { theme }, select: { id: true } });
    return { ...meta, ...preference, theme };
  }));
}

export async function savePreferences(
  input: { theme?: Theme; timezone?: string },
  workspaceEpoch: string,
) {
  const db = await getDatabase();
  return withWriteGate(() => db.$transaction(async (tx) => {
    const meta = await tx.appMeta.findUnique({
      where: { id: LOCAL_ID },
      select: { dataSchemaVersion: true, workspaceEpoch: true },
    });
    if (meta?.dataSchemaVersion !== DATA_SCHEMA_VERSION) throw new WorkspaceNotReadyError();
    if (meta.workspaceEpoch !== workspaceEpoch) throw new WorkspaceReloadedError();

    const where = { id: LOCAL_ID };
    const preference = await tx.preference.findUnique({ where, select: preferenceSelect });
    if (!preference) throw new WorkspaceNotReadyError();

    const nextTheme = input.theme ?? themeSchema.parse(preference.theme);
    const nextTimezone = input.timezone ?? preference.timezone;
    if (nextTheme !== preference.theme || nextTimezone !== preference.timezone) {
      await tx.preference.update({
        where,
        data: { theme: nextTheme, timezone: nextTimezone },
        select: { id: true },
      });
    }
    return { ...meta, theme: nextTheme, timezone: nextTimezone };
  }));
}

export async function readSettingsOverview() {
  const config = loadConfig();
  const db = await getDatabase();
  const [
    meta,
    preference,
    modules,
    activeModules,
    topics,
    activeTopics,
    outcomes,
    notes,
    activeNotes,
    resources,
    activeResources,
    illustrations,
    imageAgg,
    metadataUsage,
  ] = await db.$transaction([
    db.appMeta.findUnique({ where: { id: LOCAL_ID }, select: metaSelect }),
    db.preference.findUnique({ where: { id: LOCAL_ID }, select: preferenceSelect }),
    db.module.count(),
    db.module.count({ where: { archivedAt: null } }),
    db.topic.count(),
    db.topic.count({ where: { archivedAt: null, module: { archivedAt: null } } }),
    db.outcome.count(),
    db.note.count(),
    db.note.count({ where: { archivedAt: null } }),
    db.resource.count(),
    db.resource.count({ where: { archivedAt: null } }),
    db.illustration.count(),
    db.image.aggregate({ _count: { id: true }, _sum: { size: true } }),
    db.$queryRaw<{ total: bigint | number }[]>`
      SELECT
        COALESCE((SELECT SUM(length(CAST("bodyMarkdown" AS BLOB)) + length(CAST("title" AS BLOB)) + length(CAST("summary" AS BLOB))) FROM "Topic"), 0)
        + COALESCE((SELECT SUM(length(CAST("bodyMarkdown" AS BLOB)) + length(CAST("title" AS BLOB))) FROM "Note"), 0)
        + COALESCE((SELECT SUM(length(CAST("title" AS BLOB)) + COALESCE(length(CAST("notes" AS BLOB)), 0) + COALESCE(length(CAST("citation" AS BLOB)), 0)) FROM "Resource"), 0)
        AS total
    `,
  ]);

  if (!preference || !meta || meta.dataSchemaVersion !== DATA_SCHEMA_VERSION) {
    throw new WorkspaceNotReadyError();
  }

  const dbStat = await stat(config.databasePath).catch(() => null);
  const imageBytesUsed = imageAgg._sum.size ?? 0;
  const imageCount = imageAgg._count.id;
  const metadataBytesUsed = Number(metadataUsage[0]?.total ?? 0);

  return {
    appVersion: APP_VERSION,
    dataSchemaVersion: meta.dataSchemaVersion,
    seedVersion: meta.seedVersion,
    workspaceEpoch: meta.workspaceEpoch,
    theme: themeSchema.parse(preference.theme),
    timezone: preference.timezone,
    limits: {
      maxImageBytes: config.maxImageBytes,
      maxTotalImageBytes: config.maxTotalImageBytes,
      maxMetadataBytes: MAX_METADATA_BYTES,
      maxBackupBytes: config.maxBackupBytes,
    },
    storage: {
      imageCount,
      imageBytesUsed,
      imageBytesRemaining: Math.max(0, config.maxTotalImageBytes - imageBytesUsed),
      metadataBytesUsed,
      databaseFileBytes: dbStat?.size ?? null,
    },
    counts: {
      modules,
      activeModules,
      topics,
      activeTopics,
      outcomes,
      notes,
      activeNotes,
      resources,
      activeResources,
      illustrations,
      images: imageCount,
    },
    dataLocation: {
      mode: "local" as const,
      databaseFilename: basename(config.databasePath),
      recoverySubdir: "recovery",
      configuredVia: "DATA_DIR",
    },
  };
}
