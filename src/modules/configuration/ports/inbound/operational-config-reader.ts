/**
 * Contrato público de lectura de Parámetros Operativos versionados (M 0.3 / RF-006 / D-06).
 *
 * Puerto inbound consumido por S1–S4. Resuelve la revisión vigente a la fecha
 * `asOf` (`effectiveFrom <= asOf`, ordenada por `effectiveFrom DESC, revision DESC`).
 * Nota: `plantContingencyMode` fue eliminado del esquema y NO forma parte de este contrato.
 */
import type { DecimalString } from "@/shared/decimal/decimal";
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

export type SigmaKindDto = "ABSOLUTO" | "RELATIVO_PCT";

export interface ShiftDefinitionDto {
  readonly id: string;
  readonly sequence: number;
  readonly name: string;
  readonly startTime: string;
  readonly durationMinutes: number;
}

export interface ImpurityThresholdDto {
  readonly id: string;
  readonly elementSymbol: string;
  readonly thresholdValue: DecimalString;
}

export interface InstrumentSigmaDto {
  readonly id: string;
  readonly variableKey: string;
  readonly sigma: DecimalString;
  readonly kind: SigmaKindDto;
}

export interface OperationalParametersDto {
  readonly id: string;
  readonly revision: number;
  readonly effectiveFrom: Date;
  readonly plantTimeZone: string;
  readonly bihoraryPeriodMinutes: number;
  readonly dailyCutTime: string;
  readonly unexplainedLossThresholdPct: DecimalString;
  readonly tareTolerancePct: DecimalString;
  readonly gradeDiscrepancyTolerancePct: DecimalString;
  readonly underflowAssayMaxAgeHours: number;
  readonly commercialMoistureLimitPct: DecimalString;
  readonly reason: string;
  readonly createdByUserId: string | null;
  readonly createdAt: Date;
  readonly shifts: ReadonlyArray<ShiftDefinitionDto>;
  readonly impurityThresholds: ReadonlyArray<ImpurityThresholdDto>;
  readonly instrumentSigmas: ReadonlyArray<InstrumentSigmaDto>;
}

export class OperationalConfigReaderError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "OperationalConfigReaderError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface OperationalConfigReader {
  getOperationalParameters(asOf?: Date): Promise<OperationalParametersDto>;
}
