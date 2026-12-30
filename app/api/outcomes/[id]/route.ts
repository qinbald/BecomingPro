import { outcomePatch } from "../../../../lib/schemas/learning";
import { editOutcome, removeOutcome } from "../../../../lib/server/learning";
import { learningAction, learningWrite, recordId } from "../../../../lib/server/learning-http";

type Context = { params: Promise<{ id: string }> };

export function PATCH(request: Request, { params }: Context) {
  return learningWrite(request, outcomePatch, async (tx, data) => editOutcome(tx, recordId((await params).id), data));
}

export function DELETE(request: Request, { params }: Context) {
  return learningAction(request, async (tx) => removeOutcome(tx, recordId((await params).id)));
}
