import { headers } from "next/headers";
import { getConceptMap } from "../../../lib/learning/concept-maps";
import { getPracticeReminder } from "../../../lib/learning/practice-reminders";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../../components/layout/workspace-shell";
import { TopicHubClient, type HubTab, type HubTopicData } from "../../../components/learning/topic-hub-client";
import type { LearningStatus } from "../../../lib/learning/progress";
import { getPracticeLinksForTopic } from "../../../lib/practice/helpers";
import type { BuiltinDiagramKey } from "../../../lib/schemas/capture";
import { idSchema } from "../../../lib/schemas/learning";
import { loadConfig } from "../../../lib/server/config";
import { getDatabase } from "../../../lib/server/db";
import { allowsLocalRequest } from "../../../lib/server/guard";
import { HttpError } from "../../../lib/server/http";
import { readTopic } from "../../../lib/server/learning";
import { readSettings } from "../../../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

const VALID_TABS = new Set<HubTab>(["materi", "visual", "catatan", "referensi", "latihan", "checklist"]);

type Context = {
  params: Promise<{ topicId: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export default async function TopicHubPage({ params, searchParams }: Context) {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();

  const parsedId = idSchema.safeParse((await params).topicId);
  if (!parsedId.success) notFound();
  const queryTab = (await searchParams).tab as HubTab | undefined;
  const initialTab: HubTab = queryTab && VALID_TABS.has(queryTab) ? queryTab : "materi";

  const settings = await readSettings();
  const db = await getDatabase();
  let topic: Awaited<ReturnType<typeof readTopic>>;
  try {
    topic = await readTopic(db, parsedId.data);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  const relatedTopics = await db.topic.findMany({
    where: { moduleId: topic.moduleId, id: { not: topic.id }, archivedAt: null },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    take: 6,
    select: { id: true, title: true, contentState: true },
  });

  const practiceLinks = getPracticeLinksForTopic(topic.id, topic.slug);

  const hubTopic: HubTopicData = {
    id: topic.id,
    moduleId: topic.moduleId,
    slug: topic.slug,
    title: topic.title,
    summary: topic.summary,
    bodyMarkdown: topic.bodyMarkdown,
    contentState: topic.contentState as "OUTLINE" | "READY",
    status: topic.status as LearningStatus,
    prerequisiteText: topic.prerequisiteText,
    sortOrder: topic.sortOrder,
    bookmarked: topic.bookmarked,
    version: topic.version,
    archivedAt: topic.archivedAt ? topic.archivedAt.toISOString() : null,
    effectivelyArchived: topic.effectivelyArchived,
    module: {
      id: topic.module.id,
      title: topic.module.title,
      archivedAt: topic.module.archivedAt ? topic.module.archivedAt.toISOString() : null,
    },
    selfChecks: topic.selfChecks,
    selfChecksInvalid: topic.selfChecksInvalid,
    outcomes: topic.outcomes,
    illustrations: topic.illustrations.map((il) => ({
      id: il.id,
      topicId: il.topicId,
      title: il.title,
      alt: il.alt,
      caption: il.caption,
      kind: il.kind as "BUILTIN" | "IMAGE" | "LINK",
      diagramKey: il.diagramKey as BuiltinDiagramKey | null,
      imageId: il.imageId,
      imageUrl: il.imageUrl,
      image: il.image
        ? {
            id: il.image.id,
            originalName: il.image.originalName,
            mime: il.image.mime,
            size: il.image.size,
            sha256: il.image.sha256,
          }
        : null,
      externalUrl: il.externalUrl,
      source: il.source,
      sortOrder: il.sortOrder,
      origin: il.origin,
    })),
    notes: topic.notes.map((n) => ({
      id: n.id,
      title: n.title,
      kind: n.kind as "GENERAL" | "PRACTICE",
      tagText: n.tagText,
      pinned: n.pinned,
      updatedAt: n.updatedAt.toISOString(),
    })),
    resources: topic.resources.map((r) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      url: r.url,
      citation: r.citation,
      notes: r.notes,
      attribution: r.attribution,
      studyStatus: r.studyStatus as "SAVED" | "READ",
      origin: r.origin,
    })),
  };

  return (
    <WorkspaceShell theme={settings.theme}>
      <TopicHubClient
        key={`${topic.id}:${initialTab}`}
        epoch={settings.workspaceEpoch}
        timezone={settings.timezone}
        initialTopic={hubTopic}
        reminder={getPracticeReminder(topic.id, topic.slug)}
        concept={getConceptMap(topic.id, topic.slug)}
        initialTab={initialTab}
        practiceLinks={practiceLinks}
        relatedTopics={relatedTopics}
      />
    </WorkspaceShell>
  );
}
