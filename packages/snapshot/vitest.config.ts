import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Preserve timeout and assertions; avoid CPU contention between snapshot fixture builds in CI.
    fileParallelism: process.env.CI ? false : undefined,
  },
});
