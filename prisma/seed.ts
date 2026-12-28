import { existsSync } from "node:fs";
import path from "node:path";
import {
  BalanceModel,
  CatalogStatus,
  ChemicalElementClassification,
  ChemicalElementUnit,
  InfrastructureStatus,
  OreClassification,
  PrismaClient,
  ProcessRoute,
  ReagentStage,
  ReagentUnit,
  SigmaKind,
  SupplierEntityStatus,
  ThickenerStream,
} from "@prisma/client";

export type SeedProfile = "reference" | "demo";

function resolveSeedProfile(): SeedProfile {
  const cliArg = process.argv.find((arg) => arg.startsWith("--profile="));
  const raw = cliArg
    ? cliArg.slice("--profile=".length).trim().toLowerCase()
    : (process.env.SEED_PROFILE ?? "reference").trim().toLowerCase();

  if (raw !== "reference" && raw !== "demo") {
    throw new Error(
      `Perfil de seed inválido: "${raw}". Valores permitidos: "reference" | "demo".`,
    );
  }

  return raw;
}

async function seedReference(prisma: PrismaClient): Promise<{
  elementIdBySymbol: Map<string, string>;
  reagentIdByCode: Map<string, string>;
}> {
  // 1. Elementos químicos oficiales (RF-004 / Anexo A)
  const elements = [
    {
      symbol: "Au",
      name: "Oro",
      classification: ChemicalElementClassification.METAL_VALIOSO,
      baseUnit: ChemicalElementUnit.G_PER_T,
      minRange: "0.000000",
      maxRange: "10000.000000",
    },
    {
      symbol: "Cu",
      name: "Cobre",
      classification: ChemicalElementClassification.METAL_VALIOSO,
      baseUnit: ChemicalElementUnit.PERCENT,
      minRange: "0.000000",
      maxRange: "100.000000",
    },
    {
      symbol: "Zn",
      name: "Zinc",
      classification: ChemicalElementClassification.METAL_VALIOSO,
      baseUnit: ChemicalElementUnit.PERCENT,
      minRange: "0.000000",
      maxRange: "100.000000",
    },
    {
      symbol: "As",
      name: "Arsénico",
      classification: ChemicalElementClassification.IMPUREZA_PENALIZABLE,
      baseUnit: ChemicalElementUnit.PERCENT,
      minRange: "0.000000",
      maxRange: "100.000000",
    },
    {
      symbol: "Hg",
      name: "Mercurio",
      classification: ChemicalElementClassification.IMPUREZA_PENALIZABLE,
      baseUnit: ChemicalElementUnit.PPM,
      minRange: "0.000000",
      maxRange: "100000.000000",
    },
  ] as const;

  const elementIdBySymbol = new Map<string, string>();
  for (const el of elements) {
    const saved = await prisma.chemicalElement.upsert({
      where: { symbol: el.symbol },
      update: {
        name: el.name,
        classification: el.classification,
        minRange: el.minRange,
        maxRange: el.maxRange,
        status: CatalogStatus.ACTIVO,
      },
      create: {
        symbol: el.symbol,
        name: el.name,
        classification: el.classification,
        baseUnit: el.baseUnit,
        minRange: el.minRange,
        maxRange: el.maxRange,
        status: CatalogStatus.ACTIVO,
      },
    });
    elementIdBySymbol.set(el.symbol, saved.id);
  }

  // 2. Tipos de mineral y elementos trazados (RF-004)
  const oreTypes = [
    {
      code: "MIN-SULF-01",
      name: "Sulfuros de Profundidad (Cu-Au-Zn)",
      classification: OreClassification.PROFUNDA_SULFUROS,
      processRoute: ProcessRoute.FLOTACION,
      symbols: ["Cu", "Au", "Zn", "As", "Hg"],
    },
    {
      code: "MIN-OXID-01",
      name: "Óxidos Superficiales (Au-Cu)",
      classification: OreClassification.SUPERFICIAL_OXIDOS,
      processRoute: ProcessRoute.LIXIVIACION,
      symbols: ["Au", "Cu", "As", "Hg"],
    },
  ] as const;

  for (const ore of oreTypes) {
    const savedOre = await prisma.oreType.upsert({
      where: { code: ore.code },
      update: {
        name: ore.name,
        classification: ore.classification,
        processRoute: ore.processRoute,
        status: CatalogStatus.ACTIVO,
      },
      create: {
        code: ore.code,
        name: ore.name,
        classification: ore.classification,
        processRoute: ore.processRoute,
        status: CatalogStatus.ACTIVO,
      },
    });

    for (const symbol of ore.symbols) {
      const chemicalElementId = elementIdBySymbol.get(symbol);
      if (!chemicalElementId) {
        throw new Error(`Elemento químico no encontrado en seed: ${symbol}`);
      }
      await prisma.oreTypeElement.upsert({
        where: {
          oreTypeId_chemicalElementId: {
            oreTypeId: savedOre.id,
            chemicalElementId,
          },
        },
        update: {},
        create: {
          oreTypeId: savedOre.id,
          chemicalElementId,
        },
      });
    }
  }

  // 3. Reactivos químicos autorizados (RF-004)
  const reagents = [
    {
      code: "REA-XANT-01",
      name: "Xantato Amílico de Potasio (Colector)",
      stage: ReagentStage.FLOTACION,
      baseUnit: ReagentUnit.G_PER_T,
      maxPhysicalLimit: "250.000000",
    },
    {
      code: "REA-ESP-01",
      name: "Metil Isobutil Carbinol (Espumante)",
      stage: ReagentStage.FLOTACION,
      baseUnit: ReagentUnit.G_PER_T,
      maxPhysicalLimit: "120.000000",
    },
    {
      code: "REA-CAL-01",
      name: "Cal Hidratada (Regulador pH)",
      stage: ReagentStage.REGULACION_PH,
      baseUnit: ReagentUnit.KG_PER_H,
      maxPhysicalLimit: "500.000000",
    },
    {
      code: "REA-FLOC-01",
      name: "Floculante Poliacrilamida",
      stage: ReagentStage.ESPESAMIENTO,
      baseUnit: ReagentUnit.G_PER_T,
      maxPhysicalLimit: "80.000000",
    },
  ] as const;

  const reagentIdByCode = new Map<string, string>();
  for (const r of reagents) {
    const saved = await prisma.reagent.upsert({
      where: { code: r.code },
      update: {
        name: r.name,
        stage: r.stage,
        maxPhysicalLimit: r.maxPhysicalLimit,
        status: CatalogStatus.ACTIVO,
      },
      create: {
        code: r.code,
        name: r.name,
        stage: r.stage,
        baseUnit: r.baseUnit,
        maxPhysicalLimit: r.maxPhysicalLimit,
        status: CatalogStatus.ACTIVO,
      },
    });
    reagentIdByCode.set(r.code, saved.id);
  }

  // 4. Revisión 1 de parámetros operativos (RF-006 / D-06)
  // Regla crítica (V2/V5): tabla inmutable -> verificación previa + create, NUNCA upsert.
  const existingParams = await prisma.operationalParameters.findUnique({
    where: { revision: 1 },
  });

  if (!existingParams) {
    await prisma.operationalParameters.create({
      data: {
        revision: 1,
        effectiveFrom: new Date("2026-01-01T10:00:00.000Z"), // 06:00 America/Caracas
        plantTimeZone: "America/Caracas",
        bihoraryPeriodMinutes: 120,
        dailyCutTime: "06:00",
        unexplainedLossThresholdPct: "2.0000",
        tareTolerancePct: "2.5000",
        gradeDiscrepancyTolerancePct: "5.0000",
        underflowAssayMaxAgeHours: 24,
        commercialMoistureLimitPct: "9.0000",
        reason:
          "Inicialización base de parámetros operativos (Sprint 0 — valores DEMO no normativos)",
        createdByUserId: null,
        shifts: {
          create: [
            {
              sequence: 1,
              name: "Turno Día",
              startTime: "06:00",
              durationMinutes: 720,
            },
            {
              sequence: 2,
              name: "Turno Noche",
              startTime: "18:00",
              durationMinutes: 720,
            },
          ],
        },
        impurityThresholds: {
          create: [
            { elementSymbol: "As", thresholdValue: "0.200000" },
            { elementSymbol: "Hg", thresholdValue: "50.000000" },
          ],
        },
        instrumentSigmas: {
          create: [
            {
              variableKey: "feed_tms",
              sigma: "1.50000000",
              kind: SigmaKind.RELATIVO_PCT,
            },
            {
              variableKey: "concentrate_tms",
              sigma: "1.00000000",
              kind: SigmaKind.RELATIVO_PCT,
            },
            {
              variableKey: "head_grade_cu",
              sigma: "2.00000000",
              kind: SigmaKind.RELATIVO_PCT,
            },
            {
              variableKey: "concentrate_grade_cu",
              sigma: "0.80000000",
              kind: SigmaKind.RELATIVO_PCT,
            },
            {
              variableKey: "tailings_grade_cu",
              sigma: "3.00000000",
              kind: SigmaKind.RELATIVO_PCT,
            },
          ],
        },
      },
    });
  }

  return { elementIdBySymbol, reagentIdByCode };
}

