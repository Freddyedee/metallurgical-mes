import { Prisma, type PrismaClient } from "@prisma/client";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import { bootstrapSystemAdmin } from "@/modules/identity/adapters/outbound/bootstrap-system-admin";
import { PrismaUserRepository } from "@/modules/identity/adapters/outbound/prisma-user-repository";
import { ScryptPrismaCredentialService } from "@/modules/identity/adapters/outbound/scrypt-prisma-credential-service";
import { SystemClock } from "@/modules/identity/adapters/outbound/system-clock";
import { resolveSafeTestDatabaseUrls } from "../../integration/postgres-test-guard";

export const E2E_ADMIN = Object.freeze({
  id: "e2e-admin-001",
  loginIdentifier: "admin.e2e",
  email: "admin.e2e@planta.test",
  firstName: "Elena",
  lastName: "Rojas",
  password: "ConcentradoraSegura-2026!",
});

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

export async function resetAndSeedE2eDatabase(clients: E2eDatabaseClients): Promise<void> {
  const { appPrisma, migratorPrisma } = clients;

  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE audit.audit_log DISABLE TRIGGER audit_log_immutable_trigger`,
  );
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
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE audit.audit_log ENABLE TRIGGER audit_log_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`
      UPDATE configuration.security_policy
      SET max_failed_attempts = 5, lockout_duration_minutes = 15, revision = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = 'security.lockout_policy'
    `,
  );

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
