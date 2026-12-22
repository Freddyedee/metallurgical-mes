/**
 * Pruebas de integración reales de `PrismaAuditWriter` transversal (RF-007, WP-0.2).
 *
 * Verifica contra PostgreSQL 17:
 * (a) Escritura de las 4 categorías oficiales incluyendo `reason` y `authorizationRef`.
 * (b) Atomicidad transaccional vía `PrismaTransactionRunner` (rollback si falla el caso de uso).
 * (c) Delegación de compatibilidad de `IdentityAuditWriterAdapter` sin cambios en M 0.1.
 */
import { Prisma } from "@prisma/client";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import {
  AUDIT_CATEGORIES,
  type AuditEvent,
} from "@/modules/audit/ports/inbound/audit-writer";
import { IdentityAuditWriterAdapter } from "@/modules/identity/adapters/outbound/identity-audit-writer-adapter";
import { resolveSafeTestDatabaseUrls } from "./postgres-test-guard";

const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
const appPrisma = createPrismaClient(appUrl);
const migratorPrisma = createPrismaClient(migratorUrl);

const T0 = new Date("2026-12-21T16:15:00.000Z");

async function resetAuditLog(): Promise<void> {
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE audit.audit_log DISABLE TRIGGER audit_log_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(Prisma.sql`TRUNCATE TABLE audit.audit_log`);
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE audit.audit_log ENABLE TRIGGER audit_log_immutable_trigger`,
  );
}

beforeAll(async () => {
  await appPrisma.$connect();
  await migratorPrisma.$connect();
});

beforeEach(async () => {
  await resetAuditLog();
});

afterAll(async () => {
  await appPrisma.$disconnect();
  await migratorPrisma.$disconnect();
});

describe("WP-0.2 — PrismaAuditWriter transversal en PostgreSQL 17", () => {
  it("persiste las 4 categorías oficiales de RF-007 incluyendo reason y authorizationRef", async () => {
    const auditWriter = new PrismaAuditWriter(appPrisma);

    const events: ReadonlyArray<AuditEvent> = [
      {
        occurredAt: new Date(T0.getTime()),
        actorId: "admin-01",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_UNLOCKED_TEST",
        targetId: "user-01",
        previousValue: { locked: true },
        newValue: { locked: false },
        reason: "Desbloqueo verificado con mesa de ayuda",
        authorizationRef: "TICKET-SEC-101",
      },
      {
        occurredAt: new Date(T0.getTime() + 1000),
        actorId: "manager-01",
        actorRole: "OPERATIONS_MANAGER",
        category: "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
        module: "configuration",
        action: "OPERATIONAL_PARAMS_REVISED",
        targetId: "params-rev-2",
        previousValue: { unexplainedLossThresholdPct: "2.0000" },
        newValue: { unexplainedLossThresholdPct: "1.7500" },
        reason: "Ajuste estacional de control metalúrgico",
        authorizationRef: "ACTA-GOV-202",
      },
      {
        occurredAt: new Date(T0.getTime() + 2000),
        actorId: "met-01",
        actorRole: "METALLURGIST",
        category: "OPERATIONAL_AND_METALLURGICAL",
        module: "balance",
        action: "BALANCE_CERTIFIED",
        targetId: "BAL-MET-20261221-001",
        previousValue: { status: "PRELIMINAR" },
        newValue: { status: "BALANCE_CERTIFICADO", recoveryPct: "89.4200" },
        reason: "Cierre diario reconciliado dentro de tolerancia",
        authorizationRef: "CERT-BAL-303",
      },
      {
        occurredAt: new Date(T0.getTime() + 3000),
        actorId: "comm-01",
        actorRole: "COMMERCIAL_OFFICER",
        category: "COMMERCIAL_AND_STRATEGIC_EXCEPTIONS",
        module: "commercial",
        action: "OVERRIDE_APPLIED",
        targetId: "LOT-CON-20261221-001",
        previousValue: { status: "EN_CUARENTENA_COMERCIAL", humidityPct: "9.4000" },
        newValue: { status: "LIBERADO_PARA_VENTA", humidityPct: "9.4000" },
        reason: "Excepción comercial autorizada por gerencia",
        authorizationRef: "ACTA-EXC20-404",
      },
    ];

    for (const event of events) {
      await auditWriter.write(event);
    }

    const rows = await appPrisma.auditLog.findMany({
      orderBy: { occurredAt: "asc" },
    });

    expect(rows).toHaveLength(4);
    expect(rows.map((r) => r.category)).toEqual([...AUDIT_CATEGORIES]);

    for (let i = 0; i < events.length; i += 1) {
      const expected = events[i];
      const actual = rows[i];

      expect(actual.occurredAt.getTime()).toBe(expected.occurredAt.getTime());
      expect(actual.actorId).toBe(expected.actorId);
      expect(actual.actorRole).toBe(expected.actorRole);
      expect(actual.category).toBe(expected.category);
      expect(actual.module).toBe(expected.module);
      expect(actual.action).toBe(expected.action);
      expect(actual.targetId).toBe(expected.targetId);
      expect(actual.previousValue).toEqual(expected.previousValue);
      expect(actual.newValue).toEqual(expected.newValue);
      expect(actual.reason).toBe(expected.reason);
      expect(actual.authorizationRef).toBe(expected.authorizationRef);
    }
  });

  it("revierte el registro en audit.audit_log si el caso de uso falla dentro de TransactionRunner", async () => {
    const auditWriter = new PrismaAuditWriter(appPrisma);
    const transactionRunner = new PrismaTransactionRunner(appPrisma);

    await expect(
      transactionRunner.runInTransaction(async () => {
        await auditWriter.write({
          occurredAt: T0,
          actorId: "met-01",
          actorRole: "METALLURGIST",
          category: "OPERATIONAL_AND_METALLURGICAL",
          module: "operations",
          action: "SHIFT_CLOSED",
          targetId: "SHIFT-20261221-A",
          previousValue: { status: "ABIERTO" },
          newValue: { status: "CERRADO" },
          reason: "Cierre de turno fallido posteriormente",
          authorizationRef: null,
        });

        throw new Error("Fallo de negocio posterior a auditWriter.write");
      }),
    ).rejects.toThrow("Fallo de negocio posterior a auditWriter.write");

    expect(await appPrisma.auditLog.count()).toBe(0);

    await transactionRunner.runInTransaction(async () => {
      await auditWriter.write({
        occurredAt: T0,
        actorId: "met-01",
        actorRole: "METALLURGIST",
        category: "OPERATIONAL_AND_METALLURGICAL",
        module: "operations",
        action: "SHIFT_CLOSED",
        targetId: "SHIFT-20261221-A",
        previousValue: { status: "ABIERTO" },
        newValue: { status: "CERRADO" },
        reason: "Cierre de turno confirmado",
        authorizationRef: "TURNO-A-01",
      });
    });

    const persisted = await appPrisma.auditLog.findMany();
    expect(persisted).toHaveLength(1);
    expect(persisted[0]?.action).toBe("SHIFT_CLOSED");
    expect(persisted[0]?.authorizationRef).toBe("TURNO-A-01");
  });

  it("persiste eventos de M 0.1 mediante IdentityAuditWriterAdapter (fuera y dentro de transacción)", async () => {
    const transversalWriter = new PrismaAuditWriter(appPrisma);
    const identityAdapter = new IdentityAuditWriterAdapter(transversalWriter);
    const transactionRunner = new PrismaTransactionRunner(appPrisma);

    // Escritura directa (sin transacción)
    await identityAdapter.write({
      occurredAt: T0,
      actorId: null,
      actorRole: null,
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "LOGIN_FAILED",
      targetId: null,
      previousValue: null,
      newValue: { reason: "USER_NOT_FOUND" },
    });

    // Rollback dentro de transacción
    await expect(
      transactionRunner.runInTransaction(async () => {
        await identityAdapter.write({
          occurredAt: new Date(T0.getTime() + 1000),
          actorId: "admin-1",
          actorRole: "SYSTEM_ADMIN",
          category: "SECURITY_AND_ACCESS",
          module: "identity",
          action: "USER_DEACTIVATED",
          targetId: "user-99",
          previousValue: { status: "ACTIVE" },
          newValue: { status: "INACTIVE" },
        });
        throw new Error("Rollback de identity");
      }),
    ).rejects.toThrow("Rollback de identity");

    // Commit dentro de transacción
    await transactionRunner.runInTransaction(async () => {
      await identityAdapter.write({
        occurredAt: new Date(T0.getTime() + 2000),
        actorId: "admin-1",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_ROLE_CHANGED",
        targetId: "user-10",
        previousValue: { role: "PLANT_OPERATOR" },
        newValue: { role: "QUALITY_ANALYST" },
      });
    });

    const rows = await appPrisma.auditLog.findMany({ orderBy: { occurredAt: "asc" } });
    expect(rows).toHaveLength(2);
    expect(rows[0]?.action).toBe("LOGIN_FAILED");
    expect(rows[0]?.category).toBe("SECURITY_AND_ACCESS");
    expect(rows[0]?.module).toBe("identity");
    expect(rows[0]?.reason).toBeNull();
    expect(rows[0]?.authorizationRef).toBeNull();

    expect(rows[1]?.action).toBe("USER_ROLE_CHANGED");
    expect(rows[1]?.targetId).toBe("user-10");
    expect(rows[1]?.previousValue).toEqual({ role: "PLANT_OPERATOR" });
    expect(rows[1]?.newValue).toEqual({ role: "QUALITY_ANALYST" });
  });
});
