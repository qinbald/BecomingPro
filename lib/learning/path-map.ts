import { getProgress, type LearningStatus } from "./progress";

export type PathTopicInput = {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  summary: string;
  contentState: "OUTLINE" | "READY";
  status: LearningStatus;
  prerequisiteText: string | null;
  outcomesDone?: number;
  outcomesTotal?: number;
};

export type PathModuleInput = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  topics: PathTopicInput[];
};

export type FoundationStepNode = {
  stepNumber: number;
  id: string;
  moduleId: string;
  moduleTitle: string;
  slug: string;
  title: string;
  summary: string;
  contentState: "OUTLINE" | "READY";
  status: LearningStatus;
  prerequisiteText: string | null;
  outcomesDone: number;
  outcomesTotal: number;
  isStart: boolean;
  isCurrent: boolean;
  isNext: boolean;
  priorUnmastered: { id: string; title: string }[];
};

export type ModulePathNode = {
  stepNumber: number;
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  totalTopics: number;
  understoodTopics: number;
  inProgressTopics: number;
  reviewTopics: number;
  readyTopics: number;
  progressPercent: number | null;
  state: LearningStatus;
  isStart: boolean;
  isCurrent: boolean;
  isNext: boolean;
  topics: {
    id: string;
    title: string;
    status: LearningStatus;
    contentState: "OUTLINE" | "READY";
  }[];
};

export type LearningPathData = {
  currentTopicId: string | null;
  currentTopicTitle: string | null;
  currentModuleTitle: string | null;
  currentStatus: LearningStatus | null;
  startTopic: { id: string; title: string; moduleTitle: string } | null;
  nextTopic: { id: string; title: string; moduleTitle: string } | null;
  foundationSteps: FoundationStepNode[];
  moduleNodes: ModulePathNode[];
};

export function resolveRecommendedTopicIds(
  allTopics: readonly Pick<PathTopicInput, "id" | "slug">[],
  recommendedIds: readonly string[],
): string[] {
  const firstBySlug = allTopics.find((t) => t.slug === "perangkat-dan-topologi");
  const ids = new Set(allTopics.map((t) => t.id));
  return recommendedIds
    .map((id, idx) => (idx === 0 && !ids.has(id) && firstBySlug ? firstBySlug.id : id))
    .filter((id) => ids.has(id));
}

