/**
 * Prueba de integración WP-0.5 contra PostgreSQL 17 real (puerto 5433):
 * - Verifica que `resetAndSeedE2eDatabase` trunque dinámicamente `master_data`,
 *   esquemas de la lista blanca (incluyendo los aún vacíos) y las tablas de
 *   `configuration` excepto `security_policy` — incluso tablas inmutables.
 * - Verifica que el re-sembrado `reference` + `demo` sea completo e idempotente.
 * - Verifica que `identity.roles`, `configuration.security_policy` y el trigger
 *   `audit_log_immutable_trigger` permanezcan intactos.
 * - Verifica que la guardia `[GUARDIA TEST]` aborte si la URL no es `*_test`.
 */
import { Prisma } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  E2E_ADMIN,
  createE2eDatabaseClients,
  resetAndSeedE2eDatabase,
  type E2eDatabaseClients,
} from "../e2e/helpers/e2e-db";

const EXTRA_MINE_CODE = "MINA-EXTRA-E2E-RESET";
const EXTRA_PARAMS_REVISION = 9998;

let clients: E2eDatabaseClients;

async function snapshotSeedCounts() {
  const { appPrisma } = clients;
  return {
    chemicalElements: await appPrisma.chemicalElement.count(),
    oreTypes: await appPrisma.oreType.count(),
    oreTypeElements: await appPrisma.oreTypeElement.count(),
    reagents: await appPrisma.reagent.count(),
    operationalParameters: await appPrisma.operationalParameters.count(),
    shiftDefinitions: await appPrisma.shiftDefinition.count(),
    impurityThresholds: await appPrisma.impurityThreshold.count(),
    instrumentSigmas: await appPrisma.instrumentSigma.count(),
    mines: await appPrisma.mine.count(),
    drivers: await appPrisma.driver.count(),
    vehicles: await appPrisma.vehicle.count(),
    stockpiles: await appPrisma.stockpile.count(),
    thickeners: await appPrisma.thickener.count(),
    concentrateWarehouses: await appPrisma.concentrateWarehouse.count(),
    processCircuits: await appPrisma.processCircuit.count(),
    processCircuitThickeners: await appPrisma.processCircuitThickener.count(),
    processCircuitReagents: await appPrisma.processCircuitReagent.count(),
  };
}

beforeAll(async () => {
  clients = createE2eDatabaseClients();
  await clients.appPrisma.$connect();
  await clients.migratorPrisma.$connect();
});

afterAll(async () => {
  await clients.appPrisma.$disconnect();
  await clients.migratorPrisma.$disconnect();
});

