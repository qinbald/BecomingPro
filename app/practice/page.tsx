import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeSelect } from "../../components/layout/theme-select";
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
    <div className="workspace" id="workspace" data-theme={settings?.theme ?? "dark"}>
      <a className="skip-link" href="#main">Langsung ke konten</a>
      <header className="topbar">
        <div className="frame flex items-center justify-between gap-4">
          <div className="topbar-brand">
            <Link href="/" className="wordmark">NetPath</Link>
            <nav className="topbar-nav" aria-label="Navigasi utama">
              <Link href="/" className="nav-link">Beranda</Link>
              <Link href="/practice" className="nav-link active" aria-current="page">Latihan</Link>
              <Link href="/settings" className="nav-link">Pengaturan</Link>
            </nav>
          </div>
          {settings && <ThemeSelect initialTheme={settings.theme} epoch={settings.workspaceEpoch} />}
        </div>
      </header>

      <main className="frame page-content" id="main" tabIndex={-1}>
        <div className="page-header">
          <h1>Latihan Interaktif Jaringan</h1>
          <p className="muted">
            Alat praktik berjalan lokal di browser tanpa lalu lintas jaringan nyata. Hasil latihan tidak otomatis mengubah status penguasaan materi.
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
          <section className="storage-panel">
            <h2>Penyimpanan belum siap</h2>
            <p className="muted">
              {setupRequired
                ? "Jalankan pnpm db:migrate dan pnpm db:seed terlebih dahulu."
                : "Penyimpanan lokal tidak dapat dibuka. Periksa konfigurasi lalu muat ulang halaman."}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
