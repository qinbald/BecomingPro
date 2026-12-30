import { spawn } from "node:child_process";
import { once } from "node:events";
import { request as httpRequest } from "node:http";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";

export async function startTestServer(env: NodeJS.ProcessEnv) {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const address = socket.address();
  if (!address || typeof address === "string") throw new Error("No loopback test port.");
  const origin = "http://127.0.0.1:" + address.port;
  await new Promise<void>((resolve, reject) => socket.close((error) => error ? reject(error) : resolve()));

  const mode = process.env.NETPATH_TEST_SERVER === "dev" ? "dev" : "start";
  const child = spawn(process.execPath, ["scripts/serve.ts", mode], {
    env: { ...env, APP_ORIGIN: origin },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  let output = "";
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk: Buffer) => { output = (output + chunk.toString()).slice(-5_000); });
  }
  const exited = once(child, "exit");
  const close = async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await exited;
  };

  try {
    const deadline = Date.now() + 45_000;
    while (Date.now() < deadline && child.exitCode === null) {
      const response = await fetch(origin + "/api/settings", { signal: AbortSignal.timeout(15_000) }).catch(() => null);
      if (response) {
        if (!response.ok) {
          throw new Error("NetPath readiness returned " + response.status + ".\n" + await response.text() + "\n" + output);
        }
        await response.body?.cancel();
        return { origin, close };
      }
      await delay(200);
    }
    throw new Error("NetPath did not become ready.\n" + output);
  } catch (error) {
    await close();
    throw error;
  }
}

export function requestLocal(
  origin: string,
  path: string,
  method: string,
  headers: Record<string, string> = {},
  chunks: string[] = [],
) {
  return new Promise<{ status: number; headers: Headers; text: string }>((resolve, reject) => {
    const request = httpRequest(origin + path, { method, headers, agent: false }, (response) => {
      const parts: Buffer[] = [];
      response.on("error", reject);
      response.on("data", (chunk: Buffer) => parts.push(chunk));
      response.on("end", () => {
        const headers = new Headers();
        for (const [key, value] of Object.entries(response.headers)) {
          if (value) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
        }
        resolve({ status: response.statusCode ?? 0, headers, text: Buffer.concat(parts).toString("utf8") });
      });
    });
    request.setTimeout(10_000, () => request.destroy(new Error("Local HTTP request timed out.")));
    request.on("error", reject);
    chunks.forEach((chunk) => request.write(chunk));
    request.end();
  });
}
