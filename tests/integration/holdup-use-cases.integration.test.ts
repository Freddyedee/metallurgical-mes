/**
 * Casos de uso de RF-025 con datos maestros, configuración, persistencia y auditoría reales.
 * Criterios: CA-09, CA-13; B-06. La autorización es un doble: se prueba en Identity.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  translateBalanceStatusCircuitIds,
  translateOperationsCircuitIds,
} from "@/infrastructure/composition/simulated-circuit-ids";
import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import type { AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import { PrismaHoldupCertificateRepository } from "@/modules/balance/adapters/outbound/holdup/prisma-holdup-certificate-repository";
import { SeededBalanceStatusQueryService } from "@/modules/balance/adapters/outbound/seeded-balance-status-query-service";
import { CertifyHoldup } from "@/modules/balance/application/use-cases/holdup/certify-holdup";
import { PrepareHoldup } from "@/modules/balance/application/use-cases/holdup/prepare-holdup";
import { PrismaOperationalConfigReader } from "@/modules/configuration/adapters/outbound/prisma-operational-config-reader";
import { PrismaMasterDataQueryService } from "@/modules/master-data/adapters/outbound/prisma-master-data-query-service";
import { SeededOperationsQueryService } from "@/modules/operations/adapters/outbound/seeded-operations-query-service";
import { SeededOperationsStore } from "@/modules/operations/adapters/outbound/seeded-operations-store";

import {
  E2E_ADMIN,
  createE2eDatabaseClients,
  resetAndSeedE2eDatabase,
  type E2eDatabaseClients,
} from "../e2e/helpers/e2e-db";

let clients: E2eDatabaseClients;
let circuitId: string;

function dependencies(auditWriter?: AuditWriter) {
  const prisma = clients.appPrisma;
  return {
    authorizationService: {
      authorize: async () => ({ actorId: E2E_ADMIN.id, actorRole: "METALLURGIST" as const }),
    },
    masterData: new PrismaMasterDataQueryService(prisma),
    operationalConfig: new PrismaOperationalConfigReader(prisma),
    operations: translateOperationsCircuitIds(
      new SeededOperationsQueryService(new SeededOperationsStore()),
      new PrismaMasterDataQueryService(prisma),
    ),
    balanceStatus: translateBalanceStatusCircuitIds(
      new SeededBalanceStatusQueryService({ certified: false }),
      new PrismaMasterDataQueryService(prisma),
    ),
    repository: new PrismaHoldupCertificateRepository(prisma),
    auditWriter: auditWriter ?? new PrismaAuditWriter(prisma),
    transactionRunner: new PrismaTransactionRunner(prisma),
    clock: { now: () => new Date("2026-12-27T12:00:00.000Z") },
  };
}

const request = () => ({ sessionId: "session", circuitId, productionDate: "2026-12-20" });

/** Recorre el flujo real: precargar y certificar exactamente lo precargado. */
async function certifyPrepared(auditWriter?: AuditWriter) {
  const deps = dependencies(auditWriter);
  const prepared = await new PrepareHoldup(deps).execute(request());
  const vessels = prepared.vessels.map((vessel) => {
    if (vessel.reading === null) {
      throw new Error("Se esperaba una lectura precargada");
    }
    return { vesselId: vessel.vesselId, ...vessel.reading, grades: vessel.suggestedGrades };
  });
  return new CertifyHoldup(deps).execute({ ...request(), vessels });
}

beforeAll(async () => {
  clients = createE2eDatabaseClients();
  await resetAndSeedE2eDatabase(clients);
  const circuit = await clients.appPrisma.processCircuit.findUniqueOrThrow({ where: { code: "CIR-FLOT-01" } });
  circuitId = circuit.id;
});

beforeEach(async () => {
  await clients.migratorPrisma.$executeRawUnsafe("TRUNCATE balance.holdup_certificates CASCADE");
});

afterAll(async () => {
  await clients?.appPrisma.$disconnect();
  await clients?.migratorPrisma.$disconnect();
});

describe("cubicación de extremo a extremo", () => {
  it("CA-09: precarga, certifica y deja el evento de auditoría", async () => {
    const certificate = await certifyPrepared();

    expect(certificate.code).toBe("CUB-ESP-20261220-01");
    expect(certificate.vessels.map((vessel) => [vessel.vesselCode, vessel.dryMassTms])).toEqual([
      ["ESP-CONC-01", "40.0000"],
    ]);
    const events = await clients.appPrisma.auditLog.findMany({ where: { targetId: certificate.id } });
    expect(events.map((event) => event.action)).toEqual(["HOLDUP_CERTIFIED"]);
  });

  it("CA-13: si la auditoría falla no queda el certificado", async () => {
    const failing: AuditWriter = {
      write: async () => {
        throw new Error("auditoría no disponible");
      },
    };

    await expect(certifyPrepared(failing)).rejects.toThrow("auditoría no disponible");
    expect(await clients.appPrisma.holdupCertificate.count()).toBe(0);
  });
});
