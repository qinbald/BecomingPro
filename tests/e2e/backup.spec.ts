import { expect, test } from "@playwright/test";
import { createTestDatabase } from "../support/database";
import { requestLocal, startTestServer } from "../support/local-server";

test("menjalankan alur ekspor, pratinjau, batal, konfirmasi, restore, reload, dan penanganan error pada /settings", async ({ page }) => {
  const fixture = createTestDatabase();
  let server: Awaited<ReturnType<typeof startTestServer>> | undefined;
  const pageErrors: string[] = [];
  const externalRequests: string[] = [];

  try {
    fixture.migrate();
    fixture.seed();
    server = await startTestServer(fixture.env);
    const origin = server.origin;

    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("request", (request) => {
      if (!request.url().startsWith(origin + "/")) externalRequests.push(request.url());
    });

    // Guard check on export endpoint
    expect((await requestLocal(origin, "/api/backup/export", "GET", { Host: "remote.invalid" })).status).toBe(403);

    // 1. Open /settings, verify real storage metrics, save theme + timezone
    await page.goto(`${origin}/settings`);
    await expect(page.getByRole("heading", { name: "Pengaturan & Keamanan Data", level: 1 })).toBeVisible();
    await page.getByText("Informasi Aplikasi & Penggunaan Penyimpanan", { exact: true }).click();
    await expect(page.getByText("Ukuran berkas SQLite")).toBeVisible();
    await expect(page.getByText("Penggunaan gambar lokal")).toBeVisible();

    await page.getByLabel("Zona waktu (IANA)").selectOption("Asia/Makassar");
    await page.getByRole("button", { name: "Simpan Preferensi" }).click();
    await expect(page.getByText("Tema dan zona waktu tersimpan.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Zona waktu (IANA)")).toHaveValue("Asia/Makassar");

    // 2. Create a note & verify individual Markdown export
    const initialSettings = JSON.parse((await requestLocal(origin, "/api/settings", "GET")).text).data;
    const noteRes = await requestLocal(origin, "/api/notes", "POST", {
      Origin: origin,
      "X-NetPath-Epoch": initialSettings.workspaceEpoch,
      "Content-Type": "application/json",
    }, [JSON.stringify({ title: "Catatan awal sebelum backup", bodyMarkdown: "Isi catatan awal." })]);
    expect(noteRes.status).toBe(201);
    const createdNoteId = JSON.parse(noteRes.text).data.id as string;

    const mdExport = await requestLocal(origin, `/api/notes/${createdNoteId}/export`, "GET");
    expect(mdExport.status).toBe(200);
    expect(mdExport.headers.get("content-type")).toContain("text/markdown");
    expect(mdExport.headers.get("cache-control")).toContain("no-store");
    expect(mdExport.text).toContain("# Catatan awal sebelum backup");

    // 3. Download backup via /settings UI
    await page.getByText("Data & Cadangan", { exact: true }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Unduh Cadangan JSON" }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^netpath-backup-\d{8}-\d{6}Z\.json$/);
    const backupPath = await download.path();
    expect(backupPath).toBeTruthy();

    // 4. Add a second note after backup so current state diverges (notes: 2 vs snapshot: 1)
    const note2Res = await requestLocal(origin, "/api/notes", "POST", {
      Origin: origin,
      "X-NetPath-Epoch": initialSettings.workspaceEpoch,
      "Content-Type": "application/json",
    }, [JSON.stringify({ title: "Catatan tambahan sementara", bodyMarkdown: "Akan terganti saat restore." })]);
    expect(note2Res.status).toBe(201);

    // 5. Upload corrupt JSON file -> clear error feedback
    await page.getByLabel("Pilih berkas cadangan (.json)").setInputFiles({
      name: "rusak.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"format":"wrong","schemaVersion":99}', "utf8"),
    });
    await page.getByRole("button", { name: "Pratinjau Snapshot" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText(/tidak valid|tidak didukung/i);

    // 6. Select valid backup -> Preview -> Cancel (no DB change)
    await page.getByLabel("Pilih berkas cadangan (.json)").setInputFiles(backupPath!);
    await page.getByRole("button", { name: "Pratinjau Snapshot" }).click();
    await expect(page.getByRole("heading", { name: /Pratinjau Pemulihan/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pulihkan & Ganti Seluruh Data" })).toBeDisabled();
    await page.getByRole("button", { name: "Batal" }).click();
    await expect(page.getByText(/dibatalkan/i)).toBeVisible();
    expect(JSON.parse((await requestLocal(origin, "/api/notes", "GET")).text).meta.total).toBe(2);

    // 7. Preview -> mutate DB in background -> confirm -> triggers RESTORE_STALE
    await page.getByRole("button", { name: "Pratinjau Snapshot" }).click();
    await expect(page.getByRole("heading", { name: /Pratinjau Pemulihan/ })).toBeVisible();
    const note3Res = await requestLocal(origin, "/api/notes", "POST", {
      Origin: origin,
      "X-NetPath-Epoch": initialSettings.workspaceEpoch,
      "Content-Type": "application/json",
    }, [JSON.stringify({ title: "Catatan pemicu stale" })]);
    expect(note3Res.status).toBe(201);

    await page.getByPlaceholder("REPLACE MY DATA").fill("REPLACE MY DATA");
    await page.getByRole("button", { name: "Pulihkan & Ganti Seluruh Data" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText(/berubah sejak pratinjau/i);
    expect(JSON.parse((await requestLocal(origin, "/api/notes", "GET")).text).meta.total).toBe(3);

    // 8. Fresh Preview -> Confirm "REPLACE MY DATA" -> Restore -> Reload -> verify restored state & stale epoch
    await page.getByRole("button", { name: "Pratinjau Snapshot" }).click();
    await expect(page.getByRole("heading", { name: /Pratinjau Pemulihan/ })).toBeVisible();
    await page.getByPlaceholder("REPLACE MY DATA").fill("REPLACE MY DATA");
    await page.getByRole("button", { name: "Pulihkan & Ganti Seluruh Data" }).click();
    await expect(page.getByText(/Pemulihan berhasil/)).toBeVisible();
    await expect(page.getByText(/Recovery SHA-256:/)).toBeVisible();

    // Reload button refreshes workspace cleanly
    await page.getByRole("button", { name: "Muat Ulang Ruang Kerja" }).click();
    await expect(page.getByRole("heading", { name: "Pengaturan & Keamanan Data", level: 1 })).toBeVisible();

    // Notes back to 1, and old epoch rejected with 409 WORKSPACE_RELOADED
    expect(JSON.parse((await requestLocal(origin, "/api/notes", "GET")).text).meta.total).toBe(1);
    const staleWrite = await requestLocal(origin, "/api/notes", "POST", {
      Origin: origin,
      "X-NetPath-Epoch": initialSettings.workspaceEpoch,
      "Content-Type": "application/json",
    }, [JSON.stringify({ title: "Tab lama" })]);
    expect(staleWrite.status).toBe(409);
    expect(JSON.parse(staleWrite.text).error.code).toBe("WORKSPACE_RELOADED");

    // Mobile 390px overflow check
    await page.setViewportSize({ width: 390, height: 844 });
    const fitsMobile = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fitsMobile).toBe(true);

    expect(pageErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  } finally {
    try {
      await server?.close();
    } finally {
      fixture.dispose();
    }
  }
});
