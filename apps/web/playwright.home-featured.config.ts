import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  testMatch: "home-featured.spec.ts",
  globalSetup: "./e2e/home-featured-setup.ts",
  timeout: 30_000,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  outputDir: process.env.TGBOX_FEATURED_QA_DIR ?? path.join(tmpdir(), "tgbox-home-featured-qa"),
  use: {
    ...devices["Desktop Chrome"],
    channel: process.env.TGBOX_E2E_BROWSER_CHANNEL,
    baseURL: "http://127.0.0.1:4329",
    screenshot: "only-on-failure",
  },
});
