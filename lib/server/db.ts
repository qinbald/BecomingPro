import { stat } from "node:fs/promises";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { loadConfig } from "./config.ts";

export const LOCAL_ID = "local";
export const DATA_SCHEMA_VERSION = 1;
export const SQLITE_BUSY_MS = 1_500;

export class WorkspaceNotReadyError extends Error {}

export async function openDatabase(databasePath: string) {
  if (!(await stat(databasePath).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  }))?.isFile()) throw new WorkspaceNotReadyError();

  const adapter = new PrismaBetterSqlite3({
    url: databasePath,
    fileMustExist: true,
    timeout: SQLITE_BUSY_MS,
  });
  const db = new PrismaClient({ adapter });
  try {
    await db.$executeRaw`PRAGMA foreign_keys = ON`;
    const [foreignKeys] = await db.$queryRaw<{ foreign_keys: bigint }[]>`PRAGMA foreign_keys`;
    const [journal] = await db.$queryRaw<{ journal_mode: string }[]>`PRAGMA journal_mode = WAL`;
    if (Number(foreignKeys?.foreign_keys) !== 1 || journal?.journal_mode !== "wal") {
      throw new Error("Could not enable SQLite foreign keys and WAL.");
    }
    return db;
  } catch (error) {
    await db.$disconnect();
    throw error;
  }
}

const shared = globalThis as typeof globalThis & {
  netPathDatabase?: ReturnType<typeof openDatabase>;
};

export function getDatabase() {
  return shared.netPathDatabase ??= openDatabase(loadConfig().databasePath).catch((error: unknown) => {
    delete shared.netPathDatabase;
    throw error;
  });
}

export function prismaErrorCode(error: unknown) {
  return error && typeof error === "object" && "code" in error ? error.code : undefined;
}
