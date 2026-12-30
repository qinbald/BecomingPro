import { randomUUID } from "node:crypto";
import { z } from "zod";
import { themeChangeSchema } from "../../../lib/schemas/settings";
import { loadConfig } from "../../../lib/server/config";
import { prismaErrorCode, WorkspaceNotReadyError } from "../../../lib/server/db";
import { allowsLocalRequest } from "../../../lib/server/guard";
import { errorResponse, HttpError, localAccessDenied, PRIVATE_HEADERS, readMetadataJson } from "../../../lib/server/http";
import { WriteBusyError } from "../../../lib/server/mutation-gate";
import { readSettings, saveTheme, WorkspaceReloadedError } from "../../../lib/server/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const local = loadConfig();

function settingsError(error: unknown) {
  if (error instanceof HttpError) return errorResponse(error);
  if (error instanceof WorkspaceReloadedError) {
    return errorResponse(new HttpError(409, "WORKSPACE_RELOADED", "Ruang kerja telah berubah. Muat ulang halaman."));
  }
  const code = prismaErrorCode(error);
  if (error instanceof WorkspaceNotReadyError || code === "P2021") {
    return errorResponse(new HttpError(503, "WORKSPACE_NOT_READY", "Siapkan penyimpanan dengan migrasi dan seed."));
  }
  if (error instanceof WriteBusyError || code === "P1008" || code === "SQLITE_BUSY") {
    return errorResponse(new HttpError(503, "DATABASE_BUSY", "Penyimpanan sedang sibuk. Coba lagi."));
  }
  const requestId = randomUUID();
  console.error("SETTINGS_FAILED", requestId);
  return errorResponse(new HttpError(500, "SETTINGS_FAILED", "Pengaturan tidak dapat diproses."), requestId);
}

export async function GET(request: Request) {
  if (!allowsLocalRequest(request.headers, request.method, local)) return localAccessDenied();
  try {
    return Response.json({ data: await readSettings() }, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return settingsError(error);
  }
}

export async function PATCH(request: Request) {
  if (!allowsLocalRequest(request.headers, request.method, local)) return localAccessDenied();
  try {
    const change = themeChangeSchema.safeParse(await readMetadataJson(request));
    const epoch = z.uuid().safeParse(request.headers.get("x-netpath-epoch"));
    if (!change.success || !epoch.success) {
      throw new HttpError(422, "INVALID_SETTINGS", "Pilih tema yang valid atau muat ulang halaman.");
    }
    const data = await saveTheme(change.data.theme, epoch.data);
    return Response.json({ data }, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return settingsError(error);
  }
}
