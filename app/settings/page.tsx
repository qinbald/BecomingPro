import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../components/layout/workspace-shell";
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
    <WorkspaceShell theme={overview?.theme ?? "dark"} epoch={overview?.workspaceEpoch}>
      <div className="page-header">
        <h1>Pengaturan &amp; Keamanan Data</h1>
        <p className="muted">
          Kelola tema, zona waktu, pantau kapasitas penyimpanan lokal, serta ekspor dan pulihkan cadangan JSON portabel dengan aman.
        </p>
      </div>

      {overview ? (
        <SettingsWorkspace initial={overview} />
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