describe("WP-0.5 — resetAndSeedE2eDatabase dinámico (PostgreSQL 17)", () => {
  it("elimina datos extra (incluidas tablas inmutables), resiembra reference+demo y preserva identity.roles y security_policy", async () => {
    const { appPrisma, migratorPrisma } = clients;

    // 1. Insertar una mina extra en master_data.
    await appPrisma.mine.create({
      data: {
        code: EXTRA_MINE_CODE,
        legalName: "Mina Extra Temporal S.A.",
        concession: "Concesión Temporal WP-0.5",
      },
    });

    // 2. Insertar una revisión extra en la tabla inmutable configuration.operational_parameters.
    await appPrisma.operationalParameters.create({
      data: {
        revision: EXTRA_PARAMS_REVISION,
        effectiveFrom: new Date("2026-12-21T12:00:00.000Z"),
        plantTimeZone: "America/Caracas",
        bihoraryPeriodMinutes: 120,
        dailyCutTime: "06:00",
        unexplainedLossThresholdPct: "2.5000",
        tareTolerancePct: "3.0000",
        gradeDiscrepancyTolerancePct: "5.5000",
        underflowAssayMaxAgeHours: 24,
        commercialMoistureLimitPct: "8.5000",
        reason: "Revisión temporal para verificar TRUNCATE dinámico WP-0.5",
      },
    });

    // 3. Alterar temporalmente configuration.security_policy para verificar su preservación y reset.
    await migratorPrisma.$executeRaw(
      Prisma.sql`
        UPDATE configuration.security_policy
        SET max_failed_attempts = 7, lockout_duration_minutes = 30, revision = 3
        WHERE id = 'security.lockout_policy'
      `,
    );

    // 4. Ejecutar reset dinámico (no debe fallar por esquemas vacíos ni triggers inmutables).
    await resetAndSeedE2eDatabase(clients);

    // 5. Los registros extra desaparecieron.
    const extraMine = await appPrisma.mine.findUnique({
      where: { code: EXTRA_MINE_CODE },
    });
    expect(extraMine).toBeNull();

    const extraParams = await appPrisma.operationalParameters.findUnique({
      where: { revision: EXTRA_PARAMS_REVISION },
    });
    expect(extraParams).toBeNull();

    // 6. Conteos exactos tras seeds reference + demo.
    const counts = await snapshotSeedCounts();
    expect(counts).toEqual({
      chemicalElements: 5,
      oreTypes: 2,
      oreTypeElements: 9,
      reagents: 4,
      operationalParameters: 1,
      shiftDefinitions: 2,
      impurityThresholds: 2,
      instrumentSigmas: 5,
      mines: 2,
      drivers: 4,
      vehicles: 4,
      stockpiles: 2,
      thickeners: 4,
      concentrateWarehouses: 2,
      processCircuits: 2,
      processCircuitThickeners: 4,
      processCircuitReagents: 7,
    });

    // Cada espesador pertenece a un único circuito (RF-025, D2-1 y D2-2).
    const links = await appPrisma.processCircuitThickener.findMany({
      include: { circuit: true, thickener: true },
    });
    expect(links.map((l) => `${l.circuit.code}:${l.thickener.code}`).sort()).toEqual([
      "CIR-FLOT-01:ESP-CONC-01",
      "CIR-FLOT-01:ESP-REL-01",
      "CIR-FLOT-02:ESP-CONC-02",
      "CIR-FLOT-02:ESP-REL-02",
    ]);

    // 7. identity.roles intacto (8 roles oficiales) y administrador E2E inicializado.
    const rolesCount = await appPrisma.role.count();
    expect(rolesCount).toBe(8);

    const adminUser = await appPrisma.user.findUnique({
      where: { id: E2E_ADMIN.id },
    });
    expect(adminUser?.loginIdentifier).toBe(E2E_ADMIN.loginIdentifier);

    // 8. configuration.security_policy preservada y restablecida a valores iniciales.
    const policy = await appPrisma.securityPolicy.findUnique({
      where: { id: "security.lockout_policy" },
    });
    expect(policy).not.toBeNull();
    expect(policy?.maxFailedAttempts).toBe(5);
    expect(policy?.lockoutDurationMinutes).toBe(15);
    expect(policy?.revision).toBe(1);

    // 9. Trigger audit_log_immutable_trigger sigue habilitado.
    const [trigger] = await migratorPrisma.$queryRaw<
      Array<{ tgenabled: string }>
    >`
      SELECT t.tgenabled::text AS tgenabled
      FROM pg_trigger t
      JOIN pg_class c ON c.oid = t.tgrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'audit'
        AND c.relname = 'audit_log'
        AND t.tgname = 'audit_log_immutable_trigger'
    `;
    expect(trigger?.tgenabled).toBe("O");
  });

  it("es idempotente al ejecutarse dos veces consecutivas", async () => {
    await resetAndSeedE2eDatabase(clients);
    const firstCounts = await snapshotSeedCounts();

    await resetAndSeedE2eDatabase(clients);
    const secondCounts = await snapshotSeedCounts();

    expect(secondCounts).toEqual(firstCounts);
  });

  it("aborta con [GUARDIA TEST] si TEST_DATABASE_URL no apunta a una base *_test", async () => {
    const previousUrl = process.env.TEST_DATABASE_URL;
    process.env.TEST_DATABASE_URL =
      "postgresql://mes_app:secret@127.0.0.1:5433/metallurgical_mes_prod";

    try {
      await expect(resetAndSeedE2eDatabase(clients)).rejects.toThrow(
        /\[GUARDIA TEST\]/,
      );
    } finally {
      if (previousUrl === undefined) {
        delete process.env.TEST_DATABASE_URL;
      } else {
        process.env.TEST_DATABASE_URL = previousUrl;
      }
    }
  });
});
