import { defineConfig } from "@playwright/test";
import base from "./playwright.config.ts";
export default defineConfig({
  ...base,
  globalSetup: "./e2e/promoted-card-setup.ts",
  testMatch: "promoted-card-readability.spec.ts",
  workers: 1,
});
