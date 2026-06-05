import { defineConfig, devices } from "@playwright/test";

const e2ePort = process.env.E2E_PORT || "3000";
const baseURL = process.env.BASE_URL || `http://localhost:${e2ePort}`;
const localE2EModel = process.env.E2E_GROQ_MODEL || "openai/gpt-oss-20b";

if (!process.env.BASE_URL) {
  process.env.ADMIN_SECRET ||= "bottleneck-radar-local-admin";
  process.env.GROQ_MODEL = localE2EModel;
}

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "html",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run dev -- --port ${e2ePort}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
});
