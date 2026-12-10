import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  // These tests require the real local Worker/KV fixture, not the static-only global setup.
  testIgnore: "home-featured.spec.ts",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 30_000,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? "github" : "list",
  use: {
    channel: process.env.TGBOX_E2E_BROWSER_CHANNEL,
    baseURL: "http://127.0.0.1:4329",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
