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
    const bits = page.getByRole("figure").filter({ hasText: "Satu oktet IPv4" });
    await bits.getByRole("button", { name: "Bobot 64" }).press("Space");
    await expect(bits).toContainText("10000000₂ = 128₁₀");
    await bits.getByRole("button", { name: "Bobot 128" }).click();
    await expect(bits).toContainText("00000000₂ = 0₁₀");
    expect(await bits.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  } finally {
    try { await server?.close(); } finally { fixture.dispose(); }
  }
});
