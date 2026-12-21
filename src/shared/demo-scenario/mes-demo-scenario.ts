/**
 * Escenario numérico único y coherente del Anexo A (Sprint 0 v2 — WP-0.6).
 *
 * Módulo puro en `src/shared/` (D-03, R1_SHARED_IMPORT): sin Prisma, Next.js,
 * React ni imports de `src/modules/`.
 *
 * - Circuito `CIR-FLOT-01` (FLOTACION, 2 productos), metal principal `Cu`.
 * - Día de producción `2026-12-20`, corte diario `06:00`, zona `America/Caracas` (UTC-4).
 * - Rango temporal semiabierto: `[2026-12-20T10:00:00.000Z, 2026-12-21T10:00:00.000Z)`.
 * - Toda cantidad física, ley, masa y porcentaje se tipa como `DecimalString` (P3).
 * - Exportado en solo lectura (congelado profundamente).
 */
import { toDecimalString, type DecimalString } from "@/shared/decimal/decimal";
import type { PeriodRange } from "@/shared/time/period-range";

export type DemoScenarioCaseId = "A" | "B";

export interface DemoCircuitInfo {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly processRoute: "FLOTACION";
  readonly balanceModel: "2_PRODUCTOS";
  readonly primaryElementSymbol: "Cu";
}

export interface DemoWarehouseInfo {
  readonly id: string;
  readonly code: string;
  readonly warehouseName: string;
  readonly primaryElementSymbol: "Cu";
  readonly maxCapacityTms: DecimalString;
}

export interface DemoBlendingOrderInfo {
  readonly id: string;
  readonly code: string;
  readonly effectiveFromIso: string;
  readonly projectedMoisturePct: DecimalString;
}

export interface DemoConcentrateLot {
  readonly lotId: string;
  readonly lotCode: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly recordedAtIso: string;
  readonly tmh: DecimalString;
  readonly provisionalHumidityPct: DecimalString;
  readonly tms: DecimalString;
  readonly cuGradePct: DecimalString;
  readonly initialStatus: "PENDIENTE_CERTIFICACION";
}

export interface DemoThickenerInfo {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly name: string;
  readonly stream: "CONCENTRADO" | "RELAVES";
  readonly includeInDeltaI: boolean;
}

export interface DemoReagentConsumption {
  readonly reagentCode: string;
  readonly reagentName: string;
  readonly baseUnit: "g/t" | "kg/h" | "L/min";
  readonly consumedAmount: DecimalString;
  readonly specificDosageGPerT: DecimalString | null;
}

export interface DemoStockpileContribution {
  readonly stockpileId: string;
  readonly stockpileCode: string;
  readonly zone: string;
  readonly processRoute: "FLOTACION";
  readonly feedTms: DecimalString;
  readonly proportionPct: DecimalString;
  readonly availableTms: DecimalString;
  readonly maxCapacityTms: DecimalString;
  readonly moisturePct: DecimalString;
  readonly cuGradePct: DecimalString;
}

export interface DemoWipVesselReading {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly stream: "CONCENTRADO" | "RELAVES";
  readonly includeInDeltaI: boolean;
  readonly openingTms: DecimalString;
  readonly closingTms: DecimalString;
  readonly deltaITms: DecimalString;
  readonly gradeCuPct: DecimalString;
  readonly gradeSource: "ESTIMADA";
  readonly deltaIMetalCuT: DecimalString;
  readonly bedHeightM: DecimalString;
  readonly underflowSolidsPct: DecimalString;
  readonly pulpDensityGPerCm3: DecimalString;
  readonly torquePct: DecimalString;
}

