import type { DecimalString } from "./common.types";

export type NotificationEventPayload =
  | {
      readonly type: "CRITICAL_PLANT_ALERT";
      readonly occurredAt: string; // ISO-8601
      readonly alertId: string;
      readonly shiftId: string;
      readonly circuitCode: string;
      readonly exceptionCode: "EXC-09" | "EXC-10" | "EXC-11" | "EXC-13" | "EXC-14";
      readonly variableName: string;
      readonly measuredValue: DecimalString;
      readonly breachedLimit: DecimalString;
      readonly deviation: DecimalString;
    }
  | {
      readonly type: "SHIFT_CLOSED";
      readonly occurredAt: string;
      readonly shiftId: string;
      readonly circuitCode: string;
      readonly totalFeedTms: DecimalString;
      readonly totalConcentrateTms: DecimalString;
      readonly availabilityPct: DecimalString;
    }
  | {
      readonly type: "BALANCE_CRITICAL_IMBALANCE_EXC17";
      readonly occurredAt: string;
      readonly balanceId: string;
      readonly periodType: "DAILY" | "MONTHLY";
      readonly periodLabel: string;
      readonly affectedElements: ReadonlyArray<{
        readonly elementCode: string;
        readonly classification: "PERDIDA_NO_EXPLICADA" | "SOBRECIERRE_APARENTE" | "ERROR_SISTEMATICO_INSTRUMENTAL";
        readonly rawImbalancePct: DecimalString;
      }>;
    }
  | {
    readonly type: "COMMERCIAL_QUARANTINE_EXC20";
    readonly occurredAt: string; // ISO-8601
    readonly productionLotId: string;
    readonly lotCode: string;
    readonly certifiedMoisturePct: DecimalString;
    readonly maxAllowedMoisturePct: DecimalString;
    readonly reason: string;
    }
  | {
      readonly type: "BALANCE_CERTIFIED";
      readonly occurredAt: string;
      readonly balanceId: string;
      readonly actCode: string; // BAL-MET-YYYYMMDD o BAL-MET-YYYYMM
      readonly approvalType: "ORDINARIA" | "EXCEPCIONAL_EXC17";
    };

export interface NotificationDispatchResult {
  readonly delivered: boolean;
  readonly statusCode: number | null;
  readonly errorMessage: string | null;
}

/**
 * Puerto de notificación externa hacia n8n (RF-039).
 * Un fallo de red hacia n8n NO revierte transacciones de negocio (EXC-33),
 * pero registra el estado de fallo para visibilidad de SYSTEM_ADMIN.
 */
export interface NotificationDispatcherPort {
  dispatch(event: NotificationEventPayload): Promise<NotificationDispatchResult>;
}