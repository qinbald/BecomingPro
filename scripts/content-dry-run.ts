import { createReadStream } from "node:fs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.ts";
import { MAX_METADATA_BYTES } from "../lib/schemas/backup.ts";
import { loadConfig } from "../lib/server/config.ts";
import { previewContentUpdate } from "../lib/server/content-update.ts";
import { loadLocalEnv } from "../lib/server/load-env.ts";

async function main() {
  if (process.argv.length !== 3) throw new Error("Gunakan pnpm content:dry-run <paket.json>.");
  loadLocalEnv();
  const path = loadConfig().databasePath;
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of createReadStream(process.argv[2])) {
    size += chunk.length;
    if (size > MAX_METADATA_BYTES) throw new Error("Paket melebihi 12 MiB.");
    chunks.push(chunk);
  }
  const adapter = new PrismaBetterSqlite3({ url: path, readonly: true, fileMustExist: true });
  const db = new PrismaClient({ adapter });
  try {
    console.log(JSON.stringify(await previewContentUpdate(db, Buffer.concat(chunks)), null, 2));
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error && !("clientVersion" in error)
    ? error.message : "Database tidak dapat diperiksa. Periksa konfigurasi dan status migrasi.");
  process.exitCode = 1;
});
