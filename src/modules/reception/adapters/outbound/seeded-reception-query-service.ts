/**
 * Adaptador seeded (solo dev/test — D-07) de `ReceptionQueryService` (S1).
 *
 * Lee exclusivamente el escenario numérico único `MES_DEMO_SCENARIO` (Anexo A).
 */
import {
  ReceptionQueryError,
  type ActiveBlendingOrderDto,
  type PeriodFeedSummaryDto,
  type ReceptionQueryService,
  type StockpileBalanceDto,
} from "@/modules/reception/ports/inbound/reception-query-service";
import {
  MES_DEMO_SCENARIO,
  type DemoScenarioCaseId,
} from "@/shared/demo-scenario/mes-demo-scenario";
import { assertValidPeriodRange, type PeriodRange } from "@/shared/time/period-range";

export interface SeededReceptionQueryServiceOptions {
  readonly scenarioCase?: DemoScenarioCaseId;
}

function validateRange(range: PeriodRange): void {
  try {
    assertValidPeriodRange(range);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rango de período inválido.";
    throw new ReceptionQueryError("VALIDATION_ERROR", message, { range: message });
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

export class SeededReceptionQueryService implements ReceptionQueryService {
  private readonly scenarioCase: DemoScenarioCaseId;

  constructor(options?: SeededReceptionQueryServiceOptions) {
    this.scenarioCase = options?.scenarioCase ?? "A";
  }

  async getActiveBlendingOrder(circuitId: string): Promise<ActiveBlendingOrderDto | null> {
    if (!matchesCircuit(circuitId)) {
      return null;
    }

    const demoCase = MES_DEMO_SCENARIO.cases[this.scenarioCase];
    return Object.freeze({
      id: MES_DEMO_SCENARIO.blendingOrder.id,
      code: MES_DEMO_SCENARIO.blendingOrder.code,
      circuitId: MES_DEMO_SCENARIO.circuit.id,
      circuitCode: MES_DEMO_SCENARIO.circuit.code,
      processRoute: MES_DEMO_SCENARIO.circuit.processRoute,
      effectiveFrom: new Date(MES_DEMO_SCENARIO.blendingOrder.effectiveFromIso),
      projectedMoisturePct: MES_DEMO_SCENARIO.blendingOrder.projectedMoisturePct,
      projectedGrades: Object.freeze([
        Object.freeze({
          elementSymbol: "Cu",
          unit: "%" as const,
          grade: demoCase.headGradeCuPct,
        }),
      ]),
      allocations: Object.freeze(
        demoCase.stockpiles.map((sp) =>
          Object.freeze({
            stockpileId: sp.stockpileId,
            stockpileCode: sp.stockpileCode,
            proportionPct: sp.proportionPct,
            projectedCuGradePct: sp.cuGradePct,
          }),
        ),
      ),
    });
  }

  async getFeedSummaryByPeriod(
    range: PeriodRange,
    circuitId: string,
  ): Promise<PeriodFeedSummaryDto | null> {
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
      feedTmh: demoCase.feedTmh,
      feedTms: demoCase.feedTms,
      moisturePct: demoCase.feedMoisturePct,
      headGrades: Object.freeze([
        Object.freeze({
          elementSymbol: "Cu",
          unit: "%" as const,
          grade: demoCase.headGradeCuPct,
        }),
      ]),
      stockpileContributions: Object.freeze(
        demoCase.stockpiles.map((sp) =>
          Object.freeze({
            stockpileId: sp.stockpileId,
            stockpileCode: sp.stockpileCode,
            feedTms: sp.feedTms,
            proportionPct: sp.proportionPct,
            moisturePct: sp.moisturePct,
            grades: Object.freeze([
              Object.freeze({
                elementSymbol: "Cu",
                unit: "%" as const,
                grade: sp.cuGradePct,
              }),
            ]),
          }),
        ),
      ),
    });
  }

  async hasPendingLabLotsInFeed(range: PeriodRange): Promise<boolean> {
    validateRange(range);
    // El escenario del Anexo A parte de alimentación certificada sin lotes PENDIENTE_LAB.
    return false;
  }

  async getStockpileBalance(stockpileId: string): Promise<StockpileBalanceDto | null> {
    const demoCase = MES_DEMO_SCENARIO.cases[this.scenarioCase];
    const stockpile = demoCase.stockpiles.find(
      (sp) => sp.stockpileId === stockpileId || sp.stockpileCode === stockpileId,
    );

    if (!stockpile) {
      return null;
    }

    return Object.freeze({
      stockpileId: stockpile.stockpileId,
      stockpileCode: stockpile.stockpileCode,
      processRoute: stockpile.processRoute,
      availableTms: stockpile.availableTms,
      maxCapacityTms: stockpile.maxCapacityTms,
      moisturePct: stockpile.moisturePct,
      weightedGrades: Object.freeze([
        Object.freeze({
          elementSymbol: "Cu",
          unit: "%" as const,
          grade: stockpile.cuGradePct,
        }),
      ]),
    });
  }
}
