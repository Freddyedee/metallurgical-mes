/**
 * Ejecución de la suite contractual de `MasterDataQueryService` contra PostgreSQL 17 real
 * sembrado con los perfiles `reference` + `demo` (WP-0.6).
 */
import { Prisma, SupplierEntityStatus } from "@prisma/client";
import { afterAll, beforeAll } from "vitest";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaMasterDataQueryService } from "@/modules/master-data/adapters/outbound/prisma-master-data-query-service";
import { runMasterDataQueryServiceContractSuite } from "../unit/master-data/contracts/master-data-query-service.contract";
import { seedDatabase } from "../../prisma/seed";
import { resolveSafeTestDatabaseUrls } from "./postgres-test-guard";

const INACTIVE_MINE_CODE = "MINA-INACT-WP06";

const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
const appPrisma = createPrismaClient(appUrl);
const migratorPrisma = createPrismaClient(migratorUrl);

let sampleVehicleId = "";
let sampleMineralTypeId = "";

beforeAll(async () => {
  await appPrisma.$connect();
  await migratorPrisma.$connect();

  await seedDatabase(migratorPrisma, "demo");

  const vehicle = await appPrisma.vehicle.findUniqueOrThrow({
    where: { plate: "AA100AA" },
    select: { id: true },
  });
  const oreType = await appPrisma.oreType.findUniqueOrThrow({
    where: { code: "MIN-SULF-01" },
    select: { id: true },
  });
  sampleVehicleId = vehicle.id;
  sampleMineralTypeId = oreType.id;

  await migratorPrisma.$executeRaw(
    Prisma.sql`DELETE FROM master_data.mines WHERE code = ${INACTIVE_MINE_CODE}`,
  );
  await appPrisma.mine.create({
    data: {
      code: INACTIVE_MINE_CODE,
      legalName: "Mina Inactiva de Prueba WP-0.6",
      concession: "Concesión Inactiva",
      status: SupplierEntityStatus.INACTIVO,
    },
  });
});

afterAll(async () => {
  try {
    await migratorPrisma.$executeRaw(
      Prisma.sql`DELETE FROM master_data.mines WHERE code = ${INACTIVE_MINE_CODE}`,
    );
  } finally {
    await appPrisma.$disconnect();
    await migratorPrisma.$disconnect();
  }
});

runMasterDataQueryServiceContractSuite("PostgreSQL 17 + Prisma", () => ({
  service: new PrismaMasterDataQueryService(appPrisma),
  sampleVehicleId,
  sampleMineralTypeId,
  inactiveMineCode: INACTIVE_MINE_CODE,
}));
