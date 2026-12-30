import { topicPatch } from "../../../../lib/schemas/learning";
import { editTopic, readTopic } from "../../../../lib/server/learning";
import { learningJson, learningRead, learningWrite, recordId } from "../../../../lib/server/learning-http";

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: Context) {
  return learningRead(request, async (db) => learningJson({ data: await readTopic(db, recordId((await params).id)) }));
}

export function PATCH(request: Request, { params }: Context) {
  return learningWrite(request, topicPatch, async (tx, data) => editTopic(tx, recordId((await params).id), data));
}
