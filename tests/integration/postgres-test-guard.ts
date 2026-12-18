import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Guarda de seguridad para pruebas de integración PostgreSQL (E5).
 *
 * Impide terminantemente que las pruebas se ejecuten contra bases de datos
 * de desarrollo o ajenas al entorno de pruebas (`*_test` en puerto separado).
 * No contiene credenciales ni URLs predeterminadas: exige explícitamente
 * `TEST_DATABASE_URL` y `TEST_MIGRATION_DATABASE_URL`.
 */
export interface TestDatabaseUrls {
  readonly appUrl: string;
  readonly migratorUrl: string;
}

function loadLocalEnvFileIfPresent(): void {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!existsSync(envPath)) {
    return;
  }

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const separatorIndex = line.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }
    const key = line.slice(0, separatorIndex).trim();
    if (process.env[key] !== undefined) {
      continue;
    }
    const rawValue = line.slice(separatorIndex + 1).trim();
    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

function requireEnvUrl(name: "TEST_DATABASE_URL" | "TEST_MIGRATION_DATABASE_URL"): string {
  const value = process.env[name];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(
      `[GUARDIA TEST] Falta la variable de entorno obligatoria ${name}. Defínela en el entorno o en .env local.`,
    );
  }
  return value.trim();
}

function parseDatabaseName(urlString: string): string {
  const parsed = new URL(urlString);
  return parsed.pathname.replace(/^\//, "");
}

export function resolveSafeTestDatabaseUrls(): TestDatabaseUrls {
  loadLocalEnvFileIfPresent();

  const appUrl = requireEnvUrl("TEST_DATABASE_URL");
  const migratorUrl = requireEnvUrl("TEST_MIGRATION_DATABASE_URL");

  const devUrl = process.env.DATABASE_URL;
  const appDbName = parseDatabaseName(appUrl);
  const migratorDbName = parseDatabaseName(migratorUrl);

  if (!appDbName.endsWith("_test") || !migratorDbName.endsWith("_test")) {
    throw new Error(
      `[GUARDIA TEST] Las pruebas solo pueden ejecutarse contra bases *_test (recibido: ${appDbName}, ${migratorDbName})`,
    );
  }

  if (appDbName !== migratorDbName) {
    throw new Error(
      `[GUARDIA TEST] TEST_DATABASE_URL (${appDbName}) y TEST_MIGRATION_DATABASE_URL (${migratorDbName}) deben apuntar a la misma base de pruebas`,
    );
  }

  if (devUrl && parseDatabaseName(devUrl) === appDbName && new URL(devUrl).port === new URL(appUrl).port) {
    throw new Error(
      `[GUARDIA TEST] La URL de pruebas coincide con DATABASE_URL de desarrollo; ejecución abortada`,
    );
  }

  return { appUrl, migratorUrl };
}
