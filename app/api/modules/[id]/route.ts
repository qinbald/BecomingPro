import { modulePatch } from "../../../../lib/schemas/learning";
import { editModule } from "../../../../lib/server/learning";
import { learningAction, learningWrite, recordId } from "../../../../lib/server/learning-http";

type Context = { params: Promise<{ id: string }> };

export function PATCH(request: Request, { params }: Context) {
  return learningWrite(request, modulePatch, async (tx, data) => editModule(tx, recordId((await params).id), data));
}

export function DELETE(request: Request, { params }: Context) {
  return learningAction(request, async (tx) => editModule(tx, recordId((await params).id), { archived: true }));
}
