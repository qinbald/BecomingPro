import { noteCreate } from "../../../lib/schemas/capture";
import { learningJson, learningRead, learningWrite, notesQuery, query } from "../../../lib/server/learning-http";
import { addNote, listNotes } from "../../../lib/server/notes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return learningRead(request, async (db) => learningJson(await listNotes(db, query(notesQuery, request))));
}

export function POST(request: Request) {
  return learningWrite(request, noteCreate, addNote, 201);
}
