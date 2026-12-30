import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeSelect } from "../../../components/layout/theme-select";
import { SelfCheckList } from "../../../components/learning/self-check-list";
import { SafeMarkdown } from "../../../lib/markdown/render";
import { getPracticeLinksForTopic } from "../../../lib/practice/helpers";
import { idSchema } from "../../../lib/schemas/learning";
import { loadConfig } from "../../../lib/server/config";
import { getDatabase } from "../../../lib/server/db";
import { allowsLocalRequest } from "../../../lib/server/guard";
import { HttpError } from "../../../lib/server/http";
import { readTopic } from "../../../lib/server/learning";
import { readSettings } from "../../../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

type Context = { params: Promise<{ topicId: string }> };

export default async function TopicPracticeViewPage({ params }: Context) {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();

  const parsedId = idSchema.safeParse((await params).topicId);
  if (!parsedId.success) notFound();

  const settings = await readSettings();
  const db = await getDatabase();
  let topic: Awaited<ReturnType<typeof readTopic>>;
  try {
    topic = await readTopic(db, parsedId.data);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  const practiceLinks = getPracticeLinksForTopic(topic.id, topic.slug);

  return (
    <div className="workspace" id="workspace" data-theme={settings.theme}>
      <a className="skip-link" href="#main">Langsung ke konten</a>
      <header className="topbar">
        <div className="frame flex items-center justify-between gap-4">
          <div className="topbar-brand">
            <Link href="/" className="wordmark">NetPath</Link>
            <nav className="topbar-nav" aria-label="Navigasi utama">
              <Link href="/" className="nav-link">Beranda</Link>
              <Link href="/practice" className="nav-link">Latihan</Link>
              <Link href="/settings" className="nav-link">Pengaturan</Link>
            </nav>
          </div>
          <ThemeSelect initialTheme={settings.theme} epoch={settings.workspaceEpoch} />
        </div>
      </header>

      <main className="frame page-content" id="main" tabIndex={-1}>
        <div className="page-header">
          <p className="muted text-sm">{topic.module.title}</p>
          <div className="topic-title-row">
            <h1>{topic.title}</h1>
            <span className={topic.contentState === "READY" ? "badge-info" : "badge-amber"}>
              {topic.contentState === "READY" ? "Materi siap baca" : "Outline"}
            </span>
          </div>
          {topic.summary && <p className="muted">{topic.summary}</p>}
          {topic.effectivelyArchived && (
            <div className="alert-error" role="note">
              Topik atau modul ini sedang berada di arsip (tampilan baca saja).
            </div>
          )}
        </div>

        {practiceLinks.length > 0 && (
          <section aria-labelledby="practice-links-heading" className="practice-card">
            <h2 id="practice-links-heading">Latihan Terkait</h2>
            <div className="practice-link-grid">
              {practiceLinks.map((link) => (
                <div key={link.href} className="practice-link-card">
                  <p className="practice-link-desc">{link.description}</p>
                  <Link href={link.href} className="btn-primary inline-link">
                    {link.label}
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <SelfCheckList items={topic.selfChecks} invalid={topic.selfChecksInvalid} />

        <section aria-labelledby="lesson-heading" className="practice-card reading-width">
          <h2 id="lesson-heading">Materi</h2>
          <SafeMarkdown content={topic.bodyMarkdown} />
        </section>
      </main>
    </div>
  );
}
