import { PRIVATE_HEADERS } from "../../../../../lib/server/http";
import { learningRead, recordId } from "../../../../../lib/server/learning-http";
import { exportNoteMarkdown } from "../../../../../lib/server/notes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: Context) {
  return learningRead(request, async (db) => {
    const exported = await exportNoteMarkdown(db, recordId((await params).id));
    return new Response(new Uint8Array(exported.bytes), {
      status: 200,
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Length": String(exported.bytes.byteLength),
        "Content-Disposition": `attachment; filename="${exported.filename}"`,
      },
    });
  });
}
