import { noteDeleteBody, notePatch } from "../../../../lib/schemas/capture";
import {
  learningJson,
  learningOptionalWrite,
  learningRead,
  learningWrite,
  recordId,
} from "../../../../lib/server/learning-http";
import { archiveNote, editNote, readNote } from "../../../../lib/server/notes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: Context) {
  return learningRead(request, async (db) => learningJson({ data: await readNote(db, recordId((await params).id)) }));
}

export function PATCH(request: Request, { params }: Context) {
  return learningWrite(request, notePatch, async (tx, data) => editNote(tx, recordId((await params).id), data));
}

export function DELETE(request: Request, { params }: Context) {
  return learningOptionalWrite(
    request,
    noteDeleteBody,
    async (tx, data) => archiveNote(tx, recordId((await params).id), data?.expectedVersion),
    204,
  );
}
