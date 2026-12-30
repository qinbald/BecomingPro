import { readDashboard } from "../../../lib/server/learning";
import { learningJson, learningRead } from "../../../lib/server/learning-http";

export function GET(request: Request) {
  return learningRead(request, async (db) => learningJson({ data: await readDashboard(db) }));
}
