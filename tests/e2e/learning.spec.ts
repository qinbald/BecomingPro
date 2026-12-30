import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createTestDatabase } from "../support/database";
import { requestLocal, startTestServer } from "../support/local-server";

test("menghubungkan roadmap, materi, checklist dan lanjut belajar melalui HTTP", async () => {
  const fixture = createTestDatabase();
  let server: Awaited<ReturnType<typeof startTestServer>> | undefined;
  try {
    fixture.migrate();
    fixture.seed();
    server = await startTestServer(fixture.env);
    const origin = server.origin;
    const settings = await requestLocal(origin, "/api/settings", "GET");
    const epoch = JSON.parse(settings.text).data.workspaceEpoch;
    async function call(path: string, status: number, method = "GET", body?: unknown, overrides = {}) {
      const response = await requestLocal(origin, "/api/" + path, method, method === "GET" ? overrides : {
        Origin: origin, "X-NetPath-Epoch": epoch, "Content-Type": "application/json", ...overrides,
      }, body === undefined ? [] : [JSON.stringify(body)]);
      expect(response.status, method + " " + path + " " + response.text).toBe(status);
      expect(response.headers.get("cache-control")).toContain("no-store");
      return response.text ? JSON.parse(response.text) : null;
    }

    const initial = (await call("dashboard", 200)).data;
    expect(initial).toMatchObject({ activeCount: 90, understoodCount: 0, progressPercent: 0 });
    const moduleId = (await call("modules", 200)).data[0].id;
    const result = await call("topics?moduleId=" + moduleId + "&q=topologi", 200);
    const id = result.data.find(({ slug }: { slug: string }) => slug === "perangkat-dan-topologi").id;
    expect(initial.continue.topicId).toBe(id);
    expect(result.data[0]).not.toHaveProperty("bodyMarkdown");
    const detail = (await call("topics/" + id, 200)).data;
    expect(detail).toMatchObject({ contentState: "READY", status: "NOT_STARTED", version: 1 });
    expect(detail.bodyMarkdown).toContain("## Ilustrasi");
    expect(detail.selfChecks).toHaveLength(3);
    const checklistId = detail.outcomes[0].id;

    await call("topics/" + id, 403, "PATCH", { expectedVersion: 1, status: "REVIEW" }, { Origin: "https://remote.invalid" });
    await call("topics/" + id, 409, "PATCH", { expectedVersion: 1, status: "REVIEW" }, { "X-NetPath-Epoch": randomUUID() });
    await call("topics/" + id, 422, "PATCH", { expectedVersion: 1, status: "READY" });
    await call("outcomes/" + checklistId, 200, "PATCH", { checked: true });
    expect((await call("topics/" + id, 200)).data).toMatchObject({ status: "NOT_STARTED", version: 1 });
    await call("topics/" + id + "/opened", 200, "POST", {});
    expect((await call("dashboard", 200)).data.continue).toEqual({ topicId: id, reason: "LAST_OPENED" });
    const saved = (await call("topics/" + id, 200, "PATCH", { expectedVersion: 1, status: "UNDERSTOOD" })).data;
    expect(saved).toMatchObject({ status: "UNDERSTOOD", contentState: "READY", version: 2 });
    await call("topics/" + id, 409, "PATCH", { expectedVersion: 1, status: "REVIEW" });
    expect((await call("topics?status=UNDERSTOOD", 200)).meta.total).toBe(1);
    expect((await call("dashboard", 200)).data.understoodCount).toBe(1);

    await call("topics/" + id, 200, "PATCH", { expectedVersion: 2, archived: true });
    await call("outcomes/" + checklistId, 422, "PATCH", { checked: false });
    expect((await call("dashboard", 200)).data.activeCount).toBe(89);
    await call("topics/" + id, 200, "PATCH", { expectedVersion: 3, archived: false });
    await call("modules/" + moduleId, 204, "DELETE");
    expect((await call("topics/" + id, 200)).data.effectivelyArchived).toBe(true);
    expect((await call("dashboard", 200)).data).toMatchObject({ understoodCount: 0 });
    await call("modules/" + moduleId, 200, "PATCH", { archived: false });

    const personalModule = (await call("modules", 201, "POST", { title: "Modul pribadi", sortOrder: 99 })).data;
    const personal = (await call("topics", 201, "POST", { title: "Topik pribadi", moduleId: personalModule.id })).data;
    await call("topics/" + personal.id, 422, "PATCH", { expectedVersion: 1, contentState: "READY" });
    await call("topics/" + personal.id, 200, "PATCH", { expectedVersion: 1, bodyMarkdown: "Draf saya" });
    expect((await call("topics?q=%25", 200)).meta.total).toBe(0);

    await server.close();
    server = await startTestServer(fixture.env);
    const persisted = await requestLocal(server.origin, "/api/topics/" + id, "GET");
    expect(JSON.parse(persisted.text).data).toMatchObject({ status: "UNDERSTOOD", version: 4 });
    expect(JSON.parse(persisted.text).data.outcomes[0].checked).toBe(true);
  } finally {
    try {
      await server?.close();
    } finally {
      fixture.dispose();
    }
  }
});
