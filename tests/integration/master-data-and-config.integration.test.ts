/**
 * Pruebas de integración WP-0.1b contra PostgreSQL 17 real:
 * - Existencia y privilegios de los 9 esquemas lógicos y `ALTER DEFAULT PRIVILEGES`.
 * - Acceso de menor privilegio de `mes_app` sobre `master_data` y `configuration.operational_parameters`.
 * - Inmutabilidad (`UPDATE` / `DELETE` rechazados) de `configuration.operational_parameters`
 *   tanto por privilegios (`mes_app`) como por el trigger genérico (`audit.prevent_immutable_row_mutation`).
 */
import { Prisma } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { resolveSafeTestDatabaseUrls } from "./postgres-test-guard";

const EXPECTED_SCHEMAS = [
  "identity",
  "configuration",
  "audit",
  "master_data",
  "reception",
  "operations",
  "balance",
  "commercial",
  "integration",
] as const;

const NEW_DEFAULT_PRIV_SCHEMAS = [
  "master_data",
  "reception",
  "operations",
  "balance",
  "commercial",
  "integration",
] as const;

const TEST_MINE_CODE = "MINA-IT-WP01B";
const TEST_PARAMS_REVISION = 9999;

const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
const appPrisma = createPrismaClient(appUrl);
const migratorPrisma = createPrismaClient(migratorUrl);

beforeAll(async () => {
  await appPrisma.$connect();
  await migratorPrisma.$connect();

  // Limpieza preventiva por si quedó basura de una corrida interrumpida
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE configuration.operational_parameters DISABLE TRIGGER operational_parameters_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`DELETE FROM configuration.operational_parameters WHERE revision = ${TEST_PARAMS_REVISION}`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`ALTER TABLE configuration.operational_parameters ENABLE TRIGGER operational_parameters_immutable_trigger`,
  );
  await migratorPrisma.$executeRaw(
    Prisma.sql`DELETE FROM master_data.mines WHERE code = ${TEST_MINE_CODE}`,
  );
});