export interface DemoScenarioCase {
  readonly caseId: DemoScenarioCaseId;
  readonly feedTms: DecimalString;
  readonly feedTmh: DecimalString;
  readonly feedMoisturePct: DecimalString;
  readonly headGradeCuPct: DecimalString;
  readonly feedMetalCuT: DecimalString;
  readonly stockpiles: readonly [DemoStockpileContribution, DemoStockpileContribution];
  readonly concentrateTms: DecimalString;
  readonly concentrateGradeCuPct: DecimalString;
  readonly concentrateMetalCuT: DecimalString;
  readonly wip: readonly [DemoWipVesselReading, DemoWipVesselReading];
  readonly deltaITms: DecimalString;
  readonly deltaIGradeCuPct: DecimalString;
  readonly deltaIGradeSource: "ESTIMADA";
  readonly deltaIMetalCuT: DecimalString;
  readonly tailingsTms: DecimalString;
  readonly tailingsGradeCuPct: DecimalString;
  readonly tailingsMetalCuT: DecimalString;
  readonly theoreticalConcentrateTms: DecimalString;
}

export interface MesDemoScenario {
  readonly circuit: DemoCircuitInfo;
  readonly productionDate: string;
  readonly dailyCutTime: string;
  readonly plantTimeZone: string;
  readonly periodStartIso: string;
  readonly periodEndIso: string;
  readonly warehouse: DemoWarehouseInfo;
  readonly blendingOrder: DemoBlendingOrderInfo;
  readonly concentrateLots: readonly [DemoConcentrateLot, DemoConcentrateLot];
  readonly thickeners: readonly [DemoThickenerInfo, DemoThickenerInfo];
  readonly reagentConsumptions: ReadonlyArray<DemoReagentConsumption>;
  readonly cases: {
    readonly A: DemoScenarioCase;
    readonly B: DemoScenarioCase;
  };
}

function d(value: string, scale: number): DecimalString {
  return toDecimalString(value, scale);
}

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }

  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    deepFreeze(record[key]);
  }

  return Object.freeze(value);
}

