import { describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../lib/server/config";
import { allowsLocalRequest } from "../../lib/server/guard";
import { METADATA_BODY_LIMIT, readMetadataJson } from "../../lib/server/http";
import { withWriteGate, WriteBusyError } from "../../lib/server/mutation-gate";

describe("configuration", () => {
  it("resolves the default private local database", () => {
    expect(loadConfig({})).toMatchObject({
      hostname: "127.0.0.1",
      host: "127.0.0.1:3000",
      origin: "http://127.0.0.1:3000",
      databasePath: expect.stringMatching(/[\\/]data[\\/]netpath\.db$/),
    });
  });

  it.each([
    { APP_MODE: "hosted" }, { APP_ORIGIN: "http://0.0.0.0:3000" },
    { APP_ORIGIN: "http://localhost:3000" }, { APP_ORIGIN: "http://127.0.0.1:3000/" },
    { DATA_DIR: "./public/db" }, { DATA_DIR: "./.next/db" }, { DATA_DIR: "." },
    { DATABASE_URL: "file:./../outside.db" }, { DATABASE_URL: "https://remote.test/db" },
    { DEFAULT_TIMEZONE: "Mars/Olympus" }, { MAX_IMAGE_BYTES: "Infinity" },
    { MAX_TOTAL_IMAGE_BYTES: "1" }, { MAX_BACKUP_BYTES: "999999999" },
  ])("rejects invalid config %o", (env) => {
    expect(() => loadConfig(env)).toThrow();
  });
});

describe("local origin policy", () => {
  const local = loadConfig({});
  const host = local.host;

  it("permits canonical reads and same-origin writes", () => {
    expect(allowsLocalRequest(new Headers({ host }), "GET", local)).toBe(true);
    expect(allowsLocalRequest(new Headers({ host, origin: local.origin }), "PATCH", local)).toBe(true);
  });

  it.each([
    ["GET", {}], ["GET", { host: "localhost:3000" }],
    ["GET", { host, forwarded: "host=remote.test" }],
    ["GET", { host, "x-forwarded-host": host + ", remote.test" }],
    ["GET", { host, "x-forwarded-port": "4000" }], ["GET", { host, "x-forwarded-proto": "https" }],
    ["GET", { host, origin: "https://remote.test" }],
    ["PATCH", { host }], ["PATCH", { host, origin: "null" }],
    ["PATCH", { host, origin: "http://127.0.0.1:4000" }],
    ["OPTIONS", { host, origin: "https://remote.test" }],
  ] as [string, Record<string, string>][])("rejects %s with %o", (method, values) => {
    expect(allowsLocalRequest(new Headers(values), method, local)).toBe(false);
  });
});

describe("bounded metadata JSON", () => {
  function jsonRequest(body: BodyInit, headers = {}) {
    return new Request("http://127.0.0.1:3000/api/settings", {
      method: "PATCH",
      body,
      headers: { "content-type": "application/json", ...headers },
    });
  }

  it("parses valid UTF-8 and rejects malformed UTF-8 and JSON", async () => {
    await expect(readMetadataJson(jsonRequest('{"text":"belajar →"}'))).resolves.toEqual({ text: "belajar →" });
    await expect(readMetadataJson(jsonRequest("["))).rejects.toMatchObject({ status: 400 });
    await expect(readMetadataJson(jsonRequest(new Uint8Array([0xff])))).rejects.toMatchObject({ status: 400 });
  });

  it("accepts the exact limit and rejects oversized declared or actual bytes", async () => {
    const padded = " ".repeat(METADATA_BODY_LIMIT - 2) + "{}";
    await expect(readMetadataJson(jsonRequest(padded))).resolves.toEqual({});
    await expect(readMetadataJson(jsonRequest(padded + " "))).rejects.toMatchObject({ status: 413 });
    await expect(readMetadataJson(jsonRequest("{}", {
      "content-length": String(METADATA_BODY_LIMIT + 1),
    }))).rejects.toMatchObject({ status: 413 });
  });
});

describe("SQLite write queue", () => {
  it("serializes queued writes and releases after failure", async () => {
    const blocker = Promise.withResolvers<void>();
    const order: number[] = [];
    const first = withWriteGate(async () => {
      order.push(1);
      await blocker.promise;
      throw new Error("transaction rolled back");
    });
    const second = withWriteGate(async () => { order.push(2); });
    await vi.waitFor(() => expect(order).toEqual([1]));
    blocker.resolve();
    await expect(first).rejects.toThrow("transaction rolled back");
    await second;
    expect(order).toEqual([1, 2]);
  });

  it("expires a waiting operation without starting it or skipping a live predecessor", async () => {
    vi.useFakeTimers();
    const blocker = Promise.withResolvers<void>();
    const late = vi.fn();
    const first = withWriteGate(() => blocker.promise);
    try {
      const expiration = expect(withWriteGate(late)).rejects.toBeInstanceOf(WriteBusyError);
      await vi.advanceTimersByTimeAsync(2_000);
      await expiration;
      const after = vi.fn();
      const third = withWriteGate(after);
      expect(after).not.toHaveBeenCalled();
      blocker.resolve();
      await third;
      expect(late).not.toHaveBeenCalled();
      expect(after).toHaveBeenCalledOnce();
    } finally {
      blocker.resolve();
      await first;
      vi.useRealTimers();
    }
  });
});
