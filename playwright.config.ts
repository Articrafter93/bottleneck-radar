import { defineConfig, devices } from "@playwright/test";

const e2ePort = process.env.E2E_PORT || "3000";
const baseURL = process.env.BASE_URL || `http://localhost:${e2ePort}`;
const localE2EModel = process.env.E2E_GROQ_MODEL || "openai/gpt-oss-20b";

// Cloudflare's documented Turnstile test keys: the site key always solves the
// widget client-side (so the form button enables in headless e2e without a real
// human challenge) and the secret key always verifies server-side. We use them
// for the local dev server only; production keeps the real keys from its own env.
const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";
const TURNSTILE_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";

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
        env: {
          NEXT_PUBLIC_TURNSTILE_SITE_KEY: TURNSTILE_TEST_SITE_KEY,
          TURNSTILE_SECRET_KEY: TURNSTILE_TEST_SECRET_KEY,
        },
      },
});
