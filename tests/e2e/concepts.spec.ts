import { expect, test } from "@playwright/test";
import { topics } from "../../prisma/seed/netpath-curriculum-id";
import { createTestDatabase } from "../support/database";
import { startTestServer } from "../support/local-server";

test("P03: ilustrasi outline, panel dan bobot oktet", async ({ page }, testInfo) => {
  const fixture = createTestDatabase();
  let server: Awaited<ReturnType<typeof startTestServer>> | undefined;
  try {
    fixture.migrate();
    fixture.seed();
    server = await startTestServer(fixture.env);
    const url = (slug: string) => server!.origin + "/learn/" + topics.find(t => t.slug === slug)!.id;
    await page.goto(url("dhcp-relay"));
    const reminder = page.getByRole("complementary", { name: "Sebelum praktik" });
    await expect(reminder).toContainText("Opsional: Cisco Packet Tracer");
    await expect(reminder).toContainText("dua subnet simulasi");
    const flow = page.getByRole("figure").filter({ hasText: "DHCP lintas subnet" });
    await flow.getByRole("button", { name: "Relay" }).click();
    await expect(flow).toContainText("giaddr");
    await flow.screenshot({ path: testInfo.outputPath("relay.png") });
    await page.getByRole("button", { name: "Visual", exact: true }).click();
    const panel = page.getByRole("dialog", { name: "Visual" });
    await expect(panel.getByRole("button", { name: "Relay" })).toHaveAttribute("aria-pressed", "true");
    await panel.getByRole("button", { name: "Server" }).click();
    await page.keyboard.press("Escape");
    await expect(flow).toContainText("memilih pool");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url("longest-prefix-match") + "?tab=visual");
    await panel.getByRole("button", { name: "10.1.2.0/24" }).click();
    await expect(panel).toContainText("24 bit cocok");
    expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.goto(url("biner-dan-desimal"));
    await expect(reminder).toContainText("Kalkulator mode Programmer");
    expect(await reminder.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await reminder.screenshot({ path: testInfo.outputPath("reminder-mobile.png") });
    await reminder.getByRole("link", { name: "IPv4 Subnet Lab" }).click();
    await expect(page.getByRole("region", { name: "Latihan terkait" })).toBeInViewport();
    const bits = page.getByRole("figure").filter({ hasText: "Satu oktet IPv4" });
    await bits.getByRole("button", { name: "Bobot 64" }).press("Space");
    await expect(bits).toContainText("10000000₂ = 128₁₀");
    await bits.getByRole("button", { name: "Bobot 128" }).click();
    await expect(bits).toContainText("00000000₂ = 0₁₀");
    expect(await bits.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.goto(server.origin + "/settings");
    await page.getByLabel("Tema antarmuka").selectOption("light");
    await page.getByRole("button", { name: "Simpan Preferensi" }).click();
    await expect(page.getByText("Tema dan zona waktu tersimpan.")).toBeVisible();
    await page.goto(url("perangkat-dan-topologi"));
    await expect(page.locator("#workspace")).toHaveAttribute("data-theme", "light");
    const cards = page.locator('ol[aria-label="Urutan membaca"] > li');
    await expect(cards).toHaveCount(8);
    await expect(cards.locator(":scope > a")).toHaveCount(7);
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const [goal, concept, process, illustration] = await cards.evaluateAll(items =>
        items.map(item => item.getBoundingClientRect().toJSON()));
      if (width === 1440) {
        expect(concept.top).toBe(process.top);
        expect(process.left).toBeGreaterThan(concept.right);
        expect(illustration.width).toBeGreaterThan(concept.width * 2);
      } else {
        expect(process.top).toBeGreaterThan(concept.bottom);
        expect(process.width).toBe(goal.width);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await cards.first().evaluate(el => el.scrollIntoView());
      await page.screenshot({ path: testInfo.outputPath(`reading-flow-${width}.png`) });
    }
    await page.getByRole("link", { name: /Lanjut ke bagian 3/ }).press("Enter");
    await expect(cards.nth(2)).toBeFocused();
    await expect(cards.nth(2)).toBeInViewport();
  } finally {
    try { await server?.close(); } finally { fixture.dispose(); }
  }
});
