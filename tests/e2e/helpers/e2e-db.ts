import { Prisma, type PrismaClient } from "@prisma/client";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import { bootstrapSystemAdmin } from "@/modules/identity/adapters/outbound/bootstrap-system-admin";
import { PrismaUserRepository } from "@/modules/identity/adapters/outbound/prisma-user-repository";
import { ScryptPrismaCredentialService } from "@/modules/identity/adapters/outbound/scrypt-prisma-credential-service";
import { SystemClock } from "@/modules/identity/adapters/outbound/system-clock";
import { seedDatabase } from "../../../prisma/seed";
import { resolveSafeTestDatabaseUrls } from "../../integration/postgres-test-guard";

export const E2E_ADMIN = Object.freeze({
  id: "e2e-admin-001",
  loginIdentifier: "admin.e2e",
  email: "admin.e2e@planta.test",
  firstName: "Elena",
  lastName: "Rojas",
  password: "ConcentradoraSegura-2026!",
});

/**
 * Lista blanca explícita de esquemas truncados dinámicamente por `resetAndSeedE2eDatabase`.
 * Nunca incluir `identity` ni `audit` (mantienen su tratamiento explícito).
 */
const DYNAMIC_TRUNCATE_SCHEMAS = Object.freeze([
  "master_data",
  "reception",
  "operations",
  "balance",
  "commercial",
  "integration",
] as const);

const CONFIGURATION_SCHEMA = "configuration";
const PRESERVED_CONFIGURATION_TABLES = Object.freeze(["security_policy"] as const);

export interface E2eDatabaseClients {
  readonly appPrisma: PrismaClient;
  readonly migratorPrisma: PrismaClient;
}

export function createE2eDatabaseClients(): E2eDatabaseClients {
  const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
  return {
    appPrisma: createPrismaClient(appUrl),
    migratorPrisma: createPrismaClient(migratorUrl),
  };
}

async function assertConnectedToSafeTestDatabase(
  clients: E2eDatabaseClients,
  expectedDbName: string,
): Promise<void> {
  if (!expectedDbName.endsWith("_test")) {
    throw new Error(
      `[GUARDIA TEST] resetAndSeedE2eDatabase solo admite bases *_test (recibido: ${expectedDbName}).`,
    );
  }

  const [migratorDb] = await clients.migratorPrisma.$queryRaw<
    Array<{ db_name: string }>
  >`SELECT current_database() AS db_name`;
  const [appDb] = await clients.appPrisma.$queryRaw<
    Array<{ db_name: string }>
  >`SELECT current_database() AS db_name`;

  if (
    !migratorDb ||
    !appDb ||
    migratorDb.db_name !== expectedDbName ||
    appDb.db_name !== expectedDbName
  ) {
    throw new Error(
      `[GUARDIA TEST] Los clientes conectados no coinciden con la base de pruebas esperada (${expectedDbName}; app=${appDb?.db_name}, migrator=${migratorDb?.db_name}).`,
    );
  }
}

export async function resetAndSeedE2eDatabase(clients: E2eDatabaseClients): Promise<void> {
  const { appPrisma, migratorPrisma } = clients;

  // Salvaguarda obligatoria (WP-0.5 / V4): reutiliza resolveSafeTestDatabaseUrls()
  // y confirma que ambos clientes conectados apuntan realmente a la base *_test.
  const { migratorUrl } = resolveSafeTestDatabaseUrls();
  const expectedDbName = new URL(migratorUrl).pathname.replace(/^\//, "");
  await assertConnectedToSafeTestDatabase(clients, expectedDbName);

  // 1. Limpieza explícita de `identity` y `audit` (preservando `identity.roles`
  // y garantizando la reactivación de `audit_log_immutable_trigger`).
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE audit.audit_log DISABLE TRIGGER audit_log_immutable_trigger`,
  );
  try {
    await migratorPrisma.$executeRaw(
      Prisma.sql`
        TRUNCATE TABLE
          identity.user_sessions,
          identity.user_lockout_states,
          identity.user_credentials,
          identity.users,
          audit.audit_log
      `,
    );
  } finally {
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE audit.audit_log ENABLE TRIGGER audit_log_immutable_trigger`,
    );
  }

  // 2. Preservación explícita y restablecimiento de `configuration.security_policy`.
  await migratorPrisma.$executeRaw(
    Prisma.sql`
      UPDATE configuration.security_policy
      SET max_failed_attempts = 5, lockout_duration_minutes = 15, revision = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = 'security.lockout_policy'
    `,
  );

  // 3. Truncado dinámico con `mes_migrator` sobre la lista blanca explícita de esquemas
  // y las tablas de `configuration` excepto `security_policy`.
  const tablesToTruncate = await migratorPrisma.$queryRaw<
    Array<{ qualified_name: string }>
  >(
    Prisma.sql`
      SELECT quote_ident(schemaname) || '.' || quote_ident(tablename) AS qualified_name
      FROM pg_tables
      WHERE (
        schemaname = ANY(${[...DYNAMIC_TRUNCATE_SCHEMAS]}::text[])
        OR (
          schemaname = ${CONFIGURATION_SCHEMA}
          AND tablename <> ALL(${[...PRESERVED_CONFIGURATION_TABLES]}::text[])
        )
      )
      ORDER BY schemaname, tablename
    `,
  );

  if (tablesToTruncate.length > 0) {
    const tableListSql = tablesToTruncate.map((row) => row.qualified_name).join(", ");
    await migratorPrisma.$executeRaw(
      Prisma.sql`TRUNCATE TABLE ${Prisma.raw(tableListSql)} RESTART IDENTITY CASCADE`,
    );
  }

  // 4. Re-sembrado idempotente `reference` + `demo` con el cliente runtime de test (`mes_app`).
  await seedDatabase(appPrisma, "demo");

  // 5. Inicialización del administrador E2E.
  await bootstrapSystemAdmin(
    {
      prisma: appPrisma,
      userRepository: new PrismaUserRepository(appPrisma),
      credentialService: new ScryptPrismaCredentialService(appPrisma),
      auditWriter: new PrismaAuditWriter(appPrisma),
      clock: new SystemClock(),
    },
    E2E_ADMIN,
  );
}
