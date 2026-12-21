import type { CircuitProductModel, DecimalString } from "./common.types";

export interface ShiftWindowDefinitionDto {
  readonly code: string; // e.g., "DAY_12H", "NIGHT_12H"
  readonly label: string;
  readonly startTime: string; // "HH:mm" (24h)
  readonly endTime: string; // "HH:mm" (24h)
  readonly durationHours: number;
}

export interface InstrumentalStdDevDto {
  readonly streamKey: string; // e.g., "F_TMS", "C1_TMS", "C2_TMS", "DELTA_I_TMS", "GRADE_f_Cu", "GRADE_c1_Cu", "GRADE_t_Cu"
  readonly stdDev: DecimalString; // > 0
}

/**
 * Parámetros operativos y metalúrgico-contables de RF-006 (autoridad: OPERATIONS_MANAGER).
 * Nota: No incluye banderas técnicas de contingencia (eliminadas en auditoría).
 */
export interface OperationalConfigSnapshotDto {
  readonly revision: number;
  readonly shiftSchedule: readonly ShiftWindowDefinitionDto[];
  readonly biHourlyIntervalMinutes: number; // Base: 120
  readonly dailyMetallurgicalCutoffTime: string; // "HH:mm", e.g., "07:00"
  readonly circuitProductModel: CircuitProductModel;
  readonly unexplainedLossThresholdPct: DecimalString; // Base: "2.00"
  readonly irregularTareTolerancePct: DecimalString; // EXC-02
  readonly gradeDiscrepancyTolerancePct: DecimalString; // EXC-06
  readonly defaultConcentrateMaxMoisturePct: DecimalString; // EXC-20 base: "9.00"
  readonly instrumentalStdDevs: readonly InstrumentalStdDevDto[];
}

export interface N8nWebhookConfigDto {
  readonly enabled: boolean;
  readonly criticalAlertWebhookUrl: string | null;
  readonly shiftClosedWebhookUrl: string | null;
  readonly balanceEventWebhookUrl: string | null;
  readonly recipients: readonly string[];
}

export interface OperationalConfigReaderPort {
  getOperationalConfig(): Promise<OperationalConfigSnapshotDto>;
  getN8nWebhookConfig(): Promise<N8nWebhookConfigDto>;
}