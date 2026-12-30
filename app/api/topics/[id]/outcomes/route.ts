import { outcomeCreate } from "../../../../../lib/schemas/learning";
import { addOutcome, listOutcomes } from "../../../../../lib/server/learning";
import { learningJson, learningRead, learningWrite, recordId } from "../../../../../lib/server/learning-http";

type Context = { params: Promise<{ id: string }> };

export function GET(request: Request, { params }: Context) {
  return learningRead(request, async (db) => learningJson({ data: await listOutcomes(db, recordId((await params).id)) }));
}

export function POST(request: Request, { params }: Context) {
  return learningWrite(request, outcomeCreate, async (tx, data) => addOutcome(tx, recordId((await params).id), data), 201);
}
