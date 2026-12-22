/**
 * Contrato público de lectura de Recepción, Laboratorio y Stockpiles (S1 / RF-008–RF-017).
 *
 * Puerto inbound hoja (P4) consumido por S2, S3 y validaciones de CRUD de maestros.
 */
import type { DecimalString } from "@/shared/decimal/decimal";
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";
import type { PeriodRange } from "@/shared/time/period-range";

export interface ReceptionElementGradeDto {
  readonly elementSymbol: string;
  readonly unit: "%" | "g/t" | "ppm";
  readonly grade: DecimalString;
}

export interface BlendingOrderStockpileAllocationDto {
  readonly stockpileId: string;
  readonly stockpileCode: string;
  readonly proportionPct: DecimalString;
  readonly projectedCuGradePct: DecimalString;
}

export interface ActiveBlendingOrderDto {
  readonly id: string;
  readonly code: string;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly processRoute: "FLOTACION" | "LIXIVIACION";
  readonly effectiveFrom: Date;
  readonly projectedMoisturePct: DecimalString;
  readonly projectedGrades: ReadonlyArray<ReceptionElementGradeDto>;
  readonly allocations: ReadonlyArray<BlendingOrderStockpileAllocationDto>;
}

export interface FeedSummaryStockpileContributionDto {
  readonly stockpileId: string;
  readonly stockpileCode: string;
  readonly feedTms: DecimalString;
  readonly proportionPct: DecimalString;
  readonly moisturePct: DecimalString;
  readonly grades: ReadonlyArray<ReceptionElementGradeDto>;
}

export interface PeriodFeedSummaryDto {
  readonly range: PeriodRange;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly feedTmh: DecimalString;
  readonly feedTms: DecimalString;
  readonly moisturePct: DecimalString;
  readonly headGrades: ReadonlyArray<ReceptionElementGradeDto>;
  readonly stockpileContributions: ReadonlyArray<FeedSummaryStockpileContributionDto>;
}

export interface StockpileBalanceDto {
  readonly stockpileId: string;
  readonly stockpileCode: string;
  readonly processRoute: "FLOTACION" | "LIXIVIACION";
  readonly availableTms: DecimalString;
  readonly maxCapacityTms: DecimalString;
  readonly moisturePct: DecimalString;
  readonly weightedGrades: ReadonlyArray<ReceptionElementGradeDto>;
}

export class ReceptionQueryError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "ReceptionQueryError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface ReceptionQueryService {
  getActiveBlendingOrder(circuitId: string): Promise<ActiveBlendingOrderDto | null>;
  getFeedSummaryByPeriod(range: PeriodRange, circuitId: string): Promise<PeriodFeedSummaryDto | null>;
  hasPendingLabLotsInFeed(range: PeriodRange): Promise<boolean>;
  getStockpileBalance(stockpileId: string): Promise<StockpileBalanceDto | null>;
}
