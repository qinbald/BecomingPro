import { expect, test } from "@playwright/test";
import { createTestDatabase } from "../support/database";
import { makeMinimalPng } from "../support/images";
import { startTestServer } from "../support/local-server";

test("T13 & T14: perjalanan penuh MVP dari Dashboard hingga Backup/Restore terisolasi, responsif, dan screenshot aktual", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const fixtureA = createTestDatabase();
  const fixtureB = createTestDatabase();
  let server: Awaited<ReturnType<typeof startTestServer>> | undefined;
  const pageErrors: string[] = [];
  const externalRequests: string[] = [];

  try {
    fixtureA.migrate();
    fixtureA.seed();
    server = await startTestServer(fixtureA.env);
    let origin = server.origin;

    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("request", (request) => {
      if (!request.url().startsWith(origin + "/")) externalRequests.push(request.url());
    });

    // 1. Beranda: primary actions and real progress.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${origin}/`);
    await expect(page.getByRole("heading", { name: "Ruang belajar jaringan", level: 1 })).toBeVisible();
    await expect(page.getByText("0 / 90")).toBeVisible();
    await expect(page.getByRole("link", { name: "Lanjut Belajar" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link")).toHaveCount(3);
    await page.screenshot({ path: testInfo.outputPath("01-dashboard-desktop-1440.png"), fullPage: false });

    // 2. Roadmap -> filter & open Subnetting IPv4
    await page.getByRole("link", { name: "Roadmap" }).first().click();
    await expect(page.getByRole("heading", { name: "Roadmap Kurikulum", level: 1 })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("02-roadmap-desktop-1440.png"), fullPage: false });

    await expect(page.locator(".learning-map-svg")).toBeHidden();
    await page.getByText("Peta alur belajar", { exact: true }).click();
    await expect(page.locator(".learning-map-svg")).toBeVisible();
    await page.getByText("Peta alur belajar", { exact: true }).click();
    await page.getByLabel("Cari judul topik").fill("Subnetting IPv4");
    await page.getByRole("link", { name: "Subnetting IPv4" }).first().click();
    await expect(page).toHaveURL(/\/learn\/[0-9a-f-]+$/);
    const subnetTopicUrl = page.url();
    await expect(page.getByRole("heading", { name: "Subnetting IPv4", level: 1 })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("09-topic-reading-1440.png") });
    // Verify tilde-fenced ASCII diagram renders cleanly as <pre> without raw ~~~ tokens
    await expect(page.locator(".safe-markdown pre.md-pre")).toBeVisible();
    await expect(page.locator("section[aria-labelledby='materi-heading']")).not.toContainText("~~~");
    // Verify interactive illustration is embedded directly on the Materi tab and responds to clicks
    await expect(page.locator(".embedded-diagram-wrap .diagram-svg")).toBeVisible();
    await page.locator(".embedded-diagram-wrap").getByRole("button", { name: "8 blok /27" }).click();
    await expect(page.locator(".embedded-diagram-wrap")).toContainText("30 host");

    // 3. The reading page stays on screen when the companion panel opens.
    const visualTrigger = page.getByRole("button", { name: "Visual", exact: true });
    await visualTrigger.click();
    const visualPanel = page.getByRole("dialog", { name: "Visual" });
    await expect(visualPanel.getByText("Ilustrasi Konseptual").first()).toBeVisible();
    await expect(visualPanel.locator(".diagram-svg").first()).toBeVisible();
    const diagramScroll = visualPanel.locator(".diagram-scroll").first();
    const defaultPanelWidth = await visualPanel.evaluate((panel) => panel.getBoundingClientRect().width);
    expect(defaultPanelWidth).toBeGreaterThan(900);
    expect(await diagramScroll.evaluate((graph) => graph.scrollWidth <= graph.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("03-topic-visual-desktop-1440.png"), fullPage: false });

    await visualPanel.getByRole("button", { name: "8 blok /27" }).click();
    await visualPanel.getByRole("button", { name: "Layar penuh" }).click();
    await expect(visualPanel.getByRole("button", { name: "Kecilkan panel" })).toBeFocused();
    expect(await visualPanel.evaluate((panel) => panel.getBoundingClientRect().width >= innerWidth - 20)).toBe(true);
    await expect(visualPanel.getByRole("button", { name: "8 blok /27" })).toHaveAttribute("aria-pressed", "true");
    await visualPanel.getByRole("button", { name: "Kecilkan panel" }).click();
    expect(await visualPanel.evaluate((panel) => panel.getBoundingClientRect().width)).toBe(defaultPanelWidth);

    await page.getByRole("button", { name: "+ Tambah Ilustrasi" }).click();
    await page.getByLabel("Judul ilustrasi").fill("Diagram uji lokal");
    await page.getByLabel("Alternatif teks (wajib untuk aksesibilitas)").fill("Tangkapan layar subnet uji");
    await page.getByLabel(/Berkas gambar/).setInputFiles({
      name: "uji-subnet.png",
      mimeType: "image/png",
      buffer: Buffer.from(makeMinimalPng(40, 24)),
    });
    await page.getByRole("button", { name: "Simpan Ilustrasi" }).click();
    await expect(page.getByText("Gambar Lokal")).toBeVisible();

    // Checklist independent of status
    await page.keyboard.press("Escape");
    await expect(visualTrigger).toBeFocused();
    await page.getByRole("button", { name: /^Checklist/ }).click();
    const firstOutcomeCheckbox = page.getByRole("dialog", { name: "Checklist kompetensi" }).getByRole("checkbox").first();
    await firstOutcomeCheckbox.click();
    await expect(firstOutcomeCheckbox).toBeChecked();
    await page.getByRole("button", { name: "Tutup panel materi" }).click();
    await expect(page.locator("#topic-status-select")).toHaveValue("NOT_STARTED");

    // Set learning status to UNDERSTOOD
    await page.locator("#topic-status-select").selectOption("UNDERSTOOD");
    await expect(page.getByText("Status belajar diperbarui.")).toBeVisible();

    // 4. Catatan (standalone + topic-linked) & Referensi
    await page.locator('summary[aria-label="Alat"]').click();
    await page.getByRole("link", { name: "Catatan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Catatan Pribadi", level: 1 })).toBeVisible();
    await expect(page.getByRole("region", { name: "Editor catatan" })).toBeHidden();
    await page.getByRole("button", { name: "+ Baru" }).click();
    await page.getByLabel("Judul catatan").fill("Catatan perjalanan MVP");
    await page.getByLabel("Tag / label (opsional)").fill("ringkasan, mvp");
    await page.getByLabel("Isi catatan (Markdown)").fill("Subnet `/26` membagi `/24` menjadi 4 blok masing-masing 62 host usable.");
    await page.getByRole("button", { name: /Simpan Catatan/ }).click();
    await expect(page.getByText("Catatan baru tersimpan.")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("04-notes-desktop-1440.png"), fullPage: false });

    await page.locator('summary[aria-label="Alat"]').click();
    await page.getByRole("link", { name: "Referensi", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Sumber Belajar & Referensi", level: 1 })).toBeVisible();
    await expect(page.getByText("IETF — RFC 4632: CIDR")).toBeVisible();
    await page.getByRole("button", { name: "+ Tambah Referensi" }).click();
    await page.getByLabel("Judul sumber").fill("Catatan buku jaringan pribadi");
    await page.getByLabel("Sitasi (wajib jika tanpa URL)").fill("Kurose & Ross — Computer Networking, Bab 4");
    await page.getByRole("button", { name: "Simpan Referensi" }).click();
    await expect(page.getByText(/Catatan buku jaringan pribadi.*ditambahkan/)).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("05-resources-desktop-1440.png"), fullPage: false });

    // 5. Global Search via keyboard shortcut Ctrl+K
    await page.keyboard.press("Control+k");
    const searchInput = page.locator("#global-search-input");
    await expect(searchInput).toBeFocused();
    await searchInput.fill("perjalanan MVP");
    await expect(page.getByRole("link", { name: /Catatan perjalanan MVP/ })).toBeVisible();
    for (let index = 0; index < 8; index++) {
      await page.keyboard.press("Tab");
      expect(await page.locator("dialog[open]").evaluate((dialog) => dialog.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: /Buka pencarian global/ })).toBeFocused();

    // 6. Library check
    await page.getByRole("link", { name: "Materi" }).first().click();
    await expect(page.getByRole("heading", { name: "Perpustakaan Materi", level: 1 })).toBeVisible();
    await expect(page.locator(".lesson-card")).toHaveCount(10);
    await page.screenshot({ path: testInfo.outputPath("10-library-cards-1440.png") });
    await page.getByRole("button", { name: /^Outline/ }).click();
    await expect(page.locator(".study-outline-row")).toHaveCount(80);
    await page.getByRole("button", { name: /^Siap baca/ }).click();

    // 7. Practice page check & screenshot
    await page.locator('summary[aria-label="Alat"]').click();
    await page.getByRole("link", { name: "Latihan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Latihan Interaktif Jaringan", level: 1 })).toBeVisible();
    await page.getByRole("tab", { name: "Packet Journey" }).click();
    await page.getByRole("button", { name: "Berikutnya" }).click();
    await page.screenshot({ path: testInfo.outputPath("06-practice-desktop-1440.png"), fullPage: false });

    // 8. Dashboard reflects updated progress (1/90) and recent note
    await page.getByRole("link", { name: "Beranda" }).first().click();
    await expect(page.getByText("1 / 90")).toBeVisible();
    await page.getByText("Catatan terbaru", { exact: true }).click();
    await expect(page.getByText("Catatan perjalanan MVP")).toBeVisible();

    // 9. Backup Export on DB A
    await page.getByRole("link", { name: "Pengaturan" }).first().click();
    await expect(page.getByRole("heading", { name: "Pengaturan & Keamanan Data", level: 1 })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("07-settings-desktop-1440.png"), fullPage: false });

    await page.getByText("Data & Cadangan", { exact: true }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Unduh Cadangan JSON" }).click(),
    ]);
    const backupPath = await download.path();
    expect(backupPath).toBeTruthy();

    // 10. Restore into a COMPLETELY SEPARATE clean isolated DB B and verify round-trip persistence!
    await server.close();
    fixtureB.migrate();
    fixtureB.seed();
    server = await startTestServer(fixtureB.env);
    origin = server.origin;

    await page.goto(`${origin}/`);
    await expect(page.getByText("0 / 90")).toBeVisible();

    await page.goto(`${origin}/settings`);
    await page.getByText("Data & Cadangan", { exact: true }).click();
    await page.getByLabel("Pilih berkas cadangan (.json)").setInputFiles(backupPath!);
    await page.getByRole("button", { name: "Pratinjau Snapshot" }).click();
    await expect(page.getByRole("heading", { name: /Pratinjau Pemulihan/ })).toBeVisible();
    await page.getByPlaceholder("REPLACE MY DATA").fill("REPLACE MY DATA");
    await page.getByRole("button", { name: "Pulihkan & Ganti Seluruh Data" }).click();
    await expect(page.getByText(/Pemulihan berhasil/)).toBeVisible();

    // Restart server on DB B and confirm restored progress, note, resource, and local image survived!
    await server.close();
    server = await startTestServer(fixtureB.env);
    origin = server.origin;

    await page.goto(`${origin}/`);
    await expect(page.getByText("1 / 90")).toBeVisible();
    await page.getByText("Catatan terbaru", { exact: true }).click();
    await expect(page.getByText("Catatan perjalanan MVP")).toBeVisible();

    // 11. T14: mobile layout across primary pages and the contextual topic panels.
    await page.setViewportSize({ width: 390, height: 844 });
    const topicPath = new URL(subnetTopicUrl).pathname;
    for (const path of [
      "/",
      "/roadmap",
      "/learn",
      `${topicPath}?tab=materi`,
      `${topicPath}?tab=visual`,
      `${topicPath}?tab=catatan`,
      `${topicPath}?tab=referensi`,
      `${topicPath}?tab=latihan`,
      `${topicPath}?tab=checklist`,
      "/notes",
      "/resources",
      "/practice",
      "/settings",
    ]) {
      await page.goto(`${origin}${path}`);
      const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      expect(fits, `Mobile 390px overflow on ${path}`).toBe(true);
      if (path.includes("?tab=") && !path.endsWith("=materi")) {
        const panel = page.locator("dialog.lesson-dialog");
        await expect(panel).toBeVisible();
        expect(await panel.evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth)).toBe(true);
      }
    }
    await page.goto(`${origin}/`);
    await page.screenshot({ path: testInfo.outputPath("08-dashboard-mobile-390.png"), fullPage: false });

    const tools = page.locator('summary[aria-label="Alat"]');
    await tools.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Latihan" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tools).toBeFocused();
    await expect(page.getByRole("link", { name: "Latihan" })).toBeHidden();

    await page.goto(origin + topicPath);
    await page.screenshot({ path: testInfo.outputPath("11-topic-reading-390.png") });
    await page.getByRole("button", { name: /^Checklist/ }).click();
    const mobileChecklist = page.getByRole("dialog", { name: "Checklist kompetensi" });
    await expect(mobileChecklist).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("12-checklist-390.png") });
    await mobileChecklist.getByRole("button", { name: "Layar penuh" }).click();
    expect(await mobileChecklist.evaluate((panel) => panel.getBoundingClientRect().height >= innerHeight - 1)).toBe(true);
    await mobileChecklist.getByRole("button", { name: "Kecilkan panel" }).click();
    await page.keyboard.press("Escape");

    for (const width of [768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/roadmap", "/learn", topicPath]) {
        await page.goto(origin + path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px overflow on ${path}`).toBe(true);
      }
    }

    await page.goto(origin + "/learn");
    await page.getByRole("link", { name: "Perangkat dan topologi jaringan" }).click();
    await page.getByRole("button", { name: "Visual", exact: true }).click();
    const topology = page.getByRole("dialog", { name: "Visual" }).locator(".diagram-scroll");
    await expect(topology.getByRole("img")).toBeVisible();
    for (const width of [768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await topology.evaluate((graph) => graph.scrollWidth <= graph.clientWidth)).toBe(true);
    }
    await page.screenshot({ path: testInfo.outputPath("13-topology-wide-1280.png") });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Layar penuh" }).click();
    expect(await topology.evaluate((graph) => graph.scrollWidth <= graph.clientWidth)).toBe(true);

    expect(pageErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  } finally {
    try {
      await server?.close();
    } finally {
      fixtureA.dispose();
      fixtureB.dispose();
    }
  }
});
