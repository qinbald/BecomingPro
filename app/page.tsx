import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeSelect } from "../components/layout/theme-select";
import { loadConfig } from "../lib/server/config";
import { getDatabase, prismaErrorCode, WorkspaceNotReadyError } from "../lib/server/db";
import { allowsLocalRequest } from "../lib/server/guard";
import { readSettings } from "../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

const FEATURED_PRACTICE_SLUGS = ["subnetting-ipv4", "mac-ip-arp-gateway", "enkapsulasi-dan-perjalanan-paket"];

export default async function Home() {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();
  let settings: Awaited<ReturnType<typeof readSettings>> | undefined;
  let featuredTopics: { id: string; title: string; slug: string }[] = [];
  let setupRequired = false;
  try {
    settings = await readSettings();
    const db = await getDatabase();
    featuredTopics = await db.topic.findMany({
      where: { slug: { in: FEATURED_PRACTICE_SLUGS }, archivedAt: null, module: { archivedAt: null } },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, title: true, slug: true },
    });
  } catch (error) {
    setupRequired = error instanceof WorkspaceNotReadyError || prismaErrorCode(error) === "P2021";
    if (!setupRequired) console.error("WORKSPACE_READ_FAILED");
  }

  return (
    <div className="workspace" id="workspace" data-theme={settings?.theme ?? "dark"}>
      <a className="skip-link" href="#main">Langsung ke konten</a>
      <header className="topbar">
        <div className="frame flex items-center justify-between gap-4">
          <p className="wordmark">NetPath</p>
          {settings && <ThemeSelect initialTheme={settings.theme} epoch={settings.workspaceEpoch} />}
        </div>
      </header>

      <main className="frame content" id="main" tabIndex={-1}>
        <h1>Ruang belajar jaringan</h1>
        <section className="storage-panel" aria-labelledby="storage-title">
          <h2 id="storage-title">Penyimpanan lokal</h2>
          {settings ? (
            <>
              <p className="muted">Database SQLite siap digunakan.</p>
              <dl className="storage-details">
                <div><dt>Zona waktu</dt><dd>{settings.timezone}</dd></div>
                <div><dt>Versi skema data</dt><dd>{settings.dataSchemaVersion}</dd></div>
              </dl>
            </>
          ) : setupRequired ? (
            <p className="muted">Jalankan <code>pnpm db:migrate</code> dan <code>pnpm db:seed</code>, lalu muat ulang halaman.</p>
          ) : (
            <p className="muted">Penyimpanan tidak dapat dibuka. Periksa konfigurasi lokal, lalu muat ulang halaman.</p>
          )}
        </section>

        {settings && (
          <section className="storage-panel" aria-labelledby="practice-entry-title">
            <h2 id="practice-entry-title">Latihan interaktif (Phase 1C)</h2>
            <p className="muted">
              Akses kalkulator dan latihan subnetting IPv4, simulasi Packet Journey, serta self-check materi terkait.
            </p>
            <div className="entry-links">
              <Link href="/practice?tool=subnet" className="btn-primary inline-link">IPv4 Subnet Lab</Link>
              <Link href="/practice?tool=packet&mode=CROSS_SUBNET" className="btn-secondary inline-link">
                Simulasi Packet Journey
              </Link>
              <Link href="/settings" className="btn-secondary inline-link">
                Pengaturan &amp; Cadangan
              </Link>
              {featuredTopics.map((topic) => (
                <Link key={topic.id} href={`/learn/${topic.id}`} className="btn-ghost inline-link">
                  Materi &amp; Self-Check: {topic.title}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
