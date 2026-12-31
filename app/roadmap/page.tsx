import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../components/layout/workspace-shell";
import { RoadmapClient, type RoadmapModule } from "../../components/roadmap/roadmap-client";
import type { LearningStatus } from "../../lib/learning/progress";
import { loadConfig } from "../../lib/server/config";
import { getDatabase } from "../../lib/server/db";
import { allowsLocalRequest } from "../../lib/server/guard";
import { readDashboard } from "../../lib/server/learning";
import { readSettings } from "../../lib/server/workspace";
import { recommendedReadyTopicIds } from "../../prisma/seed/netpath-curriculum-id";

export const dynamic = "force-dynamic";
const local = loadConfig();

type SearchParams = Promise<{ status?: string; moduleId?: string }>;

export default async function RoadmapPage({ searchParams }: { searchParams: SearchParams }) {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();
  const params = await searchParams;
  const settings = await readSettings();
  const db = await getDatabase();
  const dashboard = await readDashboard(db);

  const rawModules = await db.module.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      sortOrder: true,
      archivedAt: true,
      topics: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          moduleId: true,
          slug: true,
          title: true,
          summary: true,
          contentState: true,
          status: true,
          prerequisiteText: true,
          sortOrder: true,
          version: true,
          archivedAt: true,
          outcomes: {
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            select: { id: true, topicId: true, text: true, checked: true, sortOrder: true },
          },
        },
      },
    },
  });

  const initialModules: RoadmapModule[] = rawModules.map((mod) => ({
    ...mod,
    archivedAt: mod.archivedAt ? mod.archivedAt.toISOString() : null,
    topics: mod.topics.map((topic) => ({
      ...topic,
      contentState: topic.contentState as "OUTLINE" | "READY",
      status: topic.status as LearningStatus,
      archivedAt: topic.archivedAt ? topic.archivedAt.toISOString() : null,
    })),
  }));

  return (
    <WorkspaceShell theme={settings.theme} epoch={settings.workspaceEpoch}>
      <div className="page-header">
        <h1>Roadmap Kurikulum</h1>
        <p className="muted">
          14 modul terurut dengan status belajar mandiri, checklist kompetensi, dan pengelolaan modul/topik.
        </p>
      </div>

      <RoadmapClient
        epoch={settings.workspaceEpoch}
        initialModules={initialModules}
        initialStatusFilter={params.status ?? ""}
        initialModuleId={params.moduleId ?? ""}
        continueTopicId={dashboard.continue?.topicId ?? null}
        recommendedTopicIds={recommendedReadyTopicIds}
      />
    </WorkspaceShell>
  );
}
