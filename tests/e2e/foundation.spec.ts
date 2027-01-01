import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { expect, test } from "@playwright/test";
import { createTestDatabase } from "../support/database";
import { requestLocal, startTestServer } from "../support/local-server";

let fixture: ReturnType<typeof createTestDatabase>;
let server: Awaited<ReturnType<typeof startTestServer>>;

test.beforeAll(async () => {
  fixture = createTestDatabase();
  fixture.migrate();
  fixture.seed();
  server = await startTestServer(fixture.env);
});

test.afterAll(async () => {
  try {
    await server?.close();
  } finally {
    fixture?.dispose();
  }
});

test("serves private settings and rejects invalid local requests and stale writes", async () => {
  const { origin } = server;
  const route = "/api/settings";
  const response = await requestLocal(origin, route, "GET");
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("access-control-allow-origin")).toBeNull();
  const original = JSON.parse(response.text).data;
  expect(Object.keys(original).sort()).toEqual(["dataSchemaVersion", "theme", "timezone", "workspaceEpoch"]);

  const invalidHeaders: Record<string, string>[] = [
    { Host: "remote.invalid" },
    { "X-Forwarded-Host": "remote.invalid" },
    { Forwarded: "host=remote.invalid" },
  ];
  for (const path of ["/", route]) {
    for (const headers of invalidHeaders) {
      const denied = await requestLocal(origin, path, "GET", headers);
      expect(denied.status).toBe(403);
      expect(denied.text).not.toContain(original.workspaceEpoch);
    }
  }
  const page = await requestLocal(origin, "/", "GET");
  expect(page.status).toBe(200);
  expect(page.headers.get("cache-control")).toContain("no-store");
  expect(page.headers.get("x-frame-options")).toBe("DENY");

  const validHeaders = { Origin: origin, "Content-Type": "application/json", "X-NetPath-Epoch": original.workspaceEpoch };
  const body = ['{"theme":"light"}'];
  expect((await requestLocal(origin, route, "PATCH", { ...validHeaders, Origin: "http://127.0.0.1:2" }, body)).status).toBe(403);
  expect((await requestLocal(origin, route, "PATCH", { "Content-Type": "application/json" }, body)).status).toBe(403);
  expect((await requestLocal(origin, route, "OPTIONS", { Origin: "https://remote.invalid" })).status).toBe(403);
  expect((await requestLocal(origin, route, "POST", validHeaders, body)).status).toBe(405);
  expect((await requestLocal(origin, route, "PATCH", { ...validHeaders, "Content-Type": "text/plain" }, body)).status).toBe(415);
  expect((await requestLocal(origin, route, "PATCH", validHeaders, ["{"])).status).toBe(400);
  expect((await requestLocal(origin, route, "PATCH", validHeaders, ['{"theme":"light","timezone":"UTC"}'])).status).toBe(422);

  const oversized = body.concat(Array.from({ length: 9 }, () => " ".repeat(64 * 1024)));
  expect((await requestLocal(origin, route, "PATCH", {
    ...validHeaders, "Content-Length": String(oversized.join("").length),
  }, oversized)).status).toBe(413);
  expect((await requestLocal(origin, route, "PATCH", validHeaders, oversized)).status).toBe(413);
  const stale = await requestLocal(origin, route, "PATCH", { ...validHeaders, "X-NetPath-Epoch": randomUUID() }, body);
  expect(stale.status).toBe(409);
  expect(JSON.parse(stale.text).error.code).toBe("WORKSPACE_RELOADED");

  const lock = new DatabaseSync(fixture.path);
  try {
    lock.exec("BEGIN IMMEDIATE");
    const busy = await requestLocal(origin, route, "PATCH", validHeaders, body);
    expect(busy.status, busy.text).toBe(503);
    expect(JSON.parse(busy.text).error.code).toBe("DATABASE_BUSY");
  } finally {
    lock.exec("ROLLBACK");
    lock.close();
  }
  expect(JSON.parse((await requestLocal(origin, route, "GET")).text).data).toEqual(original);
});

test("shows a keyboard-accessible shell with persistent light and system themes", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  const external: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith(server.origin + "/")) external.push(request.url());
  });
  await page.goto(server.origin);
  await expect(page.getByRole("heading", { name: "Ruang belajar jaringan", level: 1 })).toBeVisible();
  await expect(page.getByText("Dikuasai (topik aktif)")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Langsung ke konten" })).toBeFocused();
  const settings = page.getByRole("link", { name: "Pengaturan" });
  await settings.focus();
  await expect(settings).toHaveCSS("outline-style", "solid");
  await page.screenshot({ path: testInfo.outputPath("desktop-1440.png") });

  async function changeTheme(value: string) {
    await page.getByRole("link", { name: "Pengaturan" }).click();
    const theme = page.getByLabel("Tema antarmuka");
    await theme.selectOption(value);
    await page.getByRole("button", { name: "Simpan Preferensi" }).click();
    await expect(page.getByText("Tema dan zona waktu tersimpan.")).toBeVisible();
    await page.getByRole("link", { name: "Beranda" }).click();
    await expect(page.getByRole("heading", { name: "Ruang belajar jaringan" })).toBeVisible();
    await expect(page.locator("#workspace")).toHaveAttribute("data-theme", value);
  }

  await changeTheme("light");
  await page.reload();
  const workspace = page.locator("#workspace");
  await expect(workspace).toHaveCSS("background-color", "rgb(247, 249, 252)");

  await page.setViewportSize({ width: 390, height: 844 });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(fits).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("mobile-390.png") });

  for (const selected of ["light", "dark"]) {
    if (selected === "dark") await changeTheme("dark");
    const ratios = await page.evaluate(() => {
      function luminance(rgb: string) {
        const channels = rgb.match(/\d+/g)!.slice(0, 3).map((part) => {
          const channel = Number(part) / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
      }
      return [
        [".wordmark", ".topbar"], ["h1", ".workspace"], [".stat-card h2", ".stat-card"],
        [".study-progress-card .muted", ".stat-card"],
      ].map(([text, surface]) => {
        const foreground = luminance(getComputedStyle(document.querySelector(text)!).color);
        const background = luminance(getComputedStyle(document.querySelector(surface)!).backgroundColor);
        return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
      });
    });
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  }

  await changeTheme("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(workspace).toHaveCSS("background-color", "rgb(247, 249, 252)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(workspace).toHaveCSS("background-color", "rgb(11, 18, 32)");
  expect(pageErrors).toEqual([]);
  expect(external).toEqual([]);

  await server.close();
  server = await startTestServer(fixture.env);
  await page.goto(server.origin);
  await expect(page.locator("#workspace")).toHaveAttribute("data-theme", "system");
});
