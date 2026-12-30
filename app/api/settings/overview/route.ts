import { learningJson, learningRead } from "../../../../lib/server/learning-http";
import { readSettingsOverview } from "../../../../lib/server/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return learningRead(request, async () => learningJson({ data: await readSettingsOverview() }));
}
