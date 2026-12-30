import { MAX_METADATA_BYTES } from "../../../../lib/schemas/backup";
import { idSchema } from "../../../../lib/schemas/learning";
import { restoreWorkspaceBackup } from "../../../../lib/server/backup";
import { readBoundedJsonBytes } from "../../../../lib/server/http";
import { learningJson, learningRead, localConfig, parseInput } from "../../../../lib/server/learning-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return learningRead(request, async (db) => {
    const epoch = parseInput(idSchema, request.headers.get("x-netpath-epoch"));
    const confirmation = request.headers.get("x-netpath-restore-confirm") ?? "";
    const incomingDigest = request.headers.get("x-netpath-incoming-digest") ?? "";
    const currentDigest = request.headers.get("x-netpath-current-digest") ?? "";
    const { bytes, text } = await readBoundedJsonBytes(request, localConfig.maxBackupBytes);

    const result = await restoreWorkspaceBackup(
      db,
      localConfig.dataDir,
      bytes,
      text,
      { epoch, confirmation, incomingDigest, currentDigest },
      {
        maxImageBytes: localConfig.maxImageBytes,
        maxTotalImageBytes: localConfig.maxTotalImageBytes,
        maxMetadataBytes: MAX_METADATA_BYTES,
        maxBackupBytes: localConfig.maxBackupBytes,
      },
    );
    return learningJson({ data: result });
  });
}
