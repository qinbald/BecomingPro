import { loadConfig } from "../lib/server/config.ts";
import { openDatabase, WorkspaceNotReadyError } from "../lib/server/db.ts";
import { loadLocalEnv } from "../lib/server/load-env.ts";
import { seedCurriculum, SeedConflictError } from "../lib/server/seed.ts";

loadLocalEnv();
const config = loadConfig();
try {
  const db = await openDatabase(config.databasePath);
  try {
    console.log(JSON.stringify(await seedCurriculum(db, config.timezone), null, 2));
  } finally {
    await db.$disconnect();
  }
} catch (error) {
  const message = error instanceof WorkspaceNotReadyError ? "Jalankan pnpm db:migrate sebelum seed."
    : error instanceof SeedConflictError ? error.message
    : "Seed gagal. Periksa migrasi dan hentikan aplikasi sebelum mencoba lagi.";
  console.error(message);
  process.exitCode = 1;
}
