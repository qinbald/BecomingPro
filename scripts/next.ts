import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { loadConfig } from "../lib/server/config.ts";
import { loadLocalEnv } from "../lib/server/load-env.ts";

const mode = process.argv[2];
if (process.argv.length !== 3 || (mode !== "build" && mode !== "typegen")) {
  throw new Error("Use the NetPath package scripts to build or generate route types.");
}

loadLocalEnv();
const config = loadConfig();
const require = createRequire(import.meta.url);
const args = [require.resolve("next/dist/bin/next"), mode];
if (mode === "build") args.push("--webpack");

const child = spawn(process.execPath, args, {
  stdio: "inherit",
  env: { ...process.env, ...config.environment, NEXT_TELEMETRY_DISABLED: "1" },
});
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => child.kill(signal));
}
child.on("exit", (code) => { process.exitCode = code ?? 1; });
