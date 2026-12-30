import { topicCreate } from "../../../lib/schemas/learning";
import { addTopic, listTopics } from "../../../lib/server/learning";
import { learningJson, learningRead, learningWrite, query, topicsQuery } from "../../../lib/server/learning-http";

export function GET(request: Request) {
  return learningRead(request, async (db) => learningJson(await listTopics(db, query(topicsQuery, request))));
}

export function POST(request: Request) {
  return learningWrite(request, topicCreate, addTopic, 201);
}
