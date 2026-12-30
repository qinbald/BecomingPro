import { preferencesPatchSchema } from "../../../../lib/schemas/backup";
import { idSchema } from "../../../../lib/schemas/learning";
import { HttpError, readMetadataJson } from "../../../../lib/server/http";
import { learningJson, learningRead, parseInput } from "../../../../lib/server/learning-http";
import { savePreferences, WorkspaceReloadedError } from "../../../../lib/server/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function PATCH(request: Request) {
  return learningRead(request, async () => {
    const epoch = parseInput(idSchema, request.headers.get("x-netpath-epoch"));
    const change = parseInput(preferencesPatchSchema, await readMetadataJson(request));
    try {
      const updated = await savePreferences(change, epoch);
      return learningJson({ data: updated });
    } catch (error) {
      if (error instanceof WorkspaceReloadedError) {
        throw new HttpError(409, "WORKSPACE_RELOADED", "Ruang kerja telah berubah. Muat ulang halaman.");
      }
      throw error;
    }
  });
}
