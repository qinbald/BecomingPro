import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(import.meta.url);

export function createTestDatabase() {
  const container = join(root, ".test-data");
  mkdirSync(container, { recursive: true });
  if (dirname(realpathSync.native(container)) !== realpathSync.native(root)) {
    throw new Error("Test database directory must be inside the project.");
  }
  const dataDir = mkdtempSync(join(container, "suite-"));
  const env = {
    ...process.env,
    APP_MODE: "local",
    APP_ORIGIN: "http://127.0.0.1:3000",
    DATA_DIR: dataDir,
    DATABASE_URL: "file:./test.sqlite",
    DEFAULT_TIMEZONE: "Asia/Jakarta",
    CHECKPOINT_DISABLE: "1",
    MAX_IMAGE_BYTES: "5242880",
    MAX_TOTAL_IMAGE_BYTES: "33554432",
    MAX_BACKUP_BYTES: "67108864",
  };
  const run = (args: string[]) => execFileSync(process.execPath, args, {
    cwd: root,
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 30_000,
  });
  return {
    env,
    path: join(dataDir, "test.sqlite"),
    migrate: () => {
      run(["scripts/prepare-data.ts"]);
      return run([require.resolve("prisma/build/index.js"), "migrate", "deploy"]);
    },
    seed: () => run(["scripts/seed.ts"]),
    dispose: () => rmSync(dataDir, { recursive: true, force: true, maxRetries: 3 }),
  };
}
