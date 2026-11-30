import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 2,
  use: { baseURL: "http://localhost:4317", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: [
    {
      command: "npm run dev -- --port 4317",
      url: "http://localhost:4317",
      reuseExistingServer: false,
      env: { NUXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA" },
    },
    {
      command: "npm run preview -- --port 4318",
      url: "http://localhost:4318",
      reuseExistingServer: false,
    },
  ],
});
