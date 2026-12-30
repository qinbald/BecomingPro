import { z } from "zod";
import { markOpened } from "../../../../../lib/server/learning";
import { learningWrite, recordId } from "../../../../../lib/server/learning-http";

const empty = z.strictObject({});

export function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return learningWrite(request, empty, async (tx) => markOpened(tx, recordId((await params).id)));
}
