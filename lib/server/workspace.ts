import "server-only";

import { themeSchema, type Theme } from "../schemas/settings.ts";
import { DATA_SCHEMA_VERSION, getDatabase, LOCAL_ID, WorkspaceNotReadyError } from "./db.ts";
import { withWriteGate } from "./mutation-gate.ts";

export class WorkspaceReloadedError extends Error {}

const metaSelect = { dataSchemaVersion: true, workspaceEpoch: true };
const preferenceSelect = { theme: true, timezone: true };

export async function readSettings() {
  const db = await getDatabase();
  const [meta, preference] = await db.$transaction([
    db.appMeta.findUnique({ where: { id: LOCAL_ID }, select: metaSelect }),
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
    const meta = await tx.appMeta.findUnique({ where: { id: LOCAL_ID }, select: metaSelect });
    if (meta?.dataSchemaVersion !== DATA_SCHEMA_VERSION) throw new WorkspaceNotReadyError();
    if (meta.workspaceEpoch !== workspaceEpoch) throw new WorkspaceReloadedError();

    const where = { id: LOCAL_ID };
    const preference = await tx.preference.findUnique({ where, select: preferenceSelect });
    if (!preference) throw new WorkspaceNotReadyError();
    if (preference.theme !== theme) await tx.preference.update({ where, data: { theme }, select: { id: true } });
    return { ...meta, ...preference, theme };
  }));
}
