import { defineConfig, devices } from "@playwright/test";
import { resolveSafeTestDatabaseUrls } from "./tests/integration/postgres-test-guard";

// Guardia obligatoria de aislamiento (E6 §9.1):
// Aborta si faltan TEST_DATABASE_URL / TEST_MIGRATION_DATABASE_URL o si apuntan a desarrollo.
const testDb = resolveSafeTestDatabaseUrls();

const E2E_HOST = "127.0.0.1";
const E2E_PORT = 3100;
const E2E_BASE_URL = `http://${E2E_HOST}:${E2E_PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [["list"]],
  use: {
    baseURL: E2E_BASE_URL,
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npx next start -H ${E2E_HOST} -p ${E2E_PORT}`,
    url: `${E2E_BASE_URL}/login`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ...process.env,
      DATABASE_URL: testDb.appUrl,
      NODE_ENV: "production",
    },
  },
});
