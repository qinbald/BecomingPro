import { PRIVATE_HEADERS } from "../../../../lib/server/http";
import { readImageBinary } from "../../../../lib/server/illustrations";
import { learningRead, recordId } from "../../../../lib/server/learning-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: Context) {
  return learningRead(request, async (db) => {
    const image = await readImageBinary(db, recordId((await params).id));
    return new Response(new Uint8Array(image.bytes), {
      status: 200,
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": image.mime,
        "Content-Length": String(image.size),
        "Content-Disposition": "inline",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cross-Origin-Resource-Policy": "same-origin",
      },
    });
  });
}
