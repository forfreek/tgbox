import { defineConfig } from "@playwright/test";
import base from "./playwright.config.ts";
export default defineConfig({
  ...base,
  globalSetup: "./e2e/banner-setup.ts",
  testMatch: "banner-localization.spec.ts",
  workers: 1,
});
