import { expect, test } from "@playwright/test";
import { createTestDatabase } from "../support/database";
import { requestLocal, startTestServer } from "../support/local-server";

test("menjalankan alur interaksi Phase 1C: self-check, IPv4 Subnet Lab, Packet Journey, dan catatan latihan", async ({ page }) => {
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

    // Find subnetting topic and an outline topic without self-checks
    const topicsResp = await requestLocal(origin, "/api/topics?limit=100", "GET");
    const allTopics = JSON.parse(topicsResp.text).data as { id: string; slug: string; contentState: string }[];
    const subnetTopic = allTopics.find((t) => t.slug === "subnetting-ipv4")!;
    const outlineTopic = allTopics.find((t) => t.contentState === "OUTLINE")!;

    // 1. Open topic page: verify self-check reveal (question first, answer hidden) on Latihan tab, safe Markdown, practice link
    await page.goto(`${origin}/learn/${subnetTopic.id}?tab=latihan`);
    await expect(page.getByRole("heading", { name: "Self-Check Mandiri", level: 2 })).toBeVisible();
    const firstToggle = page.getByRole("button", { name: "Tampilkan jawaban" }).first();
    await expect(firstToggle).toHaveAttribute("aria-expanded", "false");
    await firstToggle.click();
    await expect(page.getByRole("button", { name: "Sembunyikan jawaban" }).first()).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Pembahasan:").first()).toBeVisible();

    // Open outline topic -> safe Markdown blocks HTML & remote images, Latihan tab shows empty self-check state
    const settingsResp = await requestLocal(origin, "/api/settings", "GET");
    const epoch = JSON.parse(settingsResp.text).data.workspaceEpoch as string;
    const patchSafe = await requestLocal(origin, `/api/topics/${outlineTopic.id}`, "PATCH", {
      Origin: origin,
      "X-NetPath-Epoch": epoch,
      "Content-Type": "application/json",
    }, [JSON.stringify({
      expectedVersion: 1,
      bodyMarkdown: "Uji aman: <script>window.__netpathXss=1</script> ![remote](https://evil.invalid/p.png) ![hilang](/api/images/11111111-1111-4111-8111-111111111111)",
    })]);
    expect(patchSafe.status).toBe(200);

    await page.goto(`${origin}/learn/${outlineTopic.id}`);
    await expect(page.getByText("[Gambar jarak jauh diblokir: remote]")).toBeVisible();
    await expect(page.getByText(/Gambar tidak tersedia/)).toBeVisible();
    expect(await page.evaluate(() => Boolean((window as unknown as { __netpathXss?: number }).__netpathXss))).toBe(false);
    await page.goto(`${origin}/learn/${outlineTopic.id}?tab=latihan`);
    await expect(page.getByText("Belum ada pertanyaan self-check untuk topik ini.")).toBeVisible();

    // Open the contextual practice card directly from the reading page.
    await page.goto(`${origin}/learn/${subnetTopic.id}`);
    await page.getByRole("region", { name: "Latihan terkait" }).getByRole("link", { name: "Buka IPv4 Subnet Lab" }).click();
    await expect(page).toHaveURL(new RegExp(`/practice\\?tool=subnet&topicId=${subnetTopic.id}`));
    await expect(page.getByText("Latihan terkait materi:")).toBeVisible();

    // 2. IPv4 Subnet Lab — Calculator mode (/26, /31, /32, /0, invalid inputs)
    await expect(page.getByText("255.255.255.192").first()).toBeVisible();
    await expect(page.getByText("192.168.1.128").first()).toBeVisible();
    await expect(page.getByText("192.168.1.191").first()).toBeVisible();
    await expect(page.getByText("11000000.10101000.00000001.10000010")).toBeVisible();

    await page.getByRole("button", { name: "/31 P2P" }).click();
    await expect(page.getByText("Tidak berlaku pada /31 point-to-point")).toBeVisible();
    await expect(page.getByText("RFC 3021").first()).toBeVisible();

    await page.getByRole("button", { name: "/32 Host" }).click();
    await expect(page.getByText("Tidak berlaku pada /32 host route")).toBeVisible();

    await page.getByRole("button", { name: "/0 Default" }).click();
    await expect(page.getByText(/perhitungan aljabar semata/)).toBeVisible();

    // Invalid IP & decimal prefix validation
    const ipField = page.getByLabel("Alamat IPv4");
    const prefixField = page.getByLabel("Prefix (0–32)");
    await ipField.fill("256.1.1.1");
    await expect(page.locator("main").getByRole("alert")).toContainText("0 dan 255");
    await ipField.fill("192.168.1.130");
    await prefixField.fill("24.5");
    await expect(page.locator("main").getByRole("alert")).toContainText("bilangan bulat");
    await prefixField.fill("26");

    // 3. Explicit Save to PRACTICE Note via Phase 1B API
    await page.getByRole("button", { name: "Simpan hasil ke Catatan Latihan" }).click();
    await page.getByRole("button", { name: "Simpan catatan" }).click();
    await expect(page.getByText(/Catatan latihan tersimpan/)).toBeVisible();

    // Verify note persisted as PRACTICE and topic status untouched
    const notesAfter = JSON.parse((await requestLocal(origin, "/api/notes?kind=PRACTICE", "GET")).text);
    expect(notesAfter.meta.total).toBe(1);
    expect(notesAfter.data[0].topicId).toBe(subnetTopic.id);
    const topicAfter = JSON.parse((await requestLocal(origin, `/api/topics/${subnetTopic.id}`, "GET")).text).data;
    expect(topicAfter.status).toBe("NOT_STARTED");
    expect(topicAfter.version).toBe(1);

    // 4. Exercise mode
    await page.getByRole("tab", { name: "Latihan Subnetting" }).click();
    const promptBefore = await page.locator(".exercise-prompt").textContent();
    await page.getByLabel("Jumlah host usable").fill("62");
    await page.getByRole("button", { name: "Periksa Jawaban" }).click();
    await expect(page.getByText(/Langkah|Host bits/)).toBeVisible();
    await page.getByRole("button", { name: "Soal Baru" }).click();
    await expect(page.getByLabel("Jumlah host usable")).toHaveValue("");
    expect(promptBefore).toBeTruthy();

    // 5. Packet Journey — CROSS_SUBNET & SAME_SUBNET step navigation & SVG edge integrity
    await page.getByRole("tab", { name: "Packet Journey" }).click();
    await expect(page.getByRole("heading", { name: "Packet Journey", level: 2 })).toBeVisible();
    await expect(page.getByText("Langkah 1 dari 11")).toBeVisible();
    // Cross-subnet physical topology has exactly 4 edges (A-S1, S1-R, R-S2, S2-B)
    await expect(page.locator(".journey-svg line.edge-line")).toHaveCount(4);

    // Step 2: ARP request -> no IPv4 packet, still exactly 4 physical edges
    await page.getByRole("button", { name: "Berikutnya" }).click();
    await expect(page.getByText("Langkah 2 dari 11")).toBeVisible();
    await expect(page.getByText(/Tidak ada paket IPv4/)).toBeVisible();
    await expect(page.locator(".journey-svg line.edge-line")).toHaveCount(4);

    // Advance to step 6 (Router forwarding: TTL 63) and step 9 (new frame: MAC changed, TTL 63)
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: "Berikutnya" }).click();
    }
    await expect(page.getByText("Langkah 6 dari 11")).toBeVisible();
    await expect(page.getByText("63", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Sebelumnya" }).click();
    await expect(page.getByText("Langkah 5 dari 11")).toBeVisible();
    await expect(page.getByText("64", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByText("Langkah 1 dari 11")).toBeVisible();

    // Switch to SAME_SUBNET -> 2 physical edges (A-S1, S1-B), 6 steps
    await page.getByRole("tab", { name: "Satu Subnet" }).click();
    await expect(page.getByText("Langkah 1 dari 6")).toBeVisible();
    await expect(page.locator(".journey-svg line.edge-line")).toHaveCount(2);

    // 6. Responsive 390px check (no horizontal document overflow)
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
