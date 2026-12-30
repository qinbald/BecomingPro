import { illustrationPatch } from "../../../../lib/schemas/capture";
import { editIllustration, removeIllustration } from "../../../../lib/server/illustrations";
import { learningAction, learningWrite, recordId } from "../../../../lib/server/learning-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export function PATCH(request: Request, { params }: Context) {
  return learningWrite(
    request,
    illustrationPatch,
    async (tx, data) => editIllustration(tx, recordId((await params).id), data),
  );
}

export function DELETE(request: Request, { params }: Context) {
  return learningAction(request, async (tx) => removeIllustration(tx, recordId((await params).id)));
}
