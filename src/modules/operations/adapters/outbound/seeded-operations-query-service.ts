/**
 * Adaptador seeded (solo dev/test — D-07) de `OperationsQueryService` (S2).
 *
 * Lee los lotes y el saldo de almacén desde `SeededOperationsStore` (compartido
 * con `SeededConcentrateLotCommandService`) y el resumen operativo desde `MES_DEMO_SCENARIO`.
 */
import type { SeededOperationsStore } from "@/modules/operations/adapters/outbound/seeded-operations-store";
import {
  OperationsQueryError,
  type ConcentrateProductionLotDto,
  type OperationsQueryService,
  type PeriodOperationalSummaryDto,
  type WarehouseBalanceDto,
} from "@/modules/operations/ports/inbound/operations-query-service";
import {
  MES_DEMO_SCENARIO,
  type DemoScenarioCaseId,
} from "@/shared/demo-scenario/mes-demo-scenario";
import {
  assertValidPeriodRange,
  isInstantInPeriodRange,
  type PeriodRange,
} from "@/shared/time/period-range";

export interface SeededOperationsQueryServiceOptions {
  readonly scenarioCase?: DemoScenarioCaseId;
}

function validateRange(range: PeriodRange): void {
  try {
    assertValidPeriodRange(range);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rango de período inválido.";
    throw new OperationsQueryError("VALIDATION_ERROR", message, { range: message });
  }
}

function matchesCircuit(circuitId: string): boolean {
  return circuitId === MES_DEMO_SCENARIO.circuit.id || circuitId === MES_DEMO_SCENARIO.circuit.code;
}

function overlapsDemoPeriod(range: PeriodRange): boolean {
  const demoStartMs = new Date(MES_DEMO_SCENARIO.periodStartIso).getTime();
  const demoEndMs = new Date(MES_DEMO_SCENARIO.periodEndIso).getTime();
  return range.start.getTime() < demoEndMs && range.end.getTime() > demoStartMs;
}

export class SeededOperationsQueryService implements OperationsQueryService {
  private readonly scenarioCase: DemoScenarioCaseId;

  constructor(
    private readonly store: SeededOperationsStore,
    options?: SeededOperationsQueryServiceOptions,
  ) {
    this.scenarioCase = options?.scenarioCase ?? "A";
  }

  async areAllShiftsClosed(range: PeriodRange): Promise<boolean> {
    validateRange(range);
    return overlapsDemoPeriod(range);
  }

  async getPeriodOperationalSummary(
    range: PeriodRange,
    circuitId: string,
  ): Promise<PeriodOperationalSummaryDto | null> {
    validateRange(range);

    if (!matchesCircuit(circuitId) || !overlapsDemoPeriod(range)) {
      return null;
    }

    const demoCase = MES_DEMO_SCENARIO.cases[this.scenarioCase];
    return Object.freeze({
      range: Object.freeze({
        start: new Date(range.start.getTime()),
        end: new Date(range.end.getTime()),
      }),
      circuitId: MES_DEMO_SCENARIO.circuit.id,
      circuitCode: MES_DEMO_SCENARIO.circuit.code,
      allShiftsClosed: true,
      reagents: Object.freeze(
        MES_DEMO_SCENARIO.reagentConsumptions.map((r) => Object.freeze({ ...r })),
      ),
      tailingsAssays: Object.freeze([
        Object.freeze({
          elementSymbol: "Cu",
          unit: "%" as const,
          weightedGrade: demoCase.tailingsGradeCuPct,
        }),
      ]),
      thickenerClosingReadings: Object.freeze(
        demoCase.wip.map((reading) =>
          Object.freeze({
            vesselId: reading.vesselId,
            vesselCode: reading.vesselCode,
            stream: reading.stream,
            includeInDeltaI: reading.includeInDeltaI,
            bedHeightM: reading.bedHeightM,
            underflowSolidsPct: reading.underflowSolidsPct,
            pulpDensityGPerCm3: reading.pulpDensityGPerCm3,
            torquePct: reading.torquePct,
            closingTms: reading.closingTms,
            gradeSource: reading.gradeSource,
            gradeCuPct: reading.gradeCuPct,
          }),
        ),
      ),
    });
  }

  async getProductionLotsByPeriod(
    range: PeriodRange,
  ): Promise<ReadonlyArray<ConcentrateProductionLotDto>> {
    validateRange(range);

    const matching = this.store
      .listAllLots()
      .filter((lot) => isInstantInPeriodRange(lot.recordedAt, range));
    return Object.freeze(matching);
  }

  async getPendingCertificationLots(): Promise<ReadonlyArray<ConcentrateProductionLotDto>> {
    return this.store.getPendingCertificationLots();
  }

  async getWarehouseBalance(warehouseId: string): Promise<WarehouseBalanceDto | null> {
    return this.store.getWarehouseBalance(warehouseId);
  }
}
