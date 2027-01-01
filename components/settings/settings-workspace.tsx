"use client";

import { useState } from "react";
import { RESTORE_CONFIRMATION_PHRASE, type BackupCounts } from "../../lib/schemas/backup";
import type { Theme } from "../../lib/schemas/settings";
import { Icon } from "../ui/icons";

export type SettingsOverviewData = {
  appVersion: string;
  dataSchemaVersion: number;
  seedVersion: number;
  workspaceEpoch: string;
  theme: Theme;
  timezone: string;
  limits: {
    maxImageBytes: number;
    maxTotalImageBytes: number;
    maxMetadataBytes: number;
    maxBackupBytes: number;
  };
  storage: {
    imageCount: number;
    imageBytesUsed: number;
    imageBytesRemaining: number;
    metadataBytesUsed: number;
    databaseFileBytes: number | null;
  };
  counts: {
    modules: number;
    activeModules: number;
    topics: number;
    activeTopics: number;
    outcomes: number;
    notes: number;
    activeNotes: number;
    resources: number;
    activeResources: number;
    illustrations: number;
    images: number;
  };
  dataLocation: {
    mode: "local";
    databaseFilename: string;
    recoverySubdir: string;
    configuredVia: string;
  };
};

type PreviewData = {
  valid: boolean;
  format: string;
  schemaVersion: number;
  snapshotCreatedAt: string;
  incomingDigest: string;
  currentDigest: string;
  current: { counts: BackupCounts; imageBytes: number };
  incoming: { counts: BackupCounts; imageBytes: number; metadataBytes: number; snapshotBytes: number };
  warnings: string[];
};

type RestoreResultData = {
  restored: boolean;
  schemaVersion: number;
  workspaceEpoch: string;
  incomingDigest: string;
  counts: BackupCounts;
  recovery: { filename: string; sha256: string; bytes: number };
};

const TIMEZONE_OPTIONS = [
  "Asia/Jakarta",
  "Asia/Makassar",
  "Asia/Jayapura",
  "UTC",
];

