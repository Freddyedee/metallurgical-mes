import type { ActorAuditRef, DecimalString, ElementGradeValue } from "./common.types";

export type SupplyContractStatus = "VIGENTE" | "SUSPENDIDO" | "CERRADO" | "VENCIDO";

export interface SupplyContractQualitySpecDto {
  readonly mineralTypeId: string;
  readonly maxMoisturePct: DecimalString;
  readonly expectedHeadGrades: readonly ElementGradeValue[];
  readonly impurityThresholds: readonly ElementGradeValue[];
}

export interface SupplyContractForReceptionDto {
  readonly id: string;
  readonly code: string;
  readonly mineId: string;
  readonly status: SupplyContractStatus;
  readonly validFrom: Date;
  readonly validUntil: Date;
  readonly contractedQuotaTms: DecimalString;
  readonly accumulatedTms: DecimalString;
  readonly remainingQuotaTms: DecimalString;
  readonly authorizedMineralTypeIds: readonly string[];
  readonly qualitySpecs: readonly SupplyContractQualitySpecDto[];
}

export interface AccumulateSupplyContractTmsCommand {
  readonly contractId: string;
  readonly receptionLotId: string;
  readonly deltaTms: DecimalString;
  readonly actor: ActorAuditRef;
}

export interface AccumulateSupplyContractTmsResult {
  readonly contractId: string;
  readonly newAccumulatedTms: DecimalString;
  readonly newRemainingQuotaTms: DecimalString;
  readonly newStatus: SupplyContractStatus; // Pasa automáticamente a CERRADO si saldo llega a 0 TMS
  readonly quotaReachedWarning: boolean;
}

/**
 * Puerto expuesto por M4 (commercial) hacia M1 (reception) conforme a DA-004 (RF-008).
 */
export interface SupplyContractPort {
  findContractForReception(contractId: string): Promise<SupplyContractForReceptionDto | null>;
  listActiveContractsByMine(mineId: string, atDate: Date): Promise<readonly SupplyContractForReceptionDto[]>;
  /**
   * Debe ejecutarse dentro del TransactionRunner compartido al certificar un lote en RF-012.
   */
  accumulateDeliveredTms(cmd: AccumulateSupplyContractTmsCommand): Promise<AccumulateSupplyContractTmsResult>;
}

// --- Lectura opcional de leyes comerciales certificadas (RF-032) hacia M3 (RF-026) ---
export interface CertifiedConcentrateLotGradesDto {
  readonly productionLotId: string;
  readonly certificateCode: string;
  readonly certifiedMoisturePct: DecimalString;
  readonly certifiedTms: DecimalString;
  readonly grades: readonly ElementGradeValue[];
}

export interface CertifiedConcentrateGradeReaderPort {
  findCertifiedGradesByProductionLotIds(
    productionLotIds: readonly string[],
  ): Promise<ReadonlyMap<string, CertifiedConcentrateLotGradesDto>>;
}