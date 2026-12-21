/**
 * Ejecución de la suite contractual de `OperationalConfigReader` contra PostgreSQL 17 real
 * sembrado con `reference` + `demo` e incluyendo una revisión 2001 para validar `asOf`
 * y no retroactividad (D-06, WP-0.6).
 */
import { Prisma, SigmaKind } from "@prisma/client";
import { afterAll, beforeAll } from "vitest";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaOperationalConfigReader } from "@/modules/configuration/adapters/outbound/prisma-operational-config-reader";
import { runOperationalConfigReaderContractSuite } from "../unit/configuration/contracts/operational-config-reader.contract";
import { seedDatabase } from "../../prisma/seed";
import { resolveSafeTestDatabaseUrls } from "./postgres-test-guard";

const REV2_NUMBER = 2001;
const REV1_EFFECTIVE_DATE = new Date("2026-01-01T10:00:00.000Z");
const REV2_EFFECTIVE_DATE = new Date("2026-06-01T10:00:00.000Z");
const BEFORE_ANY_REVISION_DATE = new Date("2025-12-31T23:59:59.000Z");

const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
const appPrisma = createPrismaClient(appUrl);
const migratorPrisma = createPrismaClient(migratorUrl);

async function cleanupRevision2001(): Promise<void> {
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE configuration.shift_definitions DISABLE TRIGGER shift_definitions_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE configuration.impurity_thresholds DISABLE TRIGGER impurity_thresholds_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE configuration.instrument_sigmas DISABLE TRIGGER instrument_sigmas_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE configuration.operational_parameters DISABLE TRIGGER operational_parameters_immutable_trigger`,
  );

  try {
    await migratorPrisma.$executeRaw(
      Prisma.sql`
        DELETE FROM configuration.shift_definitions
        WHERE operational_parameters_id IN (
          SELECT id FROM configuration.operational_parameters WHERE revision = ${REV2_NUMBER}
        )
      `,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`
        DELETE FROM configuration.impurity_thresholds
        WHERE operational_parameters_id IN (
          SELECT id FROM configuration.operational_parameters WHERE revision = ${REV2_NUMBER}
        )
      `,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`
        DELETE FROM configuration.instrument_sigmas
        WHERE operational_parameters_id IN (
          SELECT id FROM configuration.operational_parameters WHERE revision = ${REV2_NUMBER}
        )
      `,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`DELETE FROM configuration.operational_parameters WHERE revision = ${REV2_NUMBER}`,
    );
  } finally {
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE configuration.operational_parameters ENABLE TRIGGER operational_parameters_immutable_trigger`,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE configuration.instrument_sigmas ENABLE TRIGGER instrument_sigmas_immutable_trigger`,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE configuration.impurity_thresholds ENABLE TRIGGER impurity_thresholds_immutable_trigger`,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE configuration.shift_definitions ENABLE TRIGGER shift_definitions_immutable_trigger`,
    );
  }
}

beforeAll(async () => {
  await appPrisma.$connect();
  await migratorPrisma.$connect();

  await seedDatabase(migratorPrisma, "demo");
  await cleanupRevision2001();

  await appPrisma.operationalParameters.create({
    data: {
      revision: REV2_NUMBER,
      effectiveFrom: REV2_EFFECTIVE_DATE,
      plantTimeZone: "America/Caracas",
      bihoraryPeriodMinutes: 120,
      dailyCutTime: "06:00",
      unexplainedLossThresholdPct: "1.8000",
      tareTolerancePct: "2.0000",
      gradeDiscrepancyTolerancePct: "4.5000",
      underflowAssayMaxAgeHours: 12,
      commercialMoistureLimitPct: "8.5000",
      reason: "Revisión de prueba para verificar selección temporal asOf (WP-0.6)",
      shifts: {
        create: [
          { sequence: 1, name: "Turno Día", startTime: "06:00", durationMinutes: 720 },
          { sequence: 2, name: "Turno Noche", startTime: "18:00", durationMinutes: 720 },
        ],
      },
      impurityThresholds: {
        create: [
          { elementSymbol: "As", thresholdValue: "0.180000" },
          { elementSymbol: "Hg", thresholdValue: "45.000000" },
        ],
      },
      instrumentSigmas: {
        create: [
          { variableKey: "feed_tms", sigma: "1.20000000", kind: SigmaKind.RELATIVO_PCT },
        ],
      },
    },
  });
});

afterAll(async () => {
  try {
    await cleanupRevision2001();
  } finally {
    await appPrisma.$disconnect();
    await migratorPrisma.$disconnect();
  }
});

runOperationalConfigReaderContractSuite("PostgreSQL 17 + Prisma", () => ({
  reader: new PrismaOperationalConfigReader(appPrisma),
  revision1EffectiveDate: REV1_EFFECTIVE_DATE,
  revision2EffectiveDate: REV2_EFFECTIVE_DATE,
  revision2Number: REV2_NUMBER,
  beforeAnyRevisionDate: BEFORE_ANY_REVISION_DATE,
}));
