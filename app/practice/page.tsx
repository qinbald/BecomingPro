import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../components/layout/workspace-shell";
import { PracticeWorkspace } from "../../components/practice/practice-workspace";
import type { JourneyMode } from "../../lib/practice/netpath-practice-logic";
import { idSchema } from "../../lib/schemas/learning";
import { loadConfig } from "../../lib/server/config";
import { getDatabase, prismaErrorCode, WorkspaceNotReadyError } from "../../lib/server/db";
import { allowsLocalRequest } from "../../lib/server/guard";
import { readSettings } from "../../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

type SearchParams = Promise<{
  tool?: string;
  mode?: string;
  topicId?: string;
}>;

export default async function PracticePage({ searchParams }: { searchParams: SearchParams }) {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();

  const resolvedParams = await searchParams;
  const initialTool = resolvedParams.tool === "packet" ? "packet" : "subnet";
  const initialMode: JourneyMode = resolvedParams.mode === "SAME_SUBNET" ? "SAME_SUBNET" : "CROSS_SUBNET";
  const requestedTopicId = idSchema.safeParse(resolvedParams.topicId).success ? resolvedParams.topicId! : null;

  let settings: Awaited<ReturnType<typeof readSettings>> | undefined;
  let topics: { id: string; title: string }[] = [];
  let linkedTopic: { id: string; title: string } | null = null;
  let setupRequired = false;

  try {
    settings = await readSettings();
    const db = await getDatabase();
    topics = await db.topic.findMany({
      where: { archivedAt: null, module: { archivedAt: null } },
      orderBy: [{ module: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, title: true },
    });
    if (requestedTopicId) {
      linkedTopic = topics.find((item) => item.id === requestedTopicId) ?? null;
    }
  } catch (error) {
    setupRequired = error instanceof WorkspaceNotReadyError || prismaErrorCode(error) === "P2021";
    if (!setupRequired) console.error("PRACTICE_READ_FAILED");
  }

  return (
    <WorkspaceShell theme={settings?.theme ?? "dark"} epoch={settings?.workspaceEpoch}>
      <div className="page-header">
        <h1>Latihan Interaktif Jaringan</h1>
        <p className="muted">
          Simulasi interaktif berjalan lokal di browser tanpa lalu lintas jaringan nyata. Hasil latihan tidak otomatis mengubah status penguasaan materi.
        </p>
      </div>

      {settings ? (
        <PracticeWorkspace
          epoch={settings.workspaceEpoch}
          topics={topics}
          initialTool={initialTool}
          initialMode={initialMode}
          linkedTopic={linkedTopic}
        />
      ) : (
        <section className="practice-card">
          <h2>Penyimpanan belum siap</h2>
          <p className="muted">
            {setupRequired
              ? "Jalankan pnpm db:migrate dan pnpm db:seed terlebih dahulu."
              : "Penyimpanan lokal tidak dapat dibuka. Periksa konfigurasi lalu muat ulang halaman."}
          </p>
        </section>
      )}
    </WorkspaceShell>
  );
}
