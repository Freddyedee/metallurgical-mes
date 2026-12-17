/**
 * Errores tipados y controlados de la capa de aplicación de Configuration (E3.6).
 *
 * Trazabilidad: IDENTITY_IMPLEMENTATION_PLAN.md §8.1;
 * Issue #2 (E3.6 — D5, D6, D8, D9, C-07).
 *
 * Distingue denegaciones de seguridad, entradas inválidas, conflictos optimistas
 * (`CONFLICT`) y fallos de dependencias (`DEPENDENCY_FAILURE`), diferenciando además
 * fallos confirmados sin mutación (`CONFIRMED_FAILURE`) respecto de resultados
 * transaccionales indeterminados (`INDETERMINATE`) sin exponer secretos ni detalles
 * internos de infraestructura (C-07).
 */
export type ConfigurationApplicationErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "INVALID_SECURITY_POLICY"
  | "CONFLICT"
  | "DEPENDENCY_FAILURE";

export type DependencyFailureOutcome = "CONFIRMED_FAILURE" | "INDETERMINATE";

export class ConfigurationApplicationError extends Error {
  readonly code: ConfigurationApplicationErrorCode;
  readonly field?: string;
  readonly outcome?: DependencyFailureOutcome;

  constructor(
    code: ConfigurationApplicationErrorCode,
    message: string,
    field?: string,
    outcome?: DependencyFailureOutcome,
  ) {
    super(message);
    this.name = "ConfigurationApplicationError";
    this.code = code;
    this.field = field;
    this.outcome = outcome;
  }
}
