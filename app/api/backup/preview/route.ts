import { MAX_METADATA_BYTES } from "../../../../lib/schemas/backup";
import { idSchema } from "../../../../lib/schemas/learning";
import { previewWorkspaceBackup } from "../../../../lib/server/backup";
import { readBoundedJsonBytes } from "../../../../lib/server/http";
import { learningJson, learningRead, localConfig, parseInput } from "../../../../lib/server/learning-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return learningRead(request, async (db) => {
    const epoch = parseInput(idSchema, request.headers.get("x-netpath-epoch"));
    const { bytes, text } = await readBoundedJsonBytes(request, localConfig.maxBackupBytes);
    const preview = await previewWorkspaceBackup(db, bytes, text, epoch, {
      maxImageBytes: localConfig.maxImageBytes,
      maxTotalImageBytes: localConfig.maxTotalImageBytes,
      maxMetadataBytes: MAX_METADATA_BYTES,
      maxBackupBytes: localConfig.maxBackupBytes,
    });
    return learningJson({ data: preview });
  });
}