export function buildLearningPathData(
  modules: readonly PathModuleInput[],
  recommendedTopicIds: readonly string[],
  continueTopicId: string | null,
): LearningPathData {
  const moduleById = new Map(modules.map((m) => [m.id, m]));
  const allTopics = modules.flatMap((m) => m.topics);
  const topicById = new Map(allTopics.map((t) => [t.id, t]));

  const resolvedRecIds = resolveRecommendedTopicIds(allTopics, recommendedTopicIds);
  const recTopics = resolvedRecIds
    .map((id) => topicById.get(id))
    .filter((t): t is PathTopicInput => Boolean(t));

  // Determine active/current topic across full curriculum
  const activeCurrentTopic =
    (continueTopicId ? topicById.get(continueTopicId) : null)
    ?? allTopics.find((t) => t.status === "IN_PROGRESS")
    ?? allTopics.find((t) => t.status === "NOT_STARTED")
    ?? allTopics.find((t) => t.status === "REVIEW")
    ?? allTopics[0]
    ?? null;

  // Determine current step within foundation path
  let currentFoundationIdx = recTopics.findIndex((t) => t.id === activeCurrentTopic?.id);
  if (currentFoundationIdx < 0 && recTopics.length > 0) {
    currentFoundationIdx = recTopics.findIndex((t) => t.status === "IN_PROGRESS");
    if (currentFoundationIdx < 0) currentFoundationIdx = recTopics.findIndex((t) => t.status === "NOT_STARTED");
    if (currentFoundationIdx < 0) currentFoundationIdx = recTopics.findIndex((t) => t.status === "REVIEW");
    if (currentFoundationIdx < 0) currentFoundationIdx = recTopics.length - 1;
  }

  let nextFoundationIdx = -1;
  if (currentFoundationIdx >= 0) {
    for (let i = currentFoundationIdx + 1; i < recTopics.length; i++) {
      if (recTopics[i].status !== "UNDERSTOOD") {
        nextFoundationIdx = i;
        break;
      }
    }
    if (nextFoundationIdx < 0 && currentFoundationIdx + 1 < recTopics.length) {
      nextFoundationIdx = currentFoundationIdx + 1;
    }
  }

  const foundationSteps: FoundationStepNode[] = recTopics.map((topic, idx) => {
    const priorUnmastered = recTopics
      .slice(0, idx)
      .filter((prev) => prev.status !== "UNDERSTOOD")
      .map((prev) => ({ id: prev.id, title: prev.title }));

    return {
      stepNumber: idx + 1,
      id: topic.id,
      moduleId: topic.moduleId,
      moduleTitle: moduleById.get(topic.moduleId)?.title ?? "",
      slug: topic.slug,
      title: topic.title,
      summary: topic.summary,
      contentState: topic.contentState,
      status: topic.status,
      prerequisiteText: topic.prerequisiteText,
      outcomesDone: topic.outcomesDone ?? 0,
      outcomesTotal: topic.outcomesTotal ?? 0,
      isStart: idx === 0,
      isCurrent: idx === currentFoundationIdx,
      isNext: idx === nextFoundationIdx,
      priorUnmastered,
    };
  });

  // Build 14-module journey
  let currentModIdx = modules.findIndex((m) => m.id === activeCurrentTopic?.moduleId);
  if (currentModIdx < 0 && modules.length > 0) {
    currentModIdx = modules.findIndex((m) => m.topics.some((t) => t.status === "IN_PROGRESS"));
    if (currentModIdx < 0) currentModIdx = modules.findIndex((m) => m.topics.some((t) => t.status !== "UNDERSTOOD"));
    if (currentModIdx < 0) currentModIdx = 0;
  }

  const nextModIdx = currentModIdx >= 0 && currentModIdx + 1 < modules.length ? currentModIdx + 1 : -1;

  const moduleNodes: ModulePathNode[] = modules.map((mod, idx) => {
    const totalTopics = mod.topics.length;
    const understoodTopics = mod.topics.filter((t) => t.status === "UNDERSTOOD").length;
    const inProgressTopics = mod.topics.filter((t) => t.status === "IN_PROGRESS").length;
    const reviewTopics = mod.topics.filter((t) => t.status === "REVIEW").length;
    const readyTopics = mod.topics.filter((t) => t.contentState === "READY").length;
    const progressPercent = getProgress(understoodTopics, totalTopics);

    let state: LearningStatus = "NOT_STARTED";
    if (totalTopics > 0 && understoodTopics === totalTopics) state = "UNDERSTOOD";
    else if (inProgressTopics > 0 || understoodTopics > 0) state = "IN_PROGRESS";
    else if (reviewTopics > 0) state = "REVIEW";

    return {
      stepNumber: idx + 1,
      id: mod.id,
      slug: mod.slug,
      title: mod.title,
      summary: mod.summary,
      totalTopics,
      understoodTopics,
      inProgressTopics,
      reviewTopics,
      readyTopics,
      progressPercent,
      state,
      isStart: idx === 0,
      isCurrent: idx === currentModIdx,
      isNext: idx === nextModIdx,
      topics: mod.topics.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        contentState: t.contentState,
      })),
    };
  });

  // Determine start & next topic summary
  const startCandidate = foundationSteps[0] ?? (allTopics[0]
    ? {
        id: allTopics[0].id,
        title: allTopics[0].title,
        moduleTitle: moduleById.get(allTopics[0].moduleId)?.title ?? "",
      }
    : null);

  let nextCandidate: { id: string; title: string; moduleTitle: string } | null = null;
  if (nextFoundationIdx >= 0 && foundationSteps[nextFoundationIdx]) {
    const step = foundationSteps[nextFoundationIdx];
    nextCandidate = { id: step.id, title: step.title, moduleTitle: step.moduleTitle };
  } else if (activeCurrentTopic) {
    const curAllIdx = allTopics.findIndex((t) => t.id === activeCurrentTopic.id);
    const nextInAll = allTopics.slice(curAllIdx + 1).find((t) => t.status !== "UNDERSTOOD") ?? allTopics[curAllIdx + 1];
    if (nextInAll) {
      nextCandidate = {
        id: nextInAll.id,
        title: nextInAll.title,
        moduleTitle: moduleById.get(nextInAll.moduleId)?.title ?? "",
      };
    }
  }

  return {
    currentTopicId: activeCurrentTopic?.id ?? null,
    currentTopicTitle: activeCurrentTopic?.title ?? null,
    currentModuleTitle: activeCurrentTopic ? (moduleById.get(activeCurrentTopic.moduleId)?.title ?? null) : null,
    currentStatus: activeCurrentTopic?.status ?? null,
    startTopic: startCandidate
      ? { id: startCandidate.id, title: startCandidate.title, moduleTitle: startCandidate.moduleTitle }
      : null,
    nextTopic: nextCandidate,
    foundationSteps,
    moduleNodes,
  };
}
