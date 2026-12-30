import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../components/layout/workspace-shell";
import { LibraryClient, type LibraryTopicItem } from "../../components/learning/library-client";
import type { LearningStatus } from "../../lib/learning/progress";
import { loadConfig } from "../../lib/server/config";
import { getDatabase } from "../../lib/server/db";
import { allowsLocalRequest } from "../../lib/server/guard";
import { readSettings } from "../../lib/server/workspace";
import { recommendedReadyTopicIds } from "../../prisma/seed/netpath-curriculum-id";

export const dynamic = "force-dynamic";
const local = loadConfig();

export default async function LibraryPage() {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();

  const settings = await readSettings();
  const db = await getDatabase();
  const [modules, rawTopics] = await db.$transaction([
    db.module.findMany({
      where: { archivedAt: null },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, title: true },
    }),
    db.topic.findMany({
      where: { archivedAt: null, module: { archivedAt: null } },
      orderBy: [{ module: { sortOrder: "asc" } }, { moduleId: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        moduleId: true,
        slug: true,
        title: true,
        summary: true,
        contentState: true,
        status: true,
        bookmarked: true,
        module: { select: { title: true } },
      },
    }),
  ]);

  const topics: LibraryTopicItem[] = rawTopics.map((t) => ({
    id: t.id,
    moduleId: t.moduleId,
    moduleTitle: t.module.title,
    slug: t.slug,
    title: t.title,
    summary: t.summary,
    contentState: t.contentState as "OUTLINE" | "READY",
    status: t.status as LearningStatus,
    bookmarked: t.bookmarked,
  }));

  // Resolve any legacy Phase 0 topic ID by slug so recommended path always links cleanly
  const firstTopicBySlug = rawTopics.find((t) => t.slug === "perangkat-dan-topologi");
  const resolvedRecommendedIds = recommendedReadyTopicIds.map((id, idx) =>
    idx === 0 && !rawTopics.some((t) => t.id === id) && firstTopicBySlug ? firstTopicBySlug.id : id,
  );

  return (
    <WorkspaceShell theme={settings.theme} epoch={settings.workspaceEpoch}>
      <div className="page-header">
        <h1>Perpustakaan Materi</h1>
        <p className="muted">
          Jelajahi 10 materi fondasi siap baca dan 80 kerangka (outline) untuk dipelajari dan dikembangkan.
        </p>
      </div>

      <LibraryClient
        modules={modules}
        topics={topics}
        recommendedIds={resolvedRecommendedIds}
      />
    </WorkspaceShell>
  );
}
