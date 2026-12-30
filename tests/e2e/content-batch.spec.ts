import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { applyContentUpdate, parseContentPackage, previewContentUpdate } from "../../lib/server/content-update";
import { openDatabase } from "../../lib/server/db";
import { createTestDatabase } from "../support/database";
import { startTestServer } from "../support/local-server";

test("membaca materi Batch 01 dan membuka pembahasan di fixture", async ({ page }) => {
  const fixture = createTestDatabase();
  let server: Awaited<ReturnType<typeof startTestServer>> | undefined;
  try {
    fixture.migrate();
    fixture.seed();
    const bytes = readFileSync("content/updates/netpath-fundamentals-batch-01.json");
    const topic = parseContentPackage(bytes).updates[0];
    const db = await openDatabase(fixture.path);
    try {
      const plan = await previewContentUpdate(db, bytes);
      await applyContentUpdate(db, bytes, plan.planDigest);
    } finally {
      await db.$disconnect();
    }
    server = await startTestServer(fixture.env);
    await page.route("**/api/topics/*/opened", (route) => route.fulfill({ status: 204 }));
    const path = server.origin + "/learn/" + topic.topicId;
    await page.goto(path);
    await expect(page.getByRole("heading", { name: topic.title, exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Cara kerja", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sumber", exact: true })).toBeVisible();
    await page.goto(path + "?tab=latihan");
    const answers = page.getByRole("button", { name: "Tampilkan jawaban" });
    await expect(answers).toHaveCount(3);
    await answers.first().click();
    await expect(page.getByRole("region", { name: "Jawaban soal 1" })).toBeVisible();
  } finally {
    try {
      await server?.close();
    } finally {
      fixture.dispose();
    }
  }
});
