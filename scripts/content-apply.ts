import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { lstat, mkdir, open, readFile, realpath, rename, unlink } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { MAX_METADATA_BYTES } from "../lib/schemas/backup.ts";
import {
  compactUtcStamp,
  exportWorkspaceBackup,
  validateSnapshotBytes,
} from "../lib/server/backup.ts";
import { loadConfig } from "../lib/server/config.ts";
import { applyContentUpdate, parseContentPackage, previewContentUpdate } from "../lib/server/content-update.ts";
import { openDatabase } from "../lib/server/db.ts";
import { loadLocalEnv } from "../lib/server/load-env.ts";

const SHA256_RE = /^[0-9a-f]{64}$/;

function assertContained(parent: string, child: string) {
  const rel = relative(parent, child);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) {
    throw new Error("Lokasi direktori recovery keluar dari DATA_DIR.");
  }
}

async function writeVerifiedBackup(dataDir: string, batchId: string, bytes: Uint8Array, expectedSha: string) {
  const realDataDir = await realpath(dataDir);
  const recoveryDir = resolve(realDataDir, "recovery");
  assertContained(realDataDir, recoveryDir);

  await mkdir(recoveryDir, { recursive: true });
  const statInfo = await lstat(recoveryDir);
  if (!statInfo.isDirectory() || statInfo.isSymbolicLink()) {
    throw new Error("Direktori recovery tidak valid.");
  }
  const realRecoveryDir = await realpath(recoveryDir);
  assertContained(realDataDir, realRecoveryDir);

  const filename = `netpath-backup-${batchId}-${compactUtcStamp(new Date())}-${randomUUID().slice(0, 8)}.json`;
  const tmpPath = resolve(realRecoveryDir, `.${filename}.tmp`);
  const finalPath = resolve(realRecoveryDir, filename);
  assertContained(realRecoveryDir, tmpPath);
  assertContained(realRecoveryDir, finalPath);

  let handle: Awaited<ReturnType<typeof open>> | undefined;
  let tmpCreated = false;
  try {
    handle = await open(tmpPath, "wx");
    tmpCreated = true;
    await handle.writeFile(bytes);
    await handle.sync();
    await handle.close();
    handle = undefined;

    await rename(tmpPath, finalPath);
    tmpCreated = false;

    const diskBytes = await readFile(finalPath);
    const actualSha = createHash("sha256").update(diskBytes).digest("hex");
    if (diskBytes.byteLength !== bytes.byteLength || actualSha !== expectedSha) {
      throw new Error("Verifikasi checksum berkas cadangan gagal.");
    }
    return { filename, bytes: diskBytes.byteLength, sha256: actualSha };
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    if (tmpCreated) await unlink(tmpPath).catch(() => {});
    throw error;
  }
}

async function main() {
  const [, , packagePath, flag, approvedPlanDigest] = process.argv;
  if (process.argv.length !== 5 || !packagePath || flag !== "--plan-digest" || !SHA256_RE.test(approvedPlanDigest ?? "")) {
    throw new Error("Gunakan: pnpm content:apply <paket.json> --plan-digest <sha256-64-hex> (hentikan aplikasi terlebih dahulu).");
  }

  loadLocalEnv();
  const config = loadConfig();

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of createReadStream(packagePath)) {
    size += chunk.length;
    if (size > MAX_METADATA_BYTES) throw new Error("Paket melebihi 12 MiB.");
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const parsed = parseContentPackage(bytes);

  const db = await openDatabase(config.databasePath);
  try {
    // 1. Re-verify plan digest BEFORE writing backup so stale plans abort cleanly
    const prePlan = await previewContentUpdate(db, bytes);
    if (prePlan.planDigest !== approvedPlanDigest) {
      throw new Error("Rencana sudah berubah sejak dry-run. Jalankan content:dry-run ulang.");
    }
    if (prePlan.quotaExceeded) {
      throw new Error("Pembaruan melampaui kuota metadata 12 MiB.");
    }

    // 2. Export & validate Phase 1D portable snapshot into private recovery directory
    const exported = await exportWorkspaceBackup(db, {
      maxImageBytes: config.maxImageBytes,
      maxTotalImageBytes: config.maxTotalImageBytes,
      maxMetadataBytes: MAX_METADATA_BYTES,
      maxBackupBytes: config.maxBackupBytes,
    });
    validateSnapshotBytes(exported.bytes, Buffer.from(exported.bytes).toString("utf8"), {
      maxImageBytes: config.maxImageBytes,
      maxTotalImageBytes: config.maxTotalImageBytes,
      maxMetadataBytes: MAX_METADATA_BYTES,
      maxBackupBytes: config.maxBackupBytes,
    });
    const backup = await writeVerifiedBackup(config.dataDir, parsed.batchId, exported.bytes, exported.digest);

    // 3. Apply atomically under write gate, transaction, and CAS
    const applied = await applyContentUpdate(db, bytes, approvedPlanDigest);

    // 4. Verify SQLite integrity, foreign keys, and post-apply idempotence
    const [integrity] = await db.$queryRaw<{ integrity_check: string }[]>`PRAGMA integrity_check`;
    const fkErrors = await db.$queryRaw<unknown[]>`PRAGMA foreign_key_check`;
    if (integrity?.integrity_check !== "ok" || fkErrors.length > 0) {
      throw new Error("Pemeriksaan integritas SQLite pasca-apply gagal.");
    }
    const postPlan = await previewContentUpdate(db, bytes);

    console.log(JSON.stringify({
      batchId: parsed.batchId,
      applied: applied.applied,
      backup,
      integrity: integrity.integrity_check,
      foreignKeyErrors: fkErrors.length,
      postApply: {
        counts: postPlan.counts,
        ready: postPlan.ready,
        outline: postPlan.topicCount - postPlan.ready,
        topicCount: postPlan.topicCount,
        metadataBytes: postPlan.metadataBytes,
      },
    }, null, 2));
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error && !("clientVersion" in error)
      ? error.message
      : "Apply paket konten gagal. Periksa cadangan dan status database.",
  );
  process.exitCode = 1;
});
