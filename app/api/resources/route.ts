import { resourceCreate } from "../../../lib/schemas/capture";
import { learningJson, learningRead, learningWrite, query, resourcesQuery } from "../../../lib/server/learning-http";
import { addResource, listResources } from "../../../lib/server/resources";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return learningRead(request, async (db) => learningJson(await listResources(db, query(resourcesQuery, request))));
}

export function POST(request: Request) {
  return learningWrite(request, resourceCreate, addResource, 201);
}