afterAll(async () => {
  try {
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE configuration.operational_parameters DISABLE TRIGGER operational_parameters_immutable_trigger`,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`DELETE FROM configuration.operational_parameters WHERE revision = ${TEST_PARAMS_REVISION}`,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`ALTER TABLE configuration.operational_parameters ENABLE TRIGGER operational_parameters_immutable_trigger`,
    );
    await migratorPrisma.$executeRaw(
      Prisma.sql`DELETE FROM master_data.mines WHERE code = ${TEST_MINE_CODE}`,
    );
  } finally {
    await appPrisma.$disconnect();
    await migratorPrisma.$disconnect();
  }
});

describe("WP-0.1b — Esquemas, privilegios, master_data y operational_parameters (PostgreSQL 17)", () => {
  it("crea los 9 esquemas con USAGE (sin CREATE) para mes_app y default privileges en los 6 esquemas nuevos", async () => {
    const schemas = await migratorPrisma.$queryRaw<Array<{ schema_name: string }>>`
      SELECT schema_name
      FROM information_schema.schemata
      WHERE schema_name IN (
        'identity', 'configuration', 'audit',
        'master_data', 'reception', 'operations', 'balance', 'commercial', 'integration'
      )
      ORDER BY schema_name
    `;
    const foundNames = schemas.map((row) => row.schema_name);
    expect(foundNames).toEqual([...EXPECTED_SCHEMAS].sort());

    for (const schemaName of EXPECTED_SCHEMAS) {
      const [privs] = await migratorPrisma.$queryRaw<
        Array<{ can_usage: boolean; can_create: boolean }>
      >(
        Prisma.sql`
          SELECT
            has_schema_privilege('mes_app', ${schemaName}, 'USAGE') AS can_usage,
            has_schema_privilege('mes_app', ${schemaName}, 'CREATE') AS can_create
        `,
      );
      expect(privs.can_usage, `mes_app debe tener USAGE en ${schemaName}`).toBe(true);
      expect(privs.can_create, `mes_app NO debe tener CREATE en ${schemaName}`).toBe(false);
    }

    const defaultAcls = await migratorPrisma.$queryRaw<
      Array<{
        schema_name: string;
        obj_type: string;
        acl_text: string;
      }>
    >`
      SELECT
        n.nspname AS schema_name,
        d.defaclobjtype::text AS obj_type,
        d.defaclacl::text AS acl_text
      FROM pg_default_acl d
      JOIN pg_roles r ON r.oid = d.defaclrole
      JOIN pg_namespace n ON n.oid = d.defaclnamespace
      WHERE r.rolname = 'mes_migrator'
      ORDER BY n.nspname, d.defaclobjtype::text
    `;

    for (const schemaName of NEW_DEFAULT_PRIV_SCHEMAS) {
      const tableAcl = defaultAcls.find(
        (row) => row.schema_name === schemaName && row.obj_type === "r",
      );
      const seqAcl = defaultAcls.find(
        (row) => row.schema_name === schemaName && row.obj_type === "S",
      );
      expect(tableAcl?.acl_text, `default ACL tablas en ${schemaName}`).toContain("mes_app=arw/");
      expect(seqAcl?.acl_text, `default ACL secuencias en ${schemaName}`).toContain("mes_app=rU/");
    }

    // No debe haber default privileges de UPDATE para mes_app en audit ni configuration
    for (const immutableSchema of ["audit", "configuration"]) {
      const tableAcl = defaultAcls.find(
        (row) => row.schema_name === immutableSchema && row.obj_type === "r",
      );
      expect(tableAcl, `no default ACL en ${immutableSchema}`).toBeUndefined();
    }
  });

  it("permite a mes_app insertar, leer y actualizar en master_data (sin DELETE) e insertar/leer operational_parameters", async () => {
    const createdMine = await appPrisma.mine.create({
      data: {
        code: TEST_MINE_CODE,
        legalName: "Mina Integración S.A.",
        concession: "Concesión Test WP-0.1b",
      },
    });
    expect(createdMine.code).toBe(TEST_MINE_CODE);

    const readMine = await appPrisma.mine.findUnique({
      where: { code: TEST_MINE_CODE },
    });
    expect(readMine?.id).toBe(createdMine.id);

    const updatedMine = await appPrisma.mine.update({
      where: { id: createdMine.id },
      data: { concession: "Concesión Actualizada WP-0.1b" },
    });
    expect(updatedMine.concession).toBe("Concesión Actualizada WP-0.1b");

    await expect(
      appPrisma.mine.delete({ where: { id: createdMine.id } }),
    ).rejects.toThrow();

    const createdParams = await appPrisma.operationalParameters.create({
      data: {
        revision: TEST_PARAMS_REVISION,
        effectiveFrom: new Date("2026-12-21T10:00:00.000Z"),
        plantTimeZone: "America/Caracas",
        bihoraryPeriodMinutes: 120,
        dailyCutTime: "06:00",
        unexplainedLossThresholdPct: "2.0000",
        tareTolerancePct: "2.5000",
        gradeDiscrepancyTolerancePct: "5.0000",
        underflowAssayMaxAgeHours: 24,
        commercialMoistureLimitPct: "9.0000",
        plantContingencyMode: false,
        reason: "Revisión de prueba de integración WP-0.1b",
      },
    });
    expect(createdParams.revision).toBe(TEST_PARAMS_REVISION);

    const readParams = await appPrisma.operationalParameters.findUnique({
      where: { revision: TEST_PARAMS_REVISION },
    });
    expect(readParams?.plantTimeZone).toBe("America/Caracas");
  });

  it("rechaza UPDATE y DELETE sobre configuration.operational_parameters (por privilegios y por trigger genérico)", async () => {
    // 1. Rol runtime (mes_app): rechazado por privilegios mínimos (sin UPDATE ni DELETE)
    await expect(
      appPrisma.operationalParameters.update({
        where: { revision: TEST_PARAMS_REVISION },
        data: { reason: "Intento prohibido de UPDATE por mes_app" },
      }),
    ).rejects.toThrow();

    await expect(
      appPrisma.operationalParameters.delete({
        where: { revision: TEST_PARAMS_REVISION },
      }),
    ).rejects.toThrow();

    // 2. Rol propietario (mes_migrator): rechazado por audit.prevent_immutable_row_mutation()
    await expect(
      migratorPrisma.operationalParameters.update({
        where: { revision: TEST_PARAMS_REVISION },
        data: { reason: "Intento prohibido de UPDATE por mes_migrator" },
      }),
    ).rejects.toThrow(/configuration\.operational_parameters.*inmutable.*UPDATE/i);

    await expect(
      migratorPrisma.operationalParameters.delete({
        where: { revision: TEST_PARAMS_REVISION },
      }),
    ).rejects.toThrow(/configuration\.operational_parameters.*inmutable.*DELETE/i);
  });
});
