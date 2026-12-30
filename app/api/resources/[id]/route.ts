import { resourcePatch } from "../../../../lib/schemas/capture";
import {
  learningAction,
  learningJson,
  learningRead,
  learningWrite,
  recordId,
} from "../../../../lib/server/learning-http";
import { archiveResource, editResource, readResource } from "../../../../lib/server/resources";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: Context) {
  return learningRead(request, async (db) => learningJson({ data: await readResource(db, recordId((await params).id)) }));
}

export function PATCH(request: Request, { params }: Context) {
  return learningWrite(request, resourcePatch, async (tx, data) => editResource(tx, recordId((await params).id), data));
}

export function DELETE(request: Request, { params }: Context) {
  return learningAction(request, async (tx) => archiveResource(tx, recordId((await params).id)));
}
