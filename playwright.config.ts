import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/ui",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { headless: true, channel: process.env.CI ? undefined : "msedge" },
  outputDir: ".impeccable/test-results",
});
