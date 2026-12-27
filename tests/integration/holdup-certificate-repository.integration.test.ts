/**
 * Persistencia de la cubicación (RF-025, incremento 3) contra PostgreSQL 17 real.
 * Criterios: CA-02, CA-04, CA-09, CA-10, CA-14, RQ-01, RQ-03; propuesta del incremento 3, §5.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { PrismaHoldupCertificateRepository } from "@/modules/balance/adapters/outbound/holdup/prisma-holdup-certificate-repository";
import type {
  HoldupVesselRecord,
  NewHoldupCertificate,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import { toDecimalString } from "@/shared/decimal/decimal";

import {
  createE2eDatabaseClients,
  resetAndSeedE2eDatabase,
  type E2eDatabaseClients,
} from "../e2e/helpers/e2e-db";

const d = (value: string) => toDecimalString(value);
const DAY = "2026-12-20";
const CIRCUIT_A = "00000000-0000-4000-8000-00000000000a";
const CIRCUIT_B = "00000000-0000-4000-8000-00000000000b";

let clients: E2eDatabaseClients;
let repository: PrismaHoldupCertificateRepository;
let thickenerId: string;

beforeAll(async () => {
  clients = createE2eDatabaseClients();
  await resetAndSeedE2eDatabase(clients);
  repository = new PrismaHoldupCertificateRepository(clients.appPrisma);
  const thickener = await clients.appPrisma.thickener.findUniqueOrThrow({ where: { code: "ESP-CONC-01" } });
  thickenerId = thickener.id;
});

beforeEach(async () => {
  await clients.migratorPrisma.$executeRawUnsafe("TRUNCATE balance.holdup_certificates CASCADE");
});

afterAll(async () => {
  await clients?.appPrisma.$disconnect();
  await clients?.migratorPrisma.$disconnect();
});

function vessel(overrides: Partial<HoldupVesselRecord> = {}): HoldupVesselRecord {
  return {
    vesselId: thickenerId,
    vesselCode: "ESP-CONC-01",
    status: "ACTIVO",
    includeInDeltaI: true,
    geometry: {
      diameterM: d("12"),
      cylinderHeightM: d("3.2"),
      coneHeightM: d("1.8"),
      maxBedHeightM: d("2.5"),
    },
    reading: { bedHeightM: d("1.6"), pulpDensityGPerCm3: d("1.665"), solidsPct: d("63.01") },
    volumeM3: d("47.65912410779182631386"),
    dryMassTms: d("50.0000"),
    grades: [{ elementSymbol: "Cu", unit: "%", grade: d("25.000001"), source: "ESTIMADA", assayReference: null }],
    ...overrides,
  };
}

function certificate(overrides: Partial<NewHoldupCertificate> = {}): NewHoldupCertificate {
  return {
    code: "CUB-ESP-20261220-01",
    productionDate: DAY,
    sequence: 1,
    circuitId: CIRCUIT_A,
    circuitCode: "CIR-FLOT-01",
    cutAt: new Date("2026-12-21T10:00:00.000Z"),
    parametersRevision: 1,
    certifiedByUserId: "user-metalurgista",
    certifiedAt: new Date("2026-12-21T12:00:00.000Z"),
    vessels: [vessel()],
    ...overrides,
  };
}

const second = () =>
  certificate({ code: "CUB-ESP-20261220-02", sequence: 2, circuitId: CIRCUIT_B, circuitCode: "CIR-FLOT-02" });

const changes = (id: string, vessels: HoldupVesselRecord[], expectedRevision = 1) => ({
  id,
  expectedRevision,
  updatedByUserId: "user-metalurgista",
  updatedAt: new Date("2026-12-21T13:00:00.000Z"),
  vessels,
});

describe("guardar y leer", () => {
  it("RQ-01: conserva lecturas, masa y leyes sin perder precisión", async () => {
    const created = await repository.create(certificate());
    const stored = await repository.findByCircuitAndDate(CIRCUIT_A, DAY);

    expect(stored).toEqual(created);
    expect(stored?.status).toBe("INVENTARIO_TRANSITO_CUBICADO");
    expect(stored?.revision).toBe(1);
    expect(stored?.productionDate).toBe(DAY);
    expect(stored?.vessels[0].dryMassTms).toBe("50.0000");
    expect(stored?.vessels[0].volumeM3).toBe("47.6591");
    expect(stored?.vessels[0].grades[0].grade).toBe("25.000001");
  });

  it("lista por rango y calcula la siguiente secuencia del día", async () => {
    await repository.create(certificate());

    expect(await repository.nextSequence(DAY)).toBe(2);
    expect(await repository.nextSequence("2026-12-22")).toBe(1);
    expect(await repository.list({ fromDate: DAY, toDate: DAY })).toHaveLength(1);
    expect(await repository.list({ circuitId: CIRCUIT_B, fromDate: DAY, toDate: DAY })).toEqual([]);
  });

  it("CA-10: un cambio en la geometría maestra no altera el certificado", async () => {
    const created = await repository.create(certificate());
    await clients.migratorPrisma.thickener.update({ where: { id: thickenerId }, data: { diameterM: "20" } });

    const stored = await repository.findById(created.id);
    await clients.migratorPrisma.thickener.update({ where: { id: thickenerId }, data: { diameterM: "12" } });

    expect(stored?.vessels[0].geometry.diameterM).toBe("12");
  });
});

describe("unicidad", () => {
  it("CA-02: rechaza un segundo certificado del mismo circuito y día", async () => {
    await repository.create(certificate());
    const duplicate = certificate({ code: "CUB-ESP-20261220-02", sequence: 2, vessels: [] });

    await expect(repository.create(duplicate)).rejects.toMatchObject({ reason: "CERTIFICATE_EXISTS" });
  });

  it("CA-14: rechaza el mismo espesador en otro certificado del día", async () => {
    await repository.create(certificate());

    await expect(repository.create(second())).rejects.toMatchObject({ reason: "VESSEL_ALREADY_CERTIFIED" });
    expect(await repository.findByCircuitAndDate(CIRCUIT_B, DAY)).toBeNull();
  });

  it("CA-09: rechaza una secuencia ya asignada", async () => {
    await repository.create(certificate());

    await expect(repository.create({ ...second(), sequence: 1, vessels: [] })).rejects.toMatchObject({
      reason: "SEQUENCE_TAKEN",
    });
  });
});

describe("CA-04: la base rechaza valores imposibles", () => {
  const reading = vessel().reading;
  const [copper] = vessel().grades;

  it.each<[string, Partial<HoldupVesselRecord>]>([
    ["nivel sobre el máximo", { reading: { ...reading, bedHeightM: d("2.51") } }],
    ["densidad 1.0 con cama", { reading: { ...reading, pulpDensityGPerCm3: d("1") } }],
    ["sólidos ausentes con cama", { reading: { ...reading, solidsPct: null } }],
    ["sólidos sobre 100", { reading: { ...reading, solidsPct: d("101") } }],
    ["ley sobre 100 %", { grades: [{ ...copper, grade: d("101") }] }],
  ])("%s", async (_case, overrides) => {
    await expect(repository.create(certificate({ vessels: [vessel(overrides)] }))).rejects.toThrow(/check/i);
    expect(await repository.list({ fromDate: DAY, toDate: DAY })).toEqual([]);
  });
});

describe("edición (RF-025.14, P-4)", () => {
  it("corrige lecturas, añade un metal y sube la revisión", async () => {
    const created = await repository.create(certificate());
    const [copper] = vessel().grades;
    const gold = { ...copper, elementSymbol: "Au", unit: "g/t" as const, grade: d("30") };

    const updated = await repository.update(
      changes(created.id, [vessel({ dryMassTms: d("40.0000"), grades: [copper, gold] })]),
    );

    expect(updated.revision).toBe(2);
    expect(updated.vessels[0].dryMassTms).toBe("40.0000");
    expect(updated.vessels[0].grades.map((grade) => grade.elementSymbol)).toEqual(["Au", "Cu"]);
  });

  it("la segunda edición simultánea recibe conflicto", async () => {
    const created = await repository.create(certificate());
    const results = await Promise.allSettled([
      repository.update(changes(created.id, [vessel()])),
      repository.update(changes(created.id, [vessel()])),
    ]);

    expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect((await repository.findById(created.id))?.revision).toBe(2);
  });

  it.each([
    ["quitar un metal", () => [vessel({ grades: [] })]],
    ["quitar el espesador", () => []],
  ])("rechaza %s sin cambiar nada", async (_case, vessels) => {
    const created = await repository.create(certificate());

    await expect(repository.update(changes(created.id, vessels()))).rejects.toMatchObject({
      reason: "CONTENT_REMOVED",
    });
    expect(await repository.findById(created.id)).toEqual(created);
  });
});

describe("transacción y privilegios", () => {
  it("RQ-03: un fallo posterior en la misma transacción no deja filas", async () => {
    const runner = new PrismaTransactionRunner(clients.appPrisma);

    await expect(
      runner.runInTransaction(async () => {
        await repository.create(certificate());
        throw new Error("fallo de auditoría");
      }),
    ).rejects.toThrow("fallo de auditoría");

    expect(await repository.list({ fromDate: DAY, toDate: DAY })).toEqual([]);
  });

  it.each(["holdup_certificates", "holdup_vessel_measurements", "holdup_vessel_grades"])(
    "mes_app no puede borrar en %s",
    async (table) => {
      await expect(clients.appPrisma.$executeRawUnsafe(`DELETE FROM balance.${table}`)).rejects.toThrow(
        /permission denied/i,
      );
    },
  );
});
