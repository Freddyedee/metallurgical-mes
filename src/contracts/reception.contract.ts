import type { ActorAuditRef, DecimalString, ElementGradeValue, ProcessingRoute } from "./common.types";

export interface BlendingOrderItemDto {
  readonly stockpileId: string;
  readonly stockpileCode: string;
  readonly proportionPct: DecimalString; // La suma de items = "100.00"
  readonly plannedTms: DecimalString;
}

export interface ActiveBlendingOrderDto {
  readonly id: string;
  readonly code: string;
  readonly processingRoute: ProcessingRoute;
  readonly issuedAt: Date;
  readonly projectedHumidityPct: DecimalString;
  readonly projectedHeadGrades: readonly ElementGradeValue[];
  readonly hasHighImpurityWarning: boolean;
  readonly items: readonly BlendingOrderItemDto[];
}

export interface ApplyMillFeedDeltaCommand {
  readonly blendingOrderId: string;
  readonly shiftId: string;
  readonly biHourlyReadingId: string;
  readonly previousFeedTms: DecimalString; // "0.00" en captura inicial; valor previo al editar en turno ABIERTO
  readonly newFeedTms: DecimalString;
  readonly actor: ActorAuditRef;
}

export interface StockpileConsumptionBreakdownDto {
  readonly stockpileId: string;
  readonly deltaTmsApplied: DecimalString;
  readonly remainingBalanceTms: DecimalString;
}

export type ApplyMillFeedDeltaResult =
  | {
      readonly ok: true;
      readonly breakdown: readonly StockpileConsumptionBreakdownDto[];
    }
  | {
      readonly ok: false;
      readonly code: "INSUFFICIENT_STOCKPILE_BALANCE" | "BLENDING_ORDER_NOT_FOUND";
      readonly insufficientStockpileIds?: readonly string[];
      readonly message: string;
    };

/**
 * Puerto expuesto por M1 (reception) hacia M2 (plant) para RF-019 y RF-020.
 */
export interface BlendingAndStockpilePort {
  findActiveBlendingOrderByRoute(route: ProcessingRoute): Promise<ActiveBlendingOrderDto | null>;
  findBlendingOrderById(blendingOrderId: string): Promise<ActiveBlendingOrderDto | null>;
  /**
   * Descuenta o revierte atómicamente por delta proporcional sobre los stockpiles origen.
   * Participa en el TransactionRunner compartido de RF-020.
   */
  applyMillFeedDelta(cmd: ApplyMillFeedDeltaCommand): Promise<ApplyMillFeedDeltaResult>;
}