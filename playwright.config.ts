import { defineConfig } from "@playwright/test";

const dev = process.env.NETPATH_TEST_SERVER === "dev";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: dev ? "test-results/dev" : "test-results/production",
  workers: 1,
  timeout: 60_000,
  use: {
    browserName: "chromium",
    channel: process.env.NETPATH_BROWSER_CHANNEL || (process.platform === "win32" ? "msedge" : undefined),
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  },
});
