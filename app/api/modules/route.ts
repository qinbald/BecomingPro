import { moduleCreate } from "../../../lib/schemas/learning";
import { addModule, listModules } from "../../../lib/server/learning";
import { learningJson, learningRead, learningWrite, modulesQuery, query } from "../../../lib/server/learning-http";

export function GET(request: Request) {
  return learningRead(request, async (db) => {
    const { includeArchived, limit, offset } = query(modulesQuery, request);
    return learningJson(await listModules(db, includeArchived, limit, offset));
  });
}

export function POST(request: Request) {
  return learningWrite(request, moduleCreate, addModule, 201);
}
