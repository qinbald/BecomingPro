import { createServer, type IncomingMessage } from "node:http";
import { loadConfig } from "../lib/server/config.ts";
import { allowsLocalRequest } from "../lib/server/guard.ts";
import { localAccessDenied } from "../lib/server/http.ts";
import { loadLocalEnv } from "../lib/server/load-env.ts";

const mode = process.argv[2];
if (process.argv.length !== 3 || (mode !== "dev" && mode !== "start")) {
  throw new Error("Use pnpm dev or pnpm start, and set APP_ORIGIN to change the port.");
}

loadLocalEnv();
const local = loadConfig();
const dev = mode === "dev";
Object.assign(process.env, local.environment, {
  NODE_ENV: dev ? "development" : "production",
  NEXT_TELEMETRY_DISABLED: "1",
});

function permits(request: IncomingMessage, method = request.method ?? "") {
  return allowsLocalRequest({
    get: (header) => request.headersDistinct[header]?.join(",") ?? null,
  }, method, local);
}

const server = createServer({
  shouldUpgradeCallback: (request) => dev && permits(request, "UPGRADE"),
});
const { default: next } = await import("next");
const app = next({ dev, webpack: true, hostname: local.hostname, port: Number(local.port), httpServer: server });
const handle = app.getRequestHandler();
await app.prepare();

server.on("request", async (request, response) => {
  try {
    if (!permits(request, request.headers.upgrade ? "UPGRADE" : request.method)) {
      const denied = localAccessDenied();
      denied.headers.forEach((value, header) => response.setHeader(header, value));
      response.writeHead(denied.status).end(await denied.text());
      return;
    }
    await handle(request, response);
  } catch {
    console.error("HTTP_HANDLER_FAILED");
    if (!response.headersSent) response.writeHead(500, { "Cache-Control": "no-store" });
    response.end();
  }
});
server.listen(Number(local.port), local.hostname, () => console.log("NetPath " + local.origin));
