/**
 * E2E de la cubicación (RF-025) sobre `next dev`.
 *
 * Los adaptadores simulados de operaciones y de estado del balance están prohibidos con
 * `NODE_ENV=production` (D-07), que no se modifica. Límite: no prueba el build de producción.
 */
import { defineConfig, devices } from "@playwright/test";

import { resolveSafeTestDatabaseUrls } from "./tests/integration/postgres-test-guard";

const testDb = resolveSafeTestDatabaseUrls();

export const OPEN_URL = "http://127.0.0.1:3101";
/** Segundo servidor con el balance declarado como certificado (CA-11). */
export const SEALED_URL = "http://127.0.0.1:3102";

function server(url: string, distDir: string, balanceCertified: boolean) {
  const { hostname, port } = new URL(url);
  return {
    command: `npx next dev -H ${hostname} -p ${port}`,
    url: `${url}/login`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      ...(process.env as Record<string, string>),
      DATABASE_URL: testDb.appUrl,
      NODE_ENV: "development",
      NEXT_DIST_DIR: distDir,
      NEXT_TSCONFIG_PATH: "tsconfig.e2e.json",
      MES_SEEDED_BALANCE_CERTIFIED: String(balanceCertified),
    },
  };
}

export default defineConfig({
  testDir: "./tests/e2e-holdup",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  // `next dev` compila cada ruta la primera vez que se visita.
  timeout: 180_000,
  expect: { timeout: 45_000 },
  reporter: [["list"]],
  use: { baseURL: OPEN_URL, trace: "off", screenshot: "only-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [server(OPEN_URL, ".next-e2e", false), server(SEALED_URL, ".next-e2e-sealed", true)],
});