export const MES_DEMO_SCENARIO: MesDemoScenario = deepFreeze({
  circuit: {
    id: "CIR-FLOT-01",
    code: "CIR-FLOT-01",
    name: "Línea de Flotación 1 (2 Productos)",
    processRoute: "FLOTACION",
    balanceModel: "2_PRODUCTOS",
    primaryElementSymbol: "Cu",
  },
  productionDate: "2026-12-20",
  dailyCutTime: "06:00",
  plantTimeZone: "America/Caracas",
  periodStartIso: "2026-12-20T10:00:00.000Z",
  periodEndIso: "2026-12-21T10:00:00.000Z",
  warehouse: {
    id: "ALM-CON-CU-01",
    code: "ALM-CON-CU-01",
    warehouseName: "Bodega A — Concentrado Cu",
    primaryElementSymbol: "Cu",
    maxCapacityTms: d("2000.0000", 4),
  },
  blendingOrder: {
    id: "ORD-BLD-20261220-001",
    code: "ORD-BLD-20261220-001",
    effectiveFromIso: "2026-12-20T10:00:00.000Z",
    projectedMoisturePct: d("5.0000", 4),
  },
  concentrateLots: [
    {
      lotId: "LOT-CON-20261220-001",
      lotCode: "LOT-CON-20261220-001",
      warehouseId: "ALM-CON-CU-01",
      warehouseCode: "ALM-CON-CU-01",
      recordedAtIso: "2026-12-20T18:00:00.000Z",
      tmh: d("25.0000", 4),
      provisionalHumidityPct: d("8.0000", 4),
      tms: d("23.0000", 4),
      cuGradePct: d("25.2500", 4),
      initialStatus: "PENDIENTE_CERTIFICACION",
    },
    {
      lotId: "LOT-CON-20261220-002",
      lotCode: "LOT-CON-20261220-002",
      warehouseId: "ALM-CON-CU-01",
      warehouseCode: "ALM-CON-CU-01",
      recordedAtIso: "2026-12-21T04:00:00.000Z",
      tmh: d("30.0000", 4),
      provisionalHumidityPct: d("8.0000", 4),
      tms: d("27.6000", 4),
      cuGradePct: d("25.2500", 4),
      initialStatus: "PENDIENTE_CERTIFICACION",
    },
  ],
  thickeners: [
    {
      vesselId: "ESP-CONC-01",
      vesselCode: "ESP-CONC-01",
      name: "Espesador de Concentrado Principal",
      stream: "CONCENTRADO",
      includeInDeltaI: true,
    },
    {
      vesselId: "ESP-REL-01",
      vesselCode: "ESP-REL-01",
      name: "Espesador de Relaves",
      stream: "RELAVES",
      includeInDeltaI: false,
    },
  ],
  reagentConsumptions: [
    {
      reagentCode: "REA-XANT-01",
      reagentName: "Xantato Amílico de Potasio (Colector)",
      baseUnit: "g/t",
      consumedAmount: d("45.0000", 4),
      specificDosageGPerT: d("45.0000", 4),
    },
    {
      reagentCode: "REA-ESP-01",
      reagentName: "Metil Isobutil Carbinol (Espumante)",
      baseUnit: "g/t",
      consumedAmount: d("22.0000", 4),
      specificDosageGPerT: d("22.0000", 4),
    },
    {
      reagentCode: "REA-CAL-01",
      reagentName: "Cal Hidratada (Regulador pH)",
      baseUnit: "kg/h",
      consumedAmount: d("180.0000", 4),
      specificDosageGPerT: null,
    },
    {
      reagentCode: "REA-FLOC-01",
      reagentName: "Floculante Poliacrilamida",
      baseUnit: "g/t",
      consumedAmount: d("18.0000", 4),
      specificDosageGPerT: d("18.0000", 4),
    },
  ],
  cases: {
    A: {
      caseId: "A",
      feedTms: d("1000.0000", 4),
      feedTmh: d("1052.6316", 4),
      feedMoisturePct: d("5.0000", 4),
      headGradeCuPct: d("1.5150", 4),
      feedMetalCuT: d("15.1500", 4),
      stockpiles: [
        {
          stockpileId: "SP-FLOT-01",
          stockpileCode: "SP-FLOT-01",
          zone: "Patio Norte — Flotación",
          processRoute: "FLOTACION",
          feedTms: d("700.0000", 4),
          proportionPct: d("70.0000", 4),
          availableTms: d("2000.0000", 4),
          maxCapacityTms: d("5000.0000", 4),
          moisturePct: d("5.0000", 4),
          cuGradePct: d("1.5000", 4),
        },
        {
          stockpileId: "SP-FLOT-02",
          stockpileCode: "SP-FLOT-02",
          zone: "Patio Sur — Flotación",
          processRoute: "FLOTACION",
          feedTms: d("300.0000", 4),
          proportionPct: d("30.0000", 4),
          availableTms: d("1500.0000", 4),
          maxCapacityTms: d("5000.0000", 4),
          moisturePct: d("5.0000", 4),
          cuGradePct: d("1.5500", 4),
        },
      ],
      concentrateTms: d("50.6000", 4),
      concentrateGradeCuPct: d("25.2500", 4),
      concentrateMetalCuT: d("12.7765", 4),
      wip: [
        {
          vesselId: "ESP-CONC-01",
          vesselCode: "ESP-CONC-01",
          stream: "CONCENTRADO",
          includeInDeltaI: true,
          openingTms: d("40.0000", 4),
          closingTms: d("40.0000", 4),
          deltaITms: d("0.0000", 4),
          gradeCuPct: d("25.0000", 4),
          gradeSource: "ESTIMADA",
          deltaIMetalCuT: d("0.0000", 4),
          bedHeightM: d("1.2000", 4),
          underflowSolidsPct: d("62.0000", 4),
          pulpDensityGPerCm3: d("1.6500", 4),
          torquePct: d("38.0000", 4),
        },
        {
          vesselId: "ESP-REL-01",
          vesselCode: "ESP-REL-01",
          stream: "RELAVES",
          includeInDeltaI: false,
          openingTms: d("120.0000", 4),
          closingTms: d("125.0000", 4),
          deltaITms: d("0.0000", 4),
          gradeCuPct: d("0.2500", 4),
          gradeSource: "ESTIMADA",
          deltaIMetalCuT: d("0.0000", 4),
          bedHeightM: d("1.5000", 4),
          underflowSolidsPct: d("55.0000", 4),
          pulpDensityGPerCm3: d("1.5200", 4),
          torquePct: d("32.0000", 4),
        },
      ],
      deltaITms: d("0.0000", 4),
      deltaIGradeCuPct: d("25.0000", 4),
      deltaIGradeSource: "ESTIMADA",
      deltaIMetalCuT: d("0.0000", 4),
      tailingsTms: d("949.4000", 4),
      tailingsGradeCuPct: d("0.2500", 4),
      tailingsMetalCuT: d("2.3735", 4),
      theoreticalConcentrateTms: d("50.6000", 4),
    },
    B: {
      caseId: "B",
      feedTms: d("1000.0000", 4),
      feedTmh: d("1052.6316", 4),
      feedMoisturePct: d("5.0000", 4),
      headGradeCuPct: d("1.7625", 4),
      feedMetalCuT: d("17.6250", 4),
      stockpiles: [
        {
          stockpileId: "SP-FLOT-01",
          stockpileCode: "SP-FLOT-01",
          zone: "Patio Norte — Flotación",
          processRoute: "FLOTACION",
          feedTms: d("700.0000", 4),
          proportionPct: d("70.0000", 4),
          availableTms: d("2000.0000", 4),
          maxCapacityTms: d("5000.0000", 4),
          moisturePct: d("5.0000", 4),
          cuGradePct: d("1.8000", 4),
        },
        {
          stockpileId: "SP-FLOT-02",
          stockpileCode: "SP-FLOT-02",
          zone: "Patio Sur — Flotación",
          processRoute: "FLOTACION",
          feedTms: d("300.0000", 4),
          proportionPct: d("30.0000", 4),
          availableTms: d("1500.0000", 4),
          maxCapacityTms: d("5000.0000", 4),
          moisturePct: d("5.0000", 4),
          cuGradePct: d("1.6750", 4),
        },
      ],
      concentrateTms: d("50.6000", 4),
      concentrateGradeCuPct: d("25.2500", 4),
      concentrateMetalCuT: d("12.7765", 4),
      wip: [
        {
          vesselId: "ESP-CONC-01",
          vesselCode: "ESP-CONC-01",
          stream: "CONCENTRADO",
          includeInDeltaI: true,
          openingTms: d("40.0000", 4),
          closingTms: d("50.0000", 4),
          deltaITms: d("10.0000", 4),
          gradeCuPct: d("25.0000", 4),
          gradeSource: "ESTIMADA",
          deltaIMetalCuT: d("2.5000", 4),
          bedHeightM: d("1.4500", 4),
          underflowSolidsPct: d("63.0000", 4),
          pulpDensityGPerCm3: d("1.6800", 4),
          torquePct: d("44.0000", 4),
        },
        {
          vesselId: "ESP-REL-01",
          vesselCode: "ESP-REL-01",
          stream: "RELAVES",
          includeInDeltaI: false,
          openingTms: d("120.0000", 4),
          closingTms: d("125.0000", 4),
          deltaITms: d("0.0000", 4),
          gradeCuPct: d("0.2500", 4),
          gradeSource: "ESTIMADA",
          deltaIMetalCuT: d("0.0000", 4),
          bedHeightM: d("1.5000", 4),
          underflowSolidsPct: d("55.0000", 4),
          pulpDensityGPerCm3: d("1.5200", 4),
          torquePct: d("32.0000", 4),
        },
      ],
      deltaITms: d("10.0000", 4),
      deltaIGradeCuPct: d("25.0000", 4),
      deltaIGradeSource: "ESTIMADA",
      deltaIMetalCuT: d("2.5000", 4),
      tailingsTms: d("939.4000", 4),
      tailingsGradeCuPct: d("0.2500", 4),
      tailingsMetalCuT: d("2.3485", 4),
      theoreticalConcentrateTms: d("60.5000", 4),
    },
  },
});

/**
 * Devuelve una instancia fresca del rango semiabierto `[start, end)` del día
 * de producción `2026-12-20` (corte `06:00` en `America/Caracas`).
 */
export function getDemoProductionPeriodRange(): PeriodRange {
  return {
    start: new Date(MES_DEMO_SCENARIO.periodStartIso),
    end: new Date(MES_DEMO_SCENARIO.periodEndIso),
  };
}
