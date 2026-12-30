import { defineConfig } from "prisma/config";
import { loadConfig } from "./lib/server/config.ts";
import { loadLocalEnv } from "./lib/server/load-env.ts";

loadLocalEnv();
process.env.CHECKPOINT_DISABLE = "1";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: loadConfig().databaseUrl },
});
