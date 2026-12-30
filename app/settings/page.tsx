import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeSelect } from "../../components/layout/theme-select";
import { SettingsWorkspace } from "../../components/settings/settings-workspace";
import { loadConfig } from "../../lib/server/config";
import { prismaErrorCode, WorkspaceNotReadyError } from "../../lib/server/db";
import { allowsLocalRequest } from "../../lib/server/guard";
import { readSettingsOverview } from "../../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

export default async function SettingsPage() {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();

  let overview: Awaited<ReturnType<typeof readSettingsOverview>> | undefined;
  let setupRequired = false;
  try {
    overview = await readSettingsOverview();
  } catch (error) {
    setupRequired = error instanceof WorkspaceNotReadyError || prismaErrorCode(error) === "P2021";
    if (!setupRequired) console.error("SETTINGS_OVERVIEW_FAILED");
  }

  return (
    <div className="workspace" id="workspace" data-theme={overview?.theme ?? "dark"}>
      <a className="skip-link" href="#main">Langsung ke konten</a>
      <header className="topbar">
        <div className="frame flex items-center justify-between gap-4">
          <div className="topbar-brand">
            <Link href="/" className="wordmark">NetPath</Link>
            <nav className="topbar-nav" aria-label="Navigasi utama">
              <Link href="/" className="nav-link">Beranda</Link>
              <Link href="/practice" className="nav-link">Latihan</Link>
              <Link href="/settings" className="nav-link active" aria-current="page">Pengaturan</Link>
            </nav>
          </div>
          {overview && <ThemeSelect initialTheme={overview.theme} epoch={overview.workspaceEpoch} />}
        </div>
      </header>

      <main className="frame page-content" id="main" tabIndex={-1}>
        <div className="page-header">
          <h1>Pengaturan &amp; Keamanan Data</h1>
          <p className="muted">
            Kelola tema, zona waktu, pantau kapasitas penyimpanan lokal, serta ekspor dan pulihkan cadangan JSON portabel dengan aman.
          </p>
        </div>

        {overview ? (
          <SettingsWorkspace initial={overview} />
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
