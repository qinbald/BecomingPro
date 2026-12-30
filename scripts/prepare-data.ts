import { closeSync, mkdirSync, openSync } from "node:fs";
import { loadConfig } from "../lib/server/config.ts";
import { loadLocalEnv } from "../lib/server/load-env.ts";

loadLocalEnv();
const { dataDir, databasePath } = loadConfig();
mkdirSync(dataDir, { recursive: true, mode: 0o700 });
try {
  // Prisma 7.10.1's Windows deploy can fail before applying migrations if the file is absent.
  closeSync(openSync(databasePath, "wx", 0o600));
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
}
