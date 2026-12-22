/**
 * Contrato público de consulta del estado de certificación de balance (S3 / RF-030, RF-032).
 *
 * Puerto inbound hoja (P4) consumido por S4 para decidir si RF-032 recalcula `C_TMS`
 * en `operations` o preserva intacto el balance ya sellado (`BALANCE_CERTIFICADO`).
 */
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

export class BalanceStatusQueryError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "BalanceStatusQueryError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface BalanceStatusQueryService {
  /**
   * Indica si el balance del día de producción (`YYYY-MM-DD`) y circuito dados
   * se encuentra en estado inmutable `BALANCE_CERTIFICADO` (RF-030).
   */
  isPeriodBalanceCertified(productionDate: string, circuitId: string): Promise<boolean>;
}
