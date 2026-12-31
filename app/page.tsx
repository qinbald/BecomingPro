import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../components/layout/workspace-shell";
import { LearningPathDiagram } from "../components/learning/learning-path-diagram";
import {
  CONTINUE_REASON_TEXT,
  formatIndonesianDate,
  STATUS_LABELS,
  statusBadgeClass,
} from "../lib/learning/labels";
import { buildLearningPathData, type LearningPathData } from "../lib/learning/path-map";
import type { LearningStatus } from "../lib/learning/progress";
import { loadConfig } from "../lib/server/config";
import { getDatabase, prismaErrorCode, WorkspaceNotReadyError } from "../lib/server/db";
import { allowsLocalRequest } from "../lib/server/guard";
import { readDashboard } from "../lib/server/learning";
import { readSettings } from "../lib/server/workspace";
import { recommendedReadyTopicIds } from "../prisma/seed/netpath-curriculum-id";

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
    status: string;
    contentState: string;
    module: { title: string };
  } | null = null;
  let learningPath: LearningPathData | null = null;
  let setupRequired = false;

  try {
    settings = await readSettings();
    const db = await getDatabase();
    dashboard = await readDashboard(db);
    const activeModules = await db.module.findMany({
      where: { archivedAt: null },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        topics: {
          where: { archivedAt: null },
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
            outcomes: { select: { checked: true } },
          },
        },
      },
    });
    learningPath = buildLearningPathData(
      activeModules.map((mod) => ({
        id: mod.id,
        slug: mod.slug,
        title: mod.title,
        summary: mod.summary,
        topics: mod.topics.map((t) => ({
          id: t.id,
          moduleId: t.moduleId,
          slug: t.slug,
          title: t.title,
          summary: t.summary,
          contentState: t.contentState as "OUTLINE" | "READY",
          status: t.status as LearningStatus,
          prerequisiteText: t.prerequisiteText,
          outcomesDone: t.outcomes.filter((o) => o.checked).length,
          outcomesTotal: t.outcomes.length,
        })),
      })),
      recommendedReadyTopicIds,
      dashboard.continue?.topicId ?? null,
    );
    if (dashboard.continue) {
      continueTopic = await db.topic.findUnique({
        where: { id: dashboard.continue.topicId },
        select: {
          id: true,
          title: true,
          summary: true,
          status: true,
          contentState: true,
          module: { select: { title: true } },
        },
      });
    }
  } catch (error) {
    setupRequired = error instanceof WorkspaceNotReadyError || prismaErrorCode(error) === "P2021";
    if (!setupRequired) console.error("DASHBOARD_READ_FAILED");
  }

  return (
    <WorkspaceShell theme={settings?.theme ?? "dark"} epoch={settings?.workspaceEpoch}>
      <div className="page-header">
        <h1>Ruang belajar jaringan</h1>
        <p className="muted">
          Pantau progres belajar aktual, lanjutkan materi berikutnya, dan kelola catatan teknis Anda.
        </p>
      </div>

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
          {/* Continue Learning */}
          {dashboard.continue && continueTopic ? (
            <section className="continue-card" aria-labelledby="continue-heading">
              <div>
                <p className="muted text-sm" id="continue-heading">
                  Lanjut belajar · {continueTopic.module.title}
                </p>
                <div className="row-inline" style={{ marginBlock: "0.3rem" }}>
                  <h2>{continueTopic.title}</h2>
                  <span className={statusBadgeClass(continueTopic.status)}>
                    {STATUS_LABELS[continueTopic.status as LearningStatus] ?? continueTopic.status}
                  </span>
                  <span className={continueTopic.contentState === "READY" ? "badge-info" : "badge-muted"}>
                    {continueTopic.contentState === "READY" ? "Siap baca" : "Outline"}
                  </span>
                </div>
                <p className="muted text-sm">
                  {CONTINUE_REASON_TEXT[dashboard.continue.reason] ?? ""}
                </p>
              </div>
              <Link href={`/learn/${continueTopic.id}`} className="btn-primary inline-link">
                Lanjut Belajar
              </Link>
            </section>
          ) : (
            <section className="empty-state" aria-label="Belum ada topik aktif">
              <p><strong>Belum ada topik aktif pada roadmap.</strong></p>
              <p className="muted text-sm">Tambahkan modul atau pulihkan topik arsip di halaman Roadmap untuk mulai belajar.</p>
              <div>
                <Link href="/roadmap" className="btn-primary inline-link">Buka Roadmap</Link>
              </div>
            </section>
          )}

          {/* Core Stats (zero fake metrics) */}
          <section className="stat-row" aria-label="Ringkasan progres">
            <div className="stat-card">
              <span className="muted text-sm">Dikuasai (topik aktif)</span>
              <span className="stat-value mono">
                {dashboard.understoodCount} / {dashboard.activeCount}
              </span>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${dashboard.progressPercent ?? 0}%` }}
                />
              </div>
              <span className="muted text-sm">
                Progres: <strong className="mono">{dashboard.progressPercent === null ? "—" : `${dashboard.progressPercent}%`}</strong>
              </span>
            </div>

            <div className="stat-card">
              <span className="muted text-sm">Perlu diulang (Review)</span>
              <span className="stat-value mono">{dashboard.reviewCount}</span>
              <span className="muted text-sm">
                Topik berstatus Perlu diulang tidak dihitung sebagai Dikuasai.
              </span>
            </div>

            <div className="stat-card">
              <span className="muted text-sm">Aksi cepat</span>
              <div className="row-inline" style={{ marginTop: "0.25rem" }}>
                <Link href="/notes?new=1" className="btn-secondary inline-link">Catatan Baru</Link>
                <Link href="/resources?new=1" className="btn-secondary inline-link">Tambah Referensi</Link>
                <Link href="/practice" className="btn-ghost inline-link">Latihan</Link>
              </div>
              <span className="muted text-sm">
                Penilaian Dikuasai bersifat mandiri, bukan bukti sertifikasi.
              </span>
            </div>
          </section>

          {/* Interactive Learning Path Diagram */}
          {learningPath && (
            <LearningPathDiagram data={learningPath} defaultView="foundation" />
          )}

          {/* Recent Notes & Review Queue */}
          <div className="two-col-grid">
            <section className="practice-card" aria-labelledby="recent-notes-heading">
              <div className="row-between">
                <h2 id="recent-notes-heading">Catatan Terbaru</h2>
                <Link href="/notes" className="md-link text-sm">Semua catatan</Link>
              </div>
              {dashboard.recentNotes.length === 0 ? (
                <div className="empty-state">
                  <p className="muted text-sm">Belum ada catatan pribadi.</p>
                  <div>
                    <Link href="/notes?new=1" className="btn-secondary inline-link">Tulis Catatan Pertama</Link>
                  </div>
                </div>
              ) : (
                <ul className="compact-list">
                  {dashboard.recentNotes.map((note) => (
                    <li key={note.id} className="module-progress-row">
                      <div className="row-between">
                        <Link href={`/notes?id=${note.id}`} className="topic-row-title">
                          {note.title}
                        </Link>
                        <span className="badge-muted">
                          {note.kind === "PRACTICE" ? "Latihan" : "Umum"}
                        </span>
                      </div>
                      <p className="muted text-sm">
                        {note.topic ? `${note.topic.title}${note.topic.effectivelyArchived ? " (terarsip)" : ""} · ` : ""}
                        {formatIndonesianDate(note.updatedAt, settings.timezone)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="practice-card" aria-labelledby="review-queue-heading">
              <div className="row-between">
                <h2 id="review-queue-heading">Antrean Review ({dashboard.reviewCount})</h2>
                <Link href="/roadmap?status=REVIEW" className="md-link text-sm">Filter di Roadmap</Link>
              </div>
              {dashboard.review.length === 0 ? (
                <div className="empty-state">
                  <p className="muted text-sm">Tidak ada topik yang ditandai Perlu diulang saat ini.</p>
                </div>
              ) : (
                <ul className="compact-list">
                  {dashboard.review.map((topic) => (
                    <li key={topic.id} className="module-progress-row">
                      <div className="row-between">
                        <Link href={`/learn/${topic.id}`} className="topic-row-title">
                          {topic.title}
                        </Link>
                        <span className="badge-amber">Perlu diulang</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Module Progress */}
          <section className="practice-card" aria-labelledby="module-progress-heading">
            <div className="row-between">
              <div>
                <h2 id="module-progress-heading">Progres per Modul</h2>
                <p className="muted text-sm">Hanya menghitung modul dan topik aktif (topik arsip dikecualikan).</p>
              </div>
              <Link href="/roadmap" className="md-link text-sm">Kelola Roadmap</Link>
            </div>

            {dashboard.modules.length === 0 ? (
              <p className="muted text-sm">Belum ada modul aktif.</p>
            ) : (
              <ul className="module-progress-list">
                {dashboard.modules.map((mod) => (
                  <li key={mod.id} className="module-progress-row">
                    <div className="row-between">
                      <Link href={`/roadmap?moduleId=${mod.id}`} className="topic-row-title">
                        {mod.title}
                      </Link>
                      <span className="mono text-sm muted">
                        {mod.understoodCount}/{mod.activeCount} ({mod.progressPercent === null ? "—" : `${mod.progressPercent}%`})
                      </span>
                    </div>
                    <div className="progress-track" aria-hidden="true">
                      <div className="progress-fill" style={{ width: `${mod.progressPercent ?? 0}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </WorkspaceShell>
  );
}