async function seedDemo(
  prisma: PrismaClient,
  context: {
    elementIdBySymbol: Map<string, string>;
    reagentIdByCode: Map<string, string>;
  },
): Promise<void> {
  // 1. Minas proveedoras (RF-003)
  const mines = [
    {
      code: "MINA-01",
      legalName: "Minera del Sur S.A.",
      concession: "Concesión San Rafael Norte",
    },
    {
      code: "MINA-02",
      legalName: "Explotaciones Andinas C.A.",
      concession: "Concesión Cordillera Este",
    },
  ] as const;

  const mineIdByCode = new Map<string, string>();
  for (const mine of mines) {
    const saved = await prisma.mine.upsert({
      where: { code: mine.code },
      update: {
        legalName: mine.legalName,
        concession: mine.concession,
        status: SupplierEntityStatus.ACTIVO,
      },
      create: {
        code: mine.code,
        legalName: mine.legalName,
        concession: mine.concession,
        status: SupplierEntityStatus.ACTIVO,
      },
    });
    mineIdByCode.set(mine.code, saved.id);
  }

  const mina01Id = mineIdByCode.get("MINA-01");
  const mina02Id = mineIdByCode.get("MINA-02");
  if (!mina01Id || !mina02Id) {
    throw new Error("Minas base no inicializadas en seed demo.");
  }

  // 2. Choferes autorizados (RF-003)
  const drivers = [
    {
      documentNumber: "V-15000101",
      fullName: "Carlos Mendoza",
      mineId: mina01Id,
    },
    {
      documentNumber: "V-15000102",
      fullName: "José Rodríguez",
      mineId: mina01Id,
    },
    {
      documentNumber: "V-15000201",
      fullName: "Luis Herrera",
      mineId: mina02Id,
    },
    {
      documentNumber: "V-15000202",
      fullName: "Miguel Salazar",
      mineId: mina02Id,
    },
  ] as const;

  for (const d of drivers) {
    await prisma.driver.upsert({
      where: { documentNumber: d.documentNumber },
      update: {
        fullName: d.fullName,
        mineId: d.mineId,
        status: SupplierEntityStatus.ACTIVO,
      },
      create: {
        documentNumber: d.documentNumber,
        fullName: d.fullName,
        mineId: d.mineId,
        status: SupplierEntityStatus.ACTIVO,
      },
    });
  }

  // 3. Vehículos mineros (RF-003)
  const vehicles = [
    {
      plate: "AA100AA",
      mineId: mina01Id,
      maxLegalCapacityT: "48.00",
      referenceTareT: "14.50",
    },
    {
      plate: "AA100AB",
      mineId: mina01Id,
      maxLegalCapacityT: "48.00",
      referenceTareT: "14.80",
    },
    {
      plate: "AB200AA",
      mineId: mina02Id,
      maxLegalCapacityT: "52.00",
      referenceTareT: "15.20",
    },
    {
      plate: "AB200AB",
      mineId: mina02Id,
      maxLegalCapacityT: "52.00",
      referenceTareT: "15.00",
    },
  ] as const;

  for (const v of vehicles) {
    await prisma.vehicle.upsert({
      where: { plate: v.plate },
      update: {
        mineId: v.mineId,
        maxLegalCapacityT: v.maxLegalCapacityT,
        referenceTareT: v.referenceTareT,
        status: SupplierEntityStatus.ACTIVO,
      },
      create: {
        plate: v.plate,
        mineId: v.mineId,
        maxLegalCapacityT: v.maxLegalCapacityT,
        referenceTareT: v.referenceTareT,
        status: SupplierEntityStatus.ACTIVO,
      },
    });
  }

  // 4. Stockpiles de homogeneización (RF-005 / Anexo A)
  const stockpiles = [
    {
      code: "SP-FLOT-01",
      zone: "Patio Norte — Flotación",
      processRoute: ProcessRoute.FLOTACION,
      maxCapacityTms: "5000.0000",
    },
    {
      code: "SP-FLOT-02",
      zone: "Patio Sur — Flotación",
      processRoute: ProcessRoute.FLOTACION,
      maxCapacityTms: "5000.0000",
    },
  ] as const;

  for (const sp of stockpiles) {
    await prisma.stockpile.upsert({
      where: { code: sp.code },
      update: {
        zone: sp.zone,
        processRoute: sp.processRoute,
        maxCapacityTms: sp.maxCapacityTms,
        status: InfrastructureStatus.ACTIVO,
      },
      create: {
        code: sp.code,
        zone: sp.zone,
        processRoute: sp.processRoute,
        maxCapacityTms: sp.maxCapacityTms,
        status: InfrastructureStatus.ACTIVO,
      },
    });
  }

  // 5. Espesadores con dimensiones reales (RF-005 / Anexo A)
  const thickeners = [
    {
      code: "ESP-CONC-01",
      name: "Espesador de Concentrado Principal",
      stream: ThickenerStream.CONCENTRADO,
      includeInDeltaI: true,
      diameterM: "12.0000",
      cylinderHeightM: "3.2000",
      coneHeightM: "1.8000",
      maxBedHeightM: "2.5000",
      maxTorquePct: "85.0000",
    },
    {
      code: "ESP-REL-01",
      name: "Espesador de Relaves",
      stream: ThickenerStream.RELAVES,
      includeInDeltaI: false,
      diameterM: "24.0000",
      cylinderHeightM: "4.0000",
      coneHeightM: "2.8000",
      maxBedHeightM: "3.0000",
      maxTorquePct: "80.0000",
    },
    {
      code: "ESP-CONC-02",
      name: "Espesador de Concentrado Secundario",
      stream: ThickenerStream.CONCENTRADO,
      includeInDeltaI: true,
      diameterM: "12.0000",
      cylinderHeightM: "3.2000",
      coneHeightM: "1.8000",
      maxBedHeightM: "2.5000",
      maxTorquePct: "85.0000",
    },
    {
      code: "ESP-REL-02",
      name: "Espesador de Relaves Secundario",
      stream: ThickenerStream.RELAVES,
      includeInDeltaI: false,
      diameterM: "24.0000",
      cylinderHeightM: "4.0000",
      coneHeightM: "2.8000",
      maxBedHeightM: "3.0000",
      maxTorquePct: "80.0000",
    },
  ] as const;

  const thickenerIdByCode = new Map<string, string>();
  for (const th of thickeners) {
    const saved = await prisma.thickener.upsert({
      where: { code: th.code },
      update: {
        name: th.name,
        stream: th.stream,
        includeInDeltaI: th.includeInDeltaI,
        diameterM: th.diameterM,
        cylinderHeightM: th.cylinderHeightM,
        coneHeightM: th.coneHeightM,
        maxBedHeightM: th.maxBedHeightM,
        maxTorquePct: th.maxTorquePct,
        status: InfrastructureStatus.ACTIVO,
      },
      create: {
        code: th.code,
        name: th.name,
        stream: th.stream,
        includeInDeltaI: th.includeInDeltaI,
        diameterM: th.diameterM,
        cylinderHeightM: th.cylinderHeightM,
        coneHeightM: th.coneHeightM,
        maxBedHeightM: th.maxBedHeightM,
        maxTorquePct: th.maxTorquePct,
        status: InfrastructureStatus.ACTIVO,
      },
    });
    thickenerIdByCode.set(th.code, saved.id);
  }

  // 6. Almacenes de concentrado seco (RF-005 / Anexo A)
  const cuId = context.elementIdBySymbol.get("Cu");
  if (!cuId) {
    throw new Error("Elemento Cu no encontrado en seed.");
  }

  const warehouses = [
    {
      code: "ALM-CON-CU-01",
      warehouseName: "Bodega A — Concentrado Cu",
      primaryElementId: cuId,
      maxCapacityTms: "2000.0000",
    },
    {
      code: "ALM-CON-CU-02",
      warehouseName: "Bodega B — Concentrado Cu",
      primaryElementId: cuId,
      maxCapacityTms: "1500.0000",
    },
  ] as const;

  for (const wh of warehouses) {
    await prisma.concentrateWarehouse.upsert({
      where: { code: wh.code },
      update: {
        warehouseName: wh.warehouseName,
        primaryElementId: wh.primaryElementId,
        maxCapacityTms: wh.maxCapacityTms,
        status: InfrastructureStatus.ACTIVO,
      },
      create: {
        code: wh.code,
        warehouseName: wh.warehouseName,
        primaryElementId: wh.primaryElementId,
        maxCapacityTms: wh.maxCapacityTms,
        status: InfrastructureStatus.ACTIVO,
      },
    });
  }

  // 7. Circuitos de proceso (RF-005 / Anexo A)
  const circuits = [
    {
      code: "CIR-FLOT-01",
      name: "Línea de Flotación 1 (2 Productos)",
      processRoute: ProcessRoute.FLOTACION,
      balanceModel: BalanceModel.TWO_PRODUCTS,
      thickenerCodes: ["ESP-CONC-01", "ESP-REL-01"],
      reagentCodes: ["REA-XANT-01", "REA-ESP-01", "REA-CAL-01", "REA-FLOC-01"],
    },
    {
      code: "CIR-FLOT-02",
      name: "Línea de Flotación 2 (3 Productos)",
      processRoute: ProcessRoute.FLOTACION,
      balanceModel: BalanceModel.THREE_PRODUCTS,
      thickenerCodes: ["ESP-CONC-02", "ESP-REL-02"],
      reagentCodes: ["REA-XANT-01", "REA-ESP-01", "REA-FLOC-01"],
    },
  ] as const;

  for (const circuit of circuits) {
    const savedCircuit = await prisma.processCircuit.upsert({
      where: { code: circuit.code },
      update: {
        name: circuit.name,
        processRoute: circuit.processRoute,
        balanceModel: circuit.balanceModel,
        status: InfrastructureStatus.ACTIVO,
      },
      create: {
        code: circuit.code,
        name: circuit.name,
        processRoute: circuit.processRoute,
        balanceModel: circuit.balanceModel,
        status: InfrastructureStatus.ACTIVO,
      },
    });

    for (const thCode of circuit.thickenerCodes) {
      const thickenerId = thickenerIdByCode.get(thCode);
      if (!thickenerId) {
        throw new Error(`Espesador no encontrado en seed: ${thCode}`);
      }
      await prisma.processCircuitThickener.upsert({
        where: {
          circuitId_thickenerId: {
            circuitId: savedCircuit.id,
            thickenerId,
          },
        },
        update: {},
        create: {
          circuitId: savedCircuit.id,
          thickenerId,
        },
      });
    }

    for (const reCode of circuit.reagentCodes) {
      const reagentId = context.reagentIdByCode.get(reCode);
      if (!reagentId) {
        throw new Error(`Reactivo no encontrado en seed: ${reCode}`);
      }
      await prisma.processCircuitReagent.upsert({
        where: {
          circuitId_reagentId: {
            circuitId: savedCircuit.id,
            reagentId,
          },
        },
        update: {},
        create: {
          circuitId: savedCircuit.id,
          reagentId,
        },
      });
    }
  }
}

