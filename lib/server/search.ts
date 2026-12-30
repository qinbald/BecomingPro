import type { PrismaClient } from "../../generated/prisma/client.ts";
import { makeSearchSnippet, rankTextMatch, type SearchMatchTier } from "../learning/search.ts";
import { resourceOriginForId } from "./resources.ts";

export type SearchEntityFilter = "all" | "topic" | "note" | "resource";

type Ranked<T> = { tier: SearchMatchTier; item: T };

function compareText(a: string, b: string) {
  return a.localeCompare(b, "id");
}

export async function searchWorkspace(
  db: PrismaClient,
  params: { q: string; type: SearchEntityFilter; limit: number; offset: number },
) {
  const query = params.q.trim();
  const empty = {
    query: "",
    topics: { items: [], total: 0 },
    notes: { items: [], total: 0 },
    resources: { items: [], total: 0 },
  };
  if (!query) return empty;

  const includeTopics = params.type === "all" || params.type === "topic";
  const includeNotes = params.type === "all" || params.type === "note";
  const includeResources = params.type === "all" || params.type === "resource";

  const [topicRows, noteRows, resourceRows] = await db.$transaction([
    includeTopics
      ? db.topic.findMany({
          where: { archivedAt: null, module: { archivedAt: null } },
          select: {
            id: true,
            moduleId: true,
            slug: true,
            title: true,
            summary: true,
            bodyMarkdown: true,
            contentState: true,
            status: true,
            module: { select: { title: true } },
          },
        })
      : db.topic.findMany({ where: { id: "__none__" }, select: { id: true, moduleId: true, slug: true, title: true, summary: true, bodyMarkdown: true, contentState: true, status: true, module: { select: { title: true } } } }),
    includeNotes
      ? db.note.findMany({
          where: { archivedAt: null },
          select: {
            id: true,
            topicId: true,
            title: true,
            bodyMarkdown: true,
            kind: true,
            tagText: true,
            pinned: true,
            updatedAt: true,
            topic: { select: { title: true, archivedAt: true, module: { select: { archivedAt: true } } } },
          },
        })
      : db.note.findMany({ where: { id: "__none__" }, select: { id: true, topicId: true, title: true, bodyMarkdown: true, kind: true, tagText: true, pinned: true, updatedAt: true, topic: { select: { title: true, archivedAt: true, module: { select: { archivedAt: true } } } } } }),
    includeResources
      ? db.resource.findMany({
          where: { archivedAt: null },
          select: {
            id: true,
            topicId: true,
            title: true,
            type: true,
            url: true,
            citation: true,
            notes: true,
            attribution: true,
            studyStatus: true,
            topic: { select: { title: true, archivedAt: true, module: { select: { archivedAt: true } } } },
          },
        })
      : db.resource.findMany({ where: { id: "__none__" }, select: { id: true, topicId: true, title: true, type: true, url: true, citation: true, notes: true, attribution: true, studyStatus: true, topic: { select: { title: true, archivedAt: true, module: { select: { archivedAt: true } } } } } }),
  ]);

  const rankedTopics: Ranked<{
    id: string;
    type: "topic";
    title: string;
    snippet: string;
    href: string;
    moduleId: string;
    moduleTitle: string;
    contentState: string;
    status: string;
  }>[] = [];

  for (const row of topicRows) {
    const match = rankTextMatch(query, row.title, [row.summary, row.bodyMarkdown]);
    if (!match) continue;
    rankedTopics.push({
      tier: match.tier,
      item: {
        id: row.id,
        type: "topic",
        title: row.title,
        snippet: makeSearchSnippet(match.snippetSource, query),
        href: `/learn/${row.id}`,
        moduleId: row.moduleId,
        moduleTitle: row.module.title,
        contentState: row.contentState,
        status: row.status,
      },
    });
  }
  rankedTopics.sort((a, b) =>
    a.tier - b.tier || compareText(a.item.title, b.item.title) || a.item.id.localeCompare(b.item.id));

  const rankedNotes: (Ranked<{
    id: string;
    type: "note";
    title: string;
    snippet: string;
    href: string;
    kind: string;
    tagText: string | null;
    pinned: boolean;
    topicId: string | null;
    topicTitle: string | null;
    topicArchived: boolean;
    updatedAt: Date;
  }> & { updatedMs: number })[] = [];

  for (const row of noteRows) {
    const match = rankTextMatch(query, row.title, [row.tagText, row.bodyMarkdown]);
    if (!match) continue;
    rankedNotes.push({
      tier: match.tier,
      updatedMs: row.updatedAt.getTime(),
      item: {
        id: row.id,
        type: "note",
        title: row.title,
        snippet: makeSearchSnippet(match.snippetSource, query),
        href: `/notes?id=${row.id}`,
        kind: row.kind,
        tagText: row.tagText,
        pinned: row.pinned,
        topicId: row.topicId,
        topicTitle: row.topic?.title ?? null,
        topicArchived: Boolean(row.topic && (row.topic.archivedAt || row.topic.module.archivedAt)),
        updatedAt: row.updatedAt,
      },
    });
  }
  rankedNotes.sort((a, b) =>
    a.tier - b.tier
    || Number(b.item.pinned) - Number(a.item.pinned)
    || b.updatedMs - a.updatedMs
    || a.item.id.localeCompare(b.item.id));

  const rankedResources: Ranked<{
    id: string;
    type: "resource";
    title: string;
    snippet: string;
    href: string;
    resourceType: string;
    studyStatus: string;
    origin: "BUILTIN" | "USER";
    url: string | null;
    topicId: string | null;
    topicTitle: string | null;
    topicArchived: boolean;
  }>[] = [];

  for (const row of resourceRows) {
    const match = rankTextMatch(query, row.title, [row.notes, row.citation, row.attribution]);
    if (!match) continue;
    rankedResources.push({
      tier: match.tier,
      item: {
        id: row.id,
        type: "resource",
        title: row.title,
        snippet: makeSearchSnippet(match.snippetSource, query),
        href: `/resources?id=${row.id}`,
        resourceType: row.type,
        studyStatus: row.studyStatus,
        origin: resourceOriginForId(row.id),
        url: row.url,
        topicId: row.topicId,
        topicTitle: row.topic?.title ?? null,
        topicArchived: Boolean(row.topic && (row.topic.archivedAt || row.topic.module.archivedAt)),
      },
    });
  }
  rankedResources.sort((a, b) =>
    a.tier - b.tier || compareText(a.item.title, b.item.title) || a.item.id.localeCompare(b.item.id));

  return {
    query,
    topics: {
      items: rankedTopics.slice(params.offset, params.offset + params.limit).map((r) => r.item),
      total: rankedTopics.length,
    },
    notes: {
      items: rankedNotes.slice(params.offset, params.offset + params.limit).map((r) => r.item),
      total: rankedNotes.length,
    },
    resources: {
      items: rankedResources.slice(params.offset, params.offset + params.limit).map((r) => r.item),
      total: rankedResources.length,
    },
  };
}
