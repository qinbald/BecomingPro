import { learningJson, learningRead, query, searchQuery } from "../../../lib/server/learning-http";
import { searchWorkspace } from "../../../lib/server/search";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return learningRead(request, async (db) => {
    const params = query(searchQuery, request);
    return learningJson({ data: await searchWorkspace(db, params) });
  });
}