function formatBytes(bytes: number | null): string {
  if (bytes === null) return "Tidak tersedia";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

export function SettingsWorkspace({ initial }: { initial: SettingsOverviewData }) {
  const [overview, setOverview] = useState(initial);
  const [theme, setTheme] = useState<Theme>(initial.theme);
  const [timezone, setTimezone] = useState(initial.timezone);
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefMessage, setPrefMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [busyAction, setBusyAction] = useState<"export" | "preview" | "restore" | null>(null);
  const [backupMessage, setBackupMessage] = useState<{ kind: "ok" | "error" | "stale"; text: string } | null>(null);
  const [restoreResult, setRestoreResult] = useState<RestoreResultData | null>(null);
  const [workspaceReloadNeeded, setWorkspaceReloadNeeded] = useState(false);

  async function handleSavePreferences(event: React.FormEvent) {
    event.preventDefault();
    if (prefSaving) return;
    setPrefSaving(true);
    setPrefMessage(null);
    try {
      const response = await fetch("/api/settings/preferences", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-NetPath-Epoch": overview.workspaceEpoch,
        },
        body: JSON.stringify({ theme, timezone }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        if (body?.error?.code === "WORKSPACE_RELOADED") setWorkspaceReloadNeeded(true);
        setPrefMessage({
          kind: "error",
          text: body?.error?.message ?? "Pengaturan gagal disimpan.",
        });
        return;
      }
      document.getElementById("workspace")?.setAttribute("data-theme", body.data.theme);
      setOverview((curr) => ({ ...curr, theme: body.data.theme, timezone: body.data.timezone }));
      setPrefMessage({ kind: "ok", text: "Tema dan zona waktu tersimpan." });
    } catch {
      setPrefMessage({ kind: "error", text: "Koneksi ke server lokal gagal." });
    } finally {
      setPrefSaving(false);
    }
  }

  async function handleExport() {
    if (busyAction) return;
    setBusyAction("export");
    setBackupMessage(null);
    try {
      const response = await fetch("/api/backup/export");
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setBackupMessage({ kind: "error", text: body?.error?.message ?? "Ekspor cadangan gagal." });
        return;
      }
      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") ?? "";
      const filenameMatch = /filename="([^"]+)"/.exec(disposition);
      const filename = filenameMatch?.[1] ?? "netpath-backup.json";

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      setBackupMessage({ kind: "ok", text: `Cadangan portabel berhasil diunduh (${filename}).` });
    } catch {
      setBackupMessage({ kind: "error", text: "Gagal mengunduh cadangan dari server lokal." });
    } finally {
      setBusyAction(null);
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setSelectedText(null);
    setPreview(null);
    setConfirmText("");
    setRestoreResult(null);
    setBackupMessage(null);
  }

  async function handlePreview() {
    if (!selectedFile || busyAction) return;
    setBusyAction("preview");
    setBackupMessage(null);
    setPreview(null);
    setConfirmText("");
    setRestoreResult(null);
    try {
      const text = await selectedFile.text();
      setSelectedText(text);
      const response = await fetch("/api/backup/preview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-NetPath-Epoch": overview.workspaceEpoch,
        },
        body: text,
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        if (body?.error?.code === "WORKSPACE_RELOADED") setWorkspaceReloadNeeded(true);
        setBackupMessage({
          kind: "error",
          text: body?.error?.message ?? "Pratinjau snapshot ditolak.",
        });
        return;
      }
      setPreview(body.data);
    } catch {
      setBackupMessage({ kind: "error", text: "Gagal membaca atau memvalidasi berkas snapshot." });
    } finally {
      setBusyAction(null);
    }
  }

  function handleCancelPreview() {
    setPreview(null);
    setConfirmText("");
    setBackupMessage({ kind: "ok", text: "Pratinjau pemulihan dibatalkan. Tidak ada data yang diubah." });
  }

  async function handleRestore() {
    if (!preview || !selectedText || busyAction) return;
    if (confirmText !== RESTORE_CONFIRMATION_PHRASE) return;
    setBusyAction("restore");
    setBackupMessage(null);
    try {
      const response = await fetch("/api/backup/restore", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-NetPath-Epoch": overview.workspaceEpoch,
          "X-NetPath-Restore-Confirm": confirmText,
          "X-NetPath-Incoming-Digest": preview.incomingDigest,
          "X-NetPath-Current-Digest": preview.currentDigest,
        },
        body: selectedText,
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        const code = body?.error?.code;
        if (code === "RESTORE_STALE") {
          setPreview(null);
          setConfirmText("");
          setBackupMessage({
            kind: "stale",
            text: body?.error?.message ?? "Data berubah sejak pratinjau. Jalankan pratinjau ulang.",
          });
          return;
        }
        if (code === "WORKSPACE_RELOADED") {
          setWorkspaceReloadNeeded(true);
        }
        setBackupMessage({
          kind: "error",
          text: body?.error?.message ?? "Pemulihan gagal. Data lama tetap utuh.",
        });
        return;
      }

      const restored: RestoreResultData = body.data;
      setRestoreResult(restored);
      setPreview(null);
      setConfirmText("");
      setOverview((curr) => ({ ...curr, workspaceEpoch: restored.workspaceEpoch }));
      setBackupMessage({
        kind: "ok",
        text: `Pemulihan berhasil. Cadangan pra-restore tersimpan di folder recovery (${restored.recovery.filename}). Muat ulang ruang kerja untuk menyegarkan seluruh tampilan.`,
      });
    } catch {
      setBackupMessage({ kind: "error", text: "Koneksi gagal saat pemulihan. Periksa status data sebelum mencoba lagi." });
    } finally {
      setBusyAction(null);
    }
  }

  const countRows: { label: string; key: keyof BackupCounts }[] = [
    { label: "Modul", key: "modules" },
    { label: "Topik", key: "topics" },
    { label: "Outcome", key: "outcomes" },
    { label: "Catatan", key: "notes" },
    { label: "Sumber belajar", key: "resources" },
    { label: "Ilustrasi", key: "illustrations" },
    { label: "Gambar lokal", key: "images" },
  ];

  return (
    <div className="practice-workspace">
      {workspaceReloadNeeded && (
        <div className="alert-error" role="alert">
          <p>Ruang kerja telah diperbarui dari tab atau operasi lain. Muat ulang halaman sebelum menyimpan perubahan baru.</p>
          <button type="button" className="btn-secondary" onClick={() => window.location.reload()}>
            Muat Ulang Halaman
          </button>
        </div>
      )}

      <section className="practice-card" aria-labelledby="pref-heading">
        <h2 id="pref-heading">Preferensi Tampilan &amp; Zona Waktu</h2>
        <form onSubmit={handleSavePreferences} className="practice-section">
          <div className="form-grid">
            <label className="field">
              <span>Tema antarmuka</span>
              <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
                <option value="dark">Gelap</option>
                <option value="light">Terang</option>
                <option value="system">Ikuti sistem</option>
              </select>
            </label>

            <label className="field">
              <span>Zona waktu (IANA)</span>
              <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {!TIMEZONE_OPTIONS.includes(timezone) && <option value={timezone}>{timezone}</option>}
                {TIMEZONE_OPTIONS.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="exercise-actions">
            <button type="submit" className="btn-primary" disabled={prefSaving}>
              {prefSaving ? "Menyimpan..." : "Simpan Preferensi"}
            </button>
            {prefMessage && (
              <p
                role={prefMessage.kind === "error" ? "alert" : "status"}
                aria-live="polite"
                className={prefMessage.kind === "error" ? "feedback-error" : "feedback-ok"}
              >
                {prefMessage.text}
              </p>
            )}
          </div>
        </form>
      </section>

      <details className="practice-card study-disclosure">
        <summary>Informasi Aplikasi &amp; Penggunaan Penyimpanan <Icon name="chevron" size={16} /></summary>
        <dl className="result-grid">
          <div>
            <dt>Versi aplikasi</dt>
            <dd className="mono">{overview.appVersion}</dd>
          </div>
          <div>
            <dt>Versi skema / seed</dt>
            <dd className="mono">Skema v{overview.dataSchemaVersion} / Seed v{overview.seedVersion}</dd>
          </div>
          <div>
            <dt>Ukuran berkas SQLite</dt>
            <dd className="mono">{formatBytes(overview.storage.databaseFileBytes)}</dd>
          </div>
          <div>
            <dt>Penggunaan gambar lokal</dt>
            <dd className="mono">
              {formatBytes(overview.storage.imageBytesUsed)} / {formatBytes(overview.limits.maxTotalImageBytes)} ({overview.storage.imageCount} berkas)
            </dd>
          </div>
          <div>
            <dt>Metadata teks (estimasi SQLite)</dt>
            <dd className="mono">
              {formatBytes(overview.storage.metadataBytesUsed)} / {formatBytes(overview.limits.maxMetadataBytes)}
            </dd>
          </div>
          <div>
            <dt>Lokasi data lokal</dt>
            <dd className="mono">
              {overview.dataLocation.databaseFilename} (folder {overview.dataLocation.configuredVia}, recovery/{overview.dataLocation.recoverySubdir})
            </dd>
          </div>
        </dl>

        <dl className="result-grid">
          <div><dt>Modul (aktif / total)</dt><dd className="mono">{overview.counts.activeModules} / {overview.counts.modules}</dd></div>
          <div><dt>Topik (aktif / total)</dt><dd className="mono">{overview.counts.activeTopics} / {overview.counts.topics}</dd></div>
          <div><dt>Outcome</dt><dd className="mono">{overview.counts.outcomes}</dd></div>
          <div><dt>Catatan (aktif / total)</dt><dd className="mono">{overview.counts.activeNotes} / {overview.counts.notes}</dd></div>
          <div><dt>Sumber (aktif / total)</dt><dd className="mono">{overview.counts.activeResources} / {overview.counts.resources}</dd></div>
          <div><dt>Ilustrasi / Gambar</dt><dd className="mono">{overview.counts.illustrations} / {overview.counts.images}</dd></div>
        </dl>
      </details>

      <details className="practice-card study-disclosure settings-backup">
        <summary>Data &amp; Cadangan <Icon name="chevron" size={16} /></summary>
        <section aria-labelledby="backup-heading" className="practice-workspace">
        <div className="practice-card-header">
          <div>
            <h2 id="backup-heading">Cadangan &amp; Pemulihan Portabel (JSON)</h2>
            <p className="muted text-sm">
              Ekspor mencakup seluruh data aktif maupun terarsip beserta byte gambar lokal (batas snapshot maksimal 64 MiB). Tidak menyertakan kredensial atau file konfigurasi.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={handleExport}
            disabled={busyAction !== null}
          >
            {busyAction === "export" ? "Menyiapkan..." : "Unduh Cadangan JSON"}
          </button>
        </div>

        <div className="explanation-box">
          <h3>Pulihkan dari Berkas Snapshot (Replace-Only)</h3>
          <p className="muted text-sm">
            Simpan atau salin seluruh draf catatan dan materi yang belum tersimpan sebelum memulai pemulihan. Sebelum mengganti data, server otomatis menyimpan cadangan pemulihan di direktori privat <code>recovery/</code>.
          </p>

          <div className="exercise-actions">
            <label className="field">
              <span>Pilih berkas cadangan (.json)</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
              />
            </label>
            <button
              type="button"
              className="btn-secondary"
              onClick={handlePreview}
              disabled={!selectedFile || busyAction !== null}
            >
              {busyAction === "preview" ? "Memvalidasi..." : "Pratinjau Snapshot"}
            </button>
          </div>
        </div>

        {backupMessage && (
          <div
            role={backupMessage.kind === "ok" ? "status" : "alert"}
            aria-live="polite"
            className={backupMessage.kind === "ok" ? "explanation-box" : "alert-error"}
          >
            <p>{backupMessage.text}</p>
            {restoreResult && (
              <div className="exercise-actions">
                <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
                  Muat Ulang Ruang Kerja
                </button>
                <span className="mono text-sm">
                  Recovery SHA-256: {restoreResult.recovery.sha256.slice(0, 16)}… ({formatBytes(restoreResult.recovery.bytes)})
                </span>
              </div>
            )}
          </div>
        )}

        {preview && (
          <div className="practice-note-form" aria-label="Pratinjau pemulihan snapshot">
            <h3>Pratinjau Pemulihan (Skema v{preview.schemaVersion})</h3>
            <p className="muted text-sm">
              Digest snapshot: <code className="mono">{preview.incomingDigest.slice(0, 24)}…</code> · Ukuran snapshot: <code className="mono">{formatBytes(preview.incoming.snapshotBytes)}</code>
            </p>

            <div className="table-scroll">
              <table className="binary-table">
                <thead>
                  <tr>
                    <th>Entitas</th>
                    <th>Saat ini</th>
                    <th>Dari snapshot</th>
                  </tr>
                </thead>
                <tbody>
                  {countRows.map(({ label, key }) => (
                    <tr key={key}>
                      <td>{label}</td>
                      <td className="mono">{preview.current.counts[key]}</td>
                      <td className="mono">{preview.incoming.counts[key]}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>Total byte gambar</td>
                    <td className="mono">{formatBytes(preview.current.imageBytes)}</td>
                    <td className="mono">{formatBytes(preview.incoming.imageBytes)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="assumptions-box">
              <h4>Peringatan sebelum konfirmasi</h4>
              <ul>
                {preview.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>

            <label className="field">
              <span>Ketik persis <code className="mono">{RESTORE_CONFIRMATION_PHRASE}</code> untuk mengonfirmasi penggantian seluruh data</span>
              <input
                type="text"
                className="mono"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder={RESTORE_CONFIRMATION_PHRASE}
              />
            </label>

            <div className="exercise-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={handleRestore}
                disabled={confirmText !== RESTORE_CONFIRMATION_PHRASE || busyAction !== null}
              >
                {busyAction === "restore" ? "Memulihkan..." : "Pulihkan & Ganti Seluruh Data"}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={handleCancelPreview}
                disabled={busyAction !== null}
              >
                Batal
              </button>
            </div>
          </div>
        )}
        </section>
      </details>
    </div>
  );
}
