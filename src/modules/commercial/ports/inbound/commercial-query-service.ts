/**
 * Contrato público de lectura de Certificaciones Comerciales (S4 / RF-026 mensual, RF-032).
 *
 * Puerto inbound hoja (P4) consumido por S3 en el pre-cierre mensual.
 */
import type { DecimalString } from "@/shared/decimal/decimal";
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";
import type { PeriodRange } from "@/shared/time/period-range";

export interface CertifiedConcentrateAssayDto {
  readonly lotId: string;
  readonly lotCode: string;
  readonly certificateCode: string;
  readonly certifiedAt: Date;
  readonly outcome: "LIBERADO_PARA_VENTA" | "EN_CUARENTENA_COMERCIAL";
  readonly officialHumidityPct: DecimalString;
  readonly officialTms: DecimalString;
  readonly primaryElementSymbol: string;
  readonly certifiedGradePct: DecimalString;
}

export class CommercialQueryError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "CommercialQueryError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface CommercialQueryService {
  areAllPeriodConcentrateLotsCertified(range: PeriodRange): Promise<boolean>;
  getCertifiedConcentrateAssays(
    range: PeriodRange,
  ): Promise<ReadonlyArray<CertifiedConcentrateAssayDto>>;
}
