import { MAX_METADATA_BYTES } from "../../../../lib/schemas/backup";
import { exportWorkspaceBackup } from "../../../../lib/server/backup";
import { PRIVATE_HEADERS } from "../../../../lib/server/http";
import { learningRead, localConfig } from "../../../../lib/server/learning-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return learningRead(request, async (db) => {
    const exported = await exportWorkspaceBackup(db, {
      maxImageBytes: localConfig.maxImageBytes,
      maxTotalImageBytes: localConfig.maxTotalImageBytes,
      maxMetadataBytes: MAX_METADATA_BYTES,
      maxBackupBytes: localConfig.maxBackupBytes,
    });
    return new Response(new Uint8Array(exported.bytes), {
      status: 200,
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": String(exported.bytes.byteLength),
        "Content-Disposition": `attachment; filename="${exported.filename}"`,
        "X-NetPath-Snapshot-Digest": exported.digest,
      },
    });
  });
}
