import type { ActorAuditRef, DecimalString, ElementGradeValue, ProcessingRoute } from "./common.types";

// --- Hacia M3 (balance): RF-025 y RF-026 ---
export interface ThickenerClosingReadingDto {
  readonly thickenerId: string;
  readonly shiftId: string;
  readonly recordedAt: Date;
  readonly bedHeightM: DecimalString;
  readonly pulpDensityGCm3: DecimalString;
  readonly solidsPct: DecimalString;
  readonly torquePct: DecimalString;
}

export interface ReagentConsumptionTotalDto {
  readonly reagentId: string;
  readonly reagentCode: string;
  readonly totalConsumedKg: DecimalString;
}

export interface ClosedShiftCircuitSummaryDto {
  readonly shiftId: string;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly processingRoute: ProcessingRoute;
  readonly shiftStart: Date;
  readonly shiftEnd: Date;
  readonly operatingHours: DecimalString;
  readonly stoppageHours: DecimalString;
  readonly availabilityPct: DecimalString;
  readonly allWindowsJustifiedStop: boolean;
  readonly totalFeedTms: DecimalString;
  readonly weightedHeadGrades: readonly ElementGradeValue[];
  readonly weightedTailingsGrades: readonly ElementGradeValue[];
  readonly weightedProcessConcentrateGrades: readonly {
    readonly streamIndex: 1 | 2;
    readonly primaryElementCode: string;
    readonly grades: readonly ElementGradeValue[];
  }[];
  readonly reagentConsumptions: readonly ReagentConsumptionTotalDto[];
}

export interface ProducedConcentrateLotSummaryDto {
  readonly id: string;
  readonly lotCode: string; // LOT-CON-YYYYMMDD-XXX
  readonly shiftId: string;
  readonly circuitId: string;
  readonly warehouseId: string;
  readonly primaryElementCode: string;
  readonly wetTonnageTmh: DecimalString;
  readonly operationalMoisturePct: DecimalString;
  readonly certifiedMoisturePct: DecimalString | null;
  readonly currentDryTonnageTms: DecimalString;
  readonly availableDryTonnageTms: DecimalString;
  readonly certificationStatus: "PENDIENTE_CERTIFICACION" | "EN_CUARENTENA_COMERCIAL" | "LIBERADO_PARA_VENTA";
  readonly recordedAt: Date;
}

export interface PlantPeriodClosureInputsDto {
  readonly openShiftIds: readonly string[]; // Si length > 0, RF-026 bloquea por RN-06
  readonly closedShifts: readonly ClosedShiftCircuitSummaryDto[];
  readonly thickenerClosingReadings: readonly ThickenerClosingReadingDto[];
  readonly producedConcentrateLots: readonly ProducedConcentrateLotSummaryDto[];
}

export interface PlantPeriodDataReaderPort {
  getPeriodClosureInputs(periodStart: Date, periodEnd: Date): Promise<PlantPeriodClosureInputsDto>;
}

// --- Hacia M4 (commercial): RF-032, RF-034 y RF-035 ---
export interface RecalculateLotTmsCommand {
  readonly productionLotId: string;
  readonly certifiedMoisturePct: DecimalString;
  readonly newCertificationStatus: "EN_CUARENTENA_COMERCIAL" | "LIBERADO_PARA_VENTA";
  readonly actor: ActorAuditRef;
}

export type RecalculateLotTmsResult =
  | {
      readonly ok: true;
      readonly productionLotId: string;
      readonly previousTms: DecimalString;
      readonly recalculatedTms: DecimalString;
      readonly warehouseNewBalanceTms: DecimalString;
    }
  | {
      readonly ok: false;
      readonly code:
        | "LOT_NOT_FOUND"
        | "LOT_ALREADY_RESERVED_OR_DISPATCHED"
        | "WAREHOUSE_CAPACITY_EXCEEDED"
        | "INVALID_MOISTURE";
      readonly message: string;
    };

export interface ReserveOrConsumeConcentrateCommand {
  readonly dispatchLotId: string;
  readonly allocations: ReadonlyArray<{
    readonly productionLotId: string;
    readonly tms: DecimalString;
  }>;
  readonly actor: ActorAuditRef;
}

export type WarehouseReservationResult =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly code: "LOT_NOT_RELEASED" | "INSUFFICIENT_AVAILABLE_TMS" | "LOT_NOT_FOUND";
      readonly message: string;
    };

export interface ConcentrateLotInventoryPort {
  listLotsPendingCertification(): Promise<readonly ProducedConcentrateLotSummaryDto[]>;
  listReleasedLotsWithAvailableBalance(): Promise<readonly ProducedConcentrateLotSummaryDto[]>;
  findProductionLotById(productionLotId: string): Promise<ProducedConcentrateLotSummaryDto | null>;
  /**
   * Invocado por M4 (RF-032) dentro de TransactionRunner al certificar humedad oficial.
   * Recalcula C_TMS desde C_TMH original y ajusta saldo de lote y almacén por delta.
   */
  recalculateLotTmsOnCertification(cmd: RecalculateLotTmsCommand): Promise<RecalculateLotTmsResult>;
  reserveConcentrateTms(cmd: ReserveOrConsumeConcentrateCommand): Promise<WarehouseReservationResult>;
  releaseReservedConcentrateTms(cmd: ReserveOrConsumeConcentrateCommand): Promise<WarehouseReservationResult>;
  /**
 * Descuenta definitivamente las TMS despachadas por lote origen y libera
 * automáticamente cualquier remanente reservado no despachado de esa orden (RF-035).
 */ 
  consumeReservedConcentrateOnDispatch(cmd: ReserveOrConsumeConcentrateCommand): Promise<WarehouseReservationResult>;
}



//Permisos RBAC (src/modules/identity/domain/permissions.ts): elimina commercial.dispatch.weigh de la tabla de Entrega 1 (en el RF-035 validado, el despacho lo confirma directamente COMMERCIAL_OFFICER con commercial.sales.manage)