async function printCounts(prisma: PrismaClient): Promise<void> {
  const counts = {
    chemicalElements: await prisma.chemicalElement.count(),
    oreTypes: await prisma.oreType.count(),
    oreTypeElements: await prisma.oreTypeElement.count(),
    reagents: await prisma.reagent.count(),
    mines: await prisma.mine.count(),
    drivers: await prisma.driver.count(),
    vehicles: await prisma.vehicle.count(),
    stockpiles: await prisma.stockpile.count(),
    thickeners: await prisma.thickener.count(),
    concentrateWarehouses: await prisma.concentrateWarehouse.count(),
    processCircuits: await prisma.processCircuit.count(),
    processCircuitThickeners: await prisma.processCircuitThickener.count(),
    processCircuitReagents: await prisma.processCircuitReagent.count(),
    operationalParameters: await prisma.operationalParameters.count(),
    shiftDefinitions: await prisma.shiftDefinition.count(),
    impurityThresholds: await prisma.impurityThreshold.count(),
    instrumentSigmas: await prisma.instrumentSigma.count(),
  };

  console.log("Conteos tras seed:", JSON.stringify(counts));
}

export async function seedDatabase(
  prisma: PrismaClient,
  profile: SeedProfile,
): Promise<void> {
  if (profile === "demo" && process.env.NODE_ENV === "production") {
    throw new Error(
      "SEGURIDAD: Está prohibido ejecutar el seed con perfil 'demo' cuando NODE_ENV=production (D-07).",
    );
  }

  const refContext = await seedReference(prisma);
  if (profile === "demo") {
    await seedDemo(prisma, refContext);
  }
}

async function runSeedCli(): Promise<void> {
  const localEnvPath = path.resolve(process.cwd(), ".env");
  if (existsSync(localEnvPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(localEnvPath);
  }

  const profile = resolveSeedProfile();

  if (profile === "demo" && process.env.NODE_ENV === "production") {
    throw new Error(
      "SEGURIDAD: Está prohibido ejecutar el seed con perfil 'demo' cuando NODE_ENV=production (D-07).",
    );
  }

  const prisma = new PrismaClient();
  try {
    console.log(`Ejecutando seed con perfil: ${profile}`);
    await seedDatabase(prisma, profile);
    await printCounts(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

function isDirectSeedExecution(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  const normalized = path.resolve(entry).split(path.sep).join("/").toLowerCase();
  return normalized.endsWith("/prisma/seed.ts");
}

if (isDirectSeedExecution()) {
  runSeedCli().catch((error: unknown) => {
    console.error("Error ejecutando prisma/seed.ts:", error);
    process.exitCode = 1;
  });
}
