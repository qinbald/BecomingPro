import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../components/layout/workspace-shell";
import { Icon } from "../components/ui/icons";
import { CONTINUE_REASON_TEXT, formatIndonesianDate } from "../lib/learning/labels";
import { loadConfig } from "../lib/server/config";
import { getDatabase, prismaErrorCode, WorkspaceNotReadyError } from "../lib/server/db";
import { allowsLocalRequest } from "../lib/server/guard";
import { readDashboard } from "../lib/server/learning";
import { readSettings } from "../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

export default async function DashboardPage() {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();

  let settings: Awaited<ReturnType<typeof readSettings>> | undefined;
  let dashboard: Awaited<ReturnType<typeof readDashboard>> | undefined;
  let continueTopic: {
    id: string;
    title: string;
    summary: string;
    contentState: string;
    module: { title: string };
  } | null = null;
  let setupRequired = false;

  try {
    settings = await readSettings();
    const db = await getDatabase();
    dashboard = await readDashboard(db);
    if (dashboard.continue) {
      continueTopic = await db.topic.findUnique({
        where: { id: dashboard.continue.topicId },
        select: { id: true, title: true, summary: true, contentState: true, module: { select: { title: true } } },
      });
    }
  } catch (error) {
    setupRequired = error instanceof WorkspaceNotReadyError || prismaErrorCode(error) === "P2021";
    if (!setupRequired) console.error("DASHBOARD_READ_FAILED");
  }

  return (
    <WorkspaceShell theme={settings?.theme ?? "dark"}>
      <header className="page-header study-page-heading"><h1>Ruang belajar jaringan</h1></header>
      {!settings || !dashboard ? (
        <section className="practice-card">
          <h2>Penyimpanan belum siap</h2>
          <p className="muted">
            {setupRequired
              ? "Jalankan pnpm db:migrate dan pnpm db:seed, lalu muat ulang halaman."
              : "Penyimpanan lokal tidak dapat dibuka. Periksa konfigurasi lalu muat ulang halaman."}
          </p>
        </section>
      ) : (
        <>
          <div className="study-home-grid">
            {dashboard.continue && continueTopic ? (
              <section className="continue-card study-hero" aria-labelledby="continue-heading">
                <svg className="study-hero-diagram" viewBox="0 0 320 250" aria-hidden="true">
                  <g fill="none" stroke="currentColor" strokeWidth="1.25">
                    <path d="M84 65H212V184H84ZM84 65L154 124 212 65M84 184L154 124 212 184M154 124H278M154 124V30M154 124V222M42 124H154" />
                    <path d="M212 65l66 59-66 60M84 65 42 124l42 60" strokeDasharray="4 5" />
                  </g>
                  <g fill="var(--surface)" stroke="currentColor" strokeWidth="2">
                    <circle cx="84" cy="65" r="9" /><circle cx="212" cy="65" r="9" />
                    <circle cx="84" cy="184" r="9" /><circle cx="212" cy="184" r="9" />
                    <circle cx="154" cy="30" r="5" /><circle cx="154" cy="222" r="5" />
                    <circle cx="42" cy="124" r="6" /><circle cx="278" cy="124" r="6" />
                    <rect x="137" y="107" width="34" height="34" rx="8" />
                  </g>
                  <path d="M145 119h18m-18 5h18m-18 5h18" stroke="currentColor" strokeWidth="2" />
                </svg>
                <div className="study-hero-content">
                  <div className="row-inline">
                    <span className="study-card-icon"><Icon name="learn" /></span>
                    <p className="muted text-sm">Lanjut belajar · {continueTopic.module.title}</p>
                  </div>
                  <h2 id="continue-heading">{continueTopic.title}</h2>
                  {continueTopic.contentState === "OUTLINE" && <span className="badge-muted">Outline</span>}
                  <p className="muted">{continueTopic.summary || CONTINUE_REASON_TEXT[dashboard.continue.reason]}</p>
                  <Link href={`/learn/${continueTopic.id}`} className="btn-primary inline-link">
                    Lanjut Belajar <Icon name="arrow" size={17} />
                  </Link>
                </div>
              </section>
            ) : (
              <section className="practice-card">
                <h2>Belum ada topik aktif</h2>
                <p className="muted">Tambahkan modul atau pulihkan topik arsip untuk mulai belajar.</p>
                <div><Link href="/roadmap" className="btn-primary inline-link">Buka Roadmap</Link></div>
              </section>
            )}

            <section className="stat-card study-progress-card" aria-labelledby="progress-heading">
              <span className="study-card-icon"><Icon name="check" /></span>
              <h2 id="progress-heading">Progres belajar</h2>
              <div>
                <span className="stat-value">{dashboard.understoodCount} / {dashboard.activeCount}</span>
                <p className="muted text-sm">Dikuasai (topik aktif)</p>
              </div>
              {dashboard.progressPercent !== null ? (
                <progress className="study-progress" aria-label="Persentase topik dikuasai" max={100} value={dashboard.progressPercent} />
              ) : <p className="muted text-sm">Belum ada progres untuk dihitung.</p>}
              <Link href="/roadmap" className="study-text-link">Lihat progres modul <Icon name="arrow" size={15} /></Link>
            </section>
          </div>

          {dashboard.review.length > 0 && (
            <section className="practice-card" aria-labelledby="review-queue-heading">
              <div className="row-between">
                <h2 id="review-queue-heading">Perlu diulang ({dashboard.reviewCount})</h2>
                <Link href="/roadmap?status=REVIEW" className="study-text-link">Lihat di Roadmap <Icon name="arrow" size={15} /></Link>
              </div>
              <ul className="compact-list">
                {dashboard.review.map((topic) => (
                  <li key={topic.id} className="module-progress-row">
                    <Link href={`/learn/${topic.id}`} className="topic-row-title">{topic.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {dashboard.recentNotes.length > 0 && (
            <details className="practice-card study-disclosure">
              <summary><Icon name="notes" /> Catatan terbaru <Icon name="chevron" size={16} /></summary>
              <ul className="compact-list">
                {dashboard.recentNotes.map((note) => (
                  <li key={note.id} className="module-progress-row">
                    <Link href={`/notes?id=${note.id}`} className="topic-row-title">{note.title}</Link>
                    <p className="muted text-sm">
                      {note.topic ? `${note.topic.title} · ` : ""}{formatIndonesianDate(note.updatedAt, settings.timezone)}
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </WorkspaceShell>
  );
}
