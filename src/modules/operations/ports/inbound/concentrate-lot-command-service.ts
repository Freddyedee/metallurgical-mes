/**
 * Contrato público de escritura cruzada sobre lotes de concentrado (S4 -> S2).
 *
 * Trazabilidad: RF-032, RF-035; D-05; P1, P3, P5.
 *
 * Ambos métodos:
 * - Se ejecutan dentro de la transacción activa del llamador (`AsyncLocalStorage`).
 * - NO re-autorizan (el caso de uso llamador en `commercial` ya autorizó con `commercial.*`).
 * - Auditan bajo `module: "operations"` y `category: "OPERATIONAL_AND_METALLURGICAL"`
 *   vía `AuditWriter` con el `actor` y `authorizationRef` recibidos.
 */
import type { VerifiedActor } from "@/modules/identity/ports/inbound/authorization-service";
import type { DecimalString } from "@/shared/decimal/decimal";
import type {
  MappedApplicationError,
  StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

export type CommercialCertificationOutcome =
  | "LIBERADO_PARA_VENTA"
  | "EN_CUARENTENA_COMERCIAL";

export interface ApplyCommercialCertificationInput {
  readonly lotId: string;
  readonly outcome: CommercialCertificationOutcome;
  readonly officialHumidityPct: DecimalString;
  readonly certificateCode: string;
  readonly recalculateTms: boolean;
  readonly actor: VerifiedActor;
  readonly authorizationRef?: string;
}

export interface ApplyCommercialCertificationResult {
  readonly officialTms: DecimalString;
}

export interface DispatchExitAllocation {
  readonly lotId: string;
  readonly tmsDispatched: DecimalString;
}

export interface RegisterDispatchExitInput {
  readonly dispatchCode: string;
  readonly allocations: ReadonlyArray<DispatchExitAllocation>;
  readonly actor: VerifiedActor;
  readonly authorizationRef?: string;
}

export class ConcentrateLotCommandError extends Error implements MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly fieldErrors?: Readonly<Record<string, string>>;

  constructor(
    code: StandardActionErrorCode,
    message: string,
    fieldErrors?: Readonly<Record<string, string>>,
  ) {
    super(message);
    this.name = "ConcentrateLotCommandError";
    this.code = code;
    if (fieldErrors !== undefined) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export interface ConcentrateLotCommandService {
  /**
   * RF-032: S4 informa el resultado de la certificación comercial.
   * `operations` actualiza el estado del lote y, si `recalculateTms` es `true`
   * (el balance del período sigue abierto), recalcula `C_TMS` con la humedad
   * oficial y registra un movimiento `AJUSTE` en el libro append-only del almacén.
   */
  applyCommercialCertification(
    input: ApplyCommercialCertificationInput,
  ): Promise<ApplyCommercialCertificationResult>;

  /**
   * RF-035: descuento definitivo en el libro append-only (`SALIDA`);
   * valida atómicamente que no existan saldos negativos.
   */
  registerDispatchExit(input: RegisterDispatchExitInput): Promise<void>;
}
