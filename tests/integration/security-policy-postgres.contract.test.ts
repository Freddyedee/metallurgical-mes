/**
 * Reutilización de la suite contractual `describeSecurityPolicyStoreContract`
 * contra PostgreSQL 17 real con `PrismaSecurityPolicyReader` y `PrismaSecurityPolicyWriter` (E5).
 */
import { Prisma } from "@prisma/client";
import { afterAll, beforeAll } from "vitest";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaSecurityPolicyReader } from "@/modules/configuration/adapters/outbound/prisma-security-policy-reader";
import { PrismaSecurityPolicyWriter } from "@/modules/configuration/adapters/outbound/prisma-security-policy-writer";
import {
  SECURITY_POLICY_TARGET_ID,
  type SecurityPolicyChangedAuditEvent,
} from "@/modules/configuration/ports/outbound/security-policy-writer";
import {
  describeSecurityPolicyStoreContract,
  type SecurityPolicyStoreContractHarness,
} from "../unit/configuration/contracts/security-policy-store.contract";
import { resolveSafeTestDatabaseUrls } from "./postgres-test-guard";

const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
const appPrisma = createPrismaClient(appUrl);
const migratorPrisma = createPrismaClient(migratorUrl);

async function resetConfigurationAndAudit(): Promise<void> {
  // Se utiliza el rol migrador únicamente en el arnés de pruebas para limpiar tablas
  // (audit_log es append-only con trigger; deshabilitar trigger solo en reset de test DB).
  await migratorPrisma.$executeRaw(Prisma.sql`ALTER TABLE audit.audit_log DISABLE TRIGGER audit_log_immutable_trigger`);
  await migratorPrisma.$executeRaw(Prisma.sql`TRUNCATE TABLE audit.audit_log`);
  await migratorPrisma.$executeRaw(Prisma.sql`ALTER TABLE audit.audit_log ENABLE TRIGGER audit_log_immutable_trigger`);
  await migratorPrisma.$executeRaw(
    Prisma.sql`
      UPDATE configuration.security_policy
      SET max_failed_attempts = 5, lockout_duration_minutes = 15, revision = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${SECURITY_POLICY_TARGET_ID}
    `,
  );
}

beforeAll(async () => {
  await appPrisma.$connect();
  await migratorPrisma.$connect();
});

afterAll(async () => {
  await appPrisma.$disconnect();
  await migratorPrisma.$disconnect();
});

describeSecurityPolicyStoreContract("PostgreSQL 17 + Prisma", async (): Promise<SecurityPolicyStoreContractHarness> => {
  await resetConfigurationAndAudit();

  const realReader = new PrismaSecurityPolicyReader(appPrisma);
  const realWriter = new PrismaSecurityPolicyWriter(appPrisma);

  let failPolicyWriteOnce = false;
  let failAuditWriteOnce = false;
  let failCommitOnce = false;

  const reader = {
    readCurrent: () => realReader.readCurrent(),
  };

  const writer: typeof realWriter = {
    commitChange: async (command) => {
      if (failPolicyWriteOnce) {
        failPolicyWriteOnce = false;
        const badUrl = new URL(appUrl);
        badUrl.password = "invalid_password_for_failure_test";
        const badClient = createPrismaClient(badUrl.toString());
        try {
          return await new PrismaSecurityPolicyWriter(badClient).commitChange(command);
        } finally {
          await badClient.$disconnect().catch(() => {});
        }
      }
      if (failAuditWriteOnce) {
        failAuditWriteOnce = false;
        // Simula fallo real de inserción en audit_log mediante constraint temporal dentro del test DB.
        const txClient = new Proxy(appPrisma, {
          get(target, prop) {
            if (prop === "$transaction") {
              return async (fn: (tx: unknown) => Promise<unknown>) =>
                target.$transaction(async (tx) => {
                  const proxyTx = new Proxy(tx, {
                    get(t, p) {
                      if (p === "auditLog") {
                        return {
                          create: async () => {
                            throw new Error("Fallo simulado de escritura en audit.audit_log");
                          },
                        };
                      }
                      return Reflect.get(t, p);
                    },
                  });
                  return fn(proxyTx);
                });
            }
            return Reflect.get(target, prop);
          },
        });
        return new PrismaSecurityPolicyWriter(txClient).commitChange(command);
      }
      if (failCommitOnce) {
        failCommitOnce = false;
        const txClient = new Proxy(appPrisma, {
          get(target, prop) {
            if (prop === "$transaction") {
              return async (fn: (tx: unknown) => Promise<unknown>) =>
                target.$transaction(async (tx) => {
                  await fn(tx);
                  throw new Error("Fallo confirmado simulado al ejecutar COMMIT");
                });
            }
            return Reflect.get(target, prop);
          },
        });
        return new PrismaSecurityPolicyWriter(txClient).commitChange(command);
      }
      return realWriter.commitChange(command);
    },
  } as typeof realWriter;

  return {
    reader,
    writer,
    readCommittedAuditEvents: async (): Promise<readonly SecurityPolicyChangedAuditEvent[]> => {
      const rows = await appPrisma.auditLog.findMany({
        where: { action: "SECURITY_POLICY_CHANGED" },
        orderBy: { occurredAt: "asc" },
      });

      const events = rows.map((row) => {
        const occurredAtMs = row.occurredAt.getTime();
        const prev = row.previousValue as { maxFailedAttempts: number; lockoutDurationMinutes: number };
        const next = row.newValue as { maxFailedAttempts: number; lockoutDurationMinutes: number };

        return Object.freeze({
          get occurredAt(): Date {
            return new Date(occurredAtMs);
          },
          actorId: row.actorId ?? "",
          actorRole: row.actorRole as SecurityPolicyChangedAuditEvent["actorRole"],
          category: row.category as SecurityPolicyChangedAuditEvent["category"],
          module: row.module as SecurityPolicyChangedAuditEvent["module"],
          action: row.action as SecurityPolicyChangedAuditEvent["action"],
          targetId: row.targetId as SecurityPolicyChangedAuditEvent["targetId"],
          get previousValue() {
            return Object.freeze({
              maxFailedAttempts: prev.maxFailedAttempts,
              lockoutDurationMinutes: prev.lockoutDurationMinutes,
            });
          },
          get newValue() {
            return Object.freeze({
              maxFailedAttempts: next.maxFailedAttempts,
              lockoutDurationMinutes: next.lockoutDurationMinutes,
            });
          },
          reason: row.reason ?? "",
        });
      });

      return Object.freeze(events);
    },
    simulateNextPolicyWriteFailure: () => {
      failPolicyWriteOnce = true;
    },
    simulateNextAuditWriteFailure: () => {
      failAuditWriteOnce = true;
    },
    simulateNextConfirmedCommitFailure: () => {
      failCommitOnce = true;
    },
  };
});
