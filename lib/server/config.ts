import { lstatSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { z } from "zod";

const MiB = 1024 * 1024;
const maxBytes = (limit: number) =>
  z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(z.number().int().max(limit));

const environmentSchema = z.object({
  APP_MODE: z.literal("local").default("local"),
  APP_ORIGIN: z.string().regex(/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/)
    .refine((value) => {
      const port = Number(value.split(":").at(-1));
      return port <= 65_535 && port !== 80;
    }).default("http://127.0.0.1:3000"),
  DATA_DIR: z.string().min(1).refine((value) => value.trim() === value && !/^[\\/]{2}/.test(value))
    .default("./data"),
  DATABASE_URL: z.string().regex(/^file:\.\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:db|sqlite|sqlite3)$/)
    .default("file:./netpath.db"),
  DEFAULT_TIMEZONE: z.string().min(1).max(100).refine((value) => {
    try {
      new Intl.DateTimeFormat("id-ID", { timeZone: value });
      return !/^[+-]/.test(value);
    } catch {
      return false;
    }
  }).default("Asia/Jakarta"),
  MAX_IMAGE_BYTES: maxBytes(5 * MiB).default(5 * MiB),
  MAX_TOTAL_IMAGE_BYTES: maxBytes(32 * MiB).default(32 * MiB),
  MAX_BACKUP_BYTES: maxBytes(64 * MiB).default(64 * MiB),
});

// Resolve symlinks in existing ancestors even before SQLite creates the file.
function realLocation(path: string): string {
  try {
    return realpathSync.native(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    const parent = resolve(path, "..");
    if (parent === path) throw error;
    return resolve(realLocation(parent), relative(parent, path));
  }
}

function contains(parent: string, path: string) {
  const child = relative(parent, path);
  return child !== ".." && !child.startsWith(".." + sep) && !isAbsolute(child);
}

export function loadConfig(env: Record<string, string | undefined> = process.env, root = process.cwd()) {
  const parsed = environmentSchema.safeParse(env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map(({ path }) => path.join(".")).join(", ");
    throw new Error("Invalid NetPath environment fields: " + fields);
  }

  const values = parsed.data;
  if (values.MAX_IMAGE_BYTES > values.MAX_TOTAL_IMAGE_BYTES) {
    throw new Error("MAX_IMAGE_BYTES must be within MAX_TOTAL_IMAGE_BYTES.");
  }

  const project = realLocation(resolve(root));
  const requestedDir = resolve(project, values.DATA_DIR);
  const dataDir = realLocation(requestedDir);
  const servedDirs = ["public", ".next"].map((name) => resolve(project, name));
  const overlapsServedDir = servedDirs.some((served) => {
    const target = realLocation(served);
    return contains(served, requestedDir) || contains(target, dataDir) || contains(dataDir, target);
  });
  if (contains(dataDir, project) || overlapsServedDir || /^[\\/]{2}/.test(dataDir) || /[?#%]/.test(dataDir)) {
    throw new Error("DATA_DIR must be a private local directory outside public and .next.");
  }

  const databasePath = resolve(dataDir, values.DATABASE_URL.slice("file:./".length));
  const databaseEntry = lstatSync(databasePath, { throwIfNoEntry: false });
  if (databaseEntry && !databaseEntry.isFile()) {
    throw new Error("The SQLite path in DATA_DIR must be a regular file.");
  }

  const origin = new URL(values.APP_ORIGIN);
  return {
    origin: origin.origin,
    host: origin.host,
    hostname: origin.hostname,
    port: origin.port,
    dataDir,
    databasePath,
    databaseUrl: "file:" + databasePath.split(sep).join("/"),
    timezone: values.DEFAULT_TIMEZONE,
    maxImageBytes: values.MAX_IMAGE_BYTES,
    maxTotalImageBytes: values.MAX_TOTAL_IMAGE_BYTES,
    maxBackupBytes: values.MAX_BACKUP_BYTES,
    environment: {
      ...values,
      DATA_DIR: dataDir,
      MAX_IMAGE_BYTES: String(values.MAX_IMAGE_BYTES),
      MAX_TOTAL_IMAGE_BYTES: String(values.MAX_TOTAL_IMAGE_BYTES),
      MAX_BACKUP_BYTES: String(values.MAX_BACKUP_BYTES),
    },
  };
}
