/**
 * Contrato público de lectura de Operación de Turnos y Lotes de Concentrado (S2 / RF-018–RF-024).
 *
 * Puerto inbound hoja (P4) consumido por S3, S4 y validaciones de CRUD de maestros.
 * Conforme a D-05, `operations` mantiene el estado de los lotes de concentrado y
 * el libro append-only de movimientos de almacén.
 */
import type { DecimalString } from "@/shared/decimal/decimal";
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";
import type { PeriodRange } from "@/shared/time/period-range";

export type ConcentrateLotCommercialStatus =
  | "PENDIENTE_CERTIFICACION"
  | "LIBERADO_PARA_VENTA"
  | "EN_CUARENTENA_COMERCIAL"
  | "DESPACHADO";

export interface ReagentConsumptionSummaryDto {
  readonly reagentCode: string;
  readonly reagentName: string;
  readonly baseUnit: "g/t" | "kg/h" | "L/min";
  readonly consumedAmount: DecimalString;
  readonly specificDosageGPerT: DecimalString | null;
}

export interface TailingsAssaySummaryDto {
  readonly elementSymbol: string;
  readonly unit: "%" | "g/t" | "ppm";
  readonly weightedGrade: DecimalString;
}

export interface ThickenerClosingReadingDto {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly stream: "CONCENTRADO" | "FILTRO" | "RELAVES";
  readonly includeInDeltaI: boolean;
  readonly bedHeightM: DecimalString;
  readonly underflowSolidsPct: DecimalString;
  readonly pulpDensityGPerCm3: DecimalString;
  readonly torquePct: DecimalString;
  readonly closingTms: DecimalString;
  readonly gradeSource: "ESTIMADA" | "ENSAYO_UNDERFLOW";
  readonly gradeCuPct: DecimalString;
}

export interface PeriodOperationalSummaryDto {
  readonly range: PeriodRange;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly allShiftsClosed: boolean;
  readonly reagents: ReadonlyArray<ReagentConsumptionSummaryDto>;
  readonly tailingsAssays: ReadonlyArray<TailingsAssaySummaryDto>;
  readonly thickenerClosingReadings: ReadonlyArray<ThickenerClosingReadingDto>;
}

export interface ConcentrateProductionLotDto {
  readonly lotId: string;
  readonly lotCode: string;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly recordedAt: Date;
  readonly tmh: DecimalString;
  readonly provisionalHumidityPct: DecimalString;
  readonly officialHumidityPct: DecimalString | null;
  readonly provisionalTms: DecimalString;
  readonly officialTms: DecimalString;
  readonly availableTms: DecimalString;
  readonly primaryElementSymbol: string;
  readonly gradePct: DecimalString;
  readonly commercialStatus: ConcentrateLotCommercialStatus;
  readonly certificateCode: string | null;
}

export interface WarehouseBalanceDto {
  readonly warehouseId: string;
  readonly warehouseCode: string;
  readonly primaryElementSymbol: string;
  readonly balanceTms: DecimalString;
  readonly maxCapacityTms: DecimalString;
}

export class OperationsQueryError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "OperationsQueryError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface OperationsQueryService {
  areAllShiftsClosed(range: PeriodRange): Promise<boolean>;
  getPeriodOperationalSummary(
    range: PeriodRange,
    circuitId: string,
  ): Promise<PeriodOperationalSummaryDto | null>;
  getProductionLotsByPeriod(range: PeriodRange): Promise<ReadonlyArray<ConcentrateProductionLotDto>>;
  getPendingCertificationLots(): Promise<ReadonlyArray<ConcentrateProductionLotDto>>;
  getWarehouseBalance(warehouseId: string): Promise<WarehouseBalanceDto | null>;
}
