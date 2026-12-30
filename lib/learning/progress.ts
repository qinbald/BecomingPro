import type { z } from "zod";
import type { statusSchema } from "../schemas/learning.ts";

export type LearningStatus = z.infer<typeof statusSchema>;
type StudyTopic = { id: string; status: string };

export function getProgress(topics: readonly StudyTopic[]) {
  const activeCount = topics.length;
  const understoodCount = topics.filter(({ status }) => status === "UNDERSTOOD").length;
  const reviewCount = topics.filter(({ status }) => status === "REVIEW").length;
  return { activeCount, understoodCount, reviewCount,
    progressPercent: activeCount ? Math.round(100 * understoodCount / activeCount) : null };
}

export function getContinue(topics: readonly StudyTopic[], lastOpenedTopicId?: string | null) {
  const last = topics.find(({ id, status }) => id === lastOpenedTopicId && status !== "UNDERSTOOD");
  if (last) return { topicId: last.id, reason: "LAST_OPENED" };
  const priorities = [
    ["IN_PROGRESS", "IN_PROGRESS"], ["NOT_STARTED", "NOT_STARTED"],
    ["REVIEW", "REVIEW"], ["UNDERSTOOD", "REVISIT"],
  ] as const;
  for (const [status, reason] of priorities) {
    const topic = topics.find((row) => row.status === status);
    if (topic) return { topicId: topic.id, reason };
  }
  return null;
}
