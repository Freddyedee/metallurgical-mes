/**
 * Contrato serializable y seguro de respuesta para Server Actions (E6-D11, E6-D27).
 *
 * Este módulo es apto para importación desde componentes cliente: no contiene
 * infraestructura, lógica de servidor ni detalles internos.
 *
 * WP-0.4 / acuerdo técnico V1: preserva verbatim los 14 códigos legados de M 0.1
 * y añade los códigos transversales estándar en `STANDARD_ACTION_ERROR_CODES`.
 */
import type { StandardActionErrorCode } from "@/shared/errors/mapped-application-error";

export {
  STANDARD_ACTION_ERROR_CODES,
  type StandardActionErrorCode,
} from "@/shared/errors/mapped-application-error";

type LegacyActionErrorCode =
  | "INVALID_INPUT"
  | "INVALID_CREDENTIALS"
  | "DUPLICATE_IDENTIFIER"
  | "DUPLICATE_EMAIL"
  | "USER_NOT_FOUND"
  | "LAST_ACTIVE_ADMIN"
  | "SELF_DEACTIVATION"
  | "SELF_SESSION_REVOCATION"
  | "INVALID_SECURITY_POLICY"
  | "DEPENDENCY_UNAVAILABLE";

export type ActionErrorCode = StandardActionErrorCode | LegacyActionErrorCode;

export type ActionFieldErrors = Readonly<Record<string, string>>;

export type ActionResult<T = undefined> =
  | { readonly status: "idle" }
  | { readonly status: "success"; readonly message: string; readonly data?: T }
  | {
      readonly status: "error";
      readonly code: ActionErrorCode;
      readonly message: string;
      readonly fieldErrors?: ActionFieldErrors;
    };

export const IDLE_ACTION_RESULT: ActionResult<never> = Object.freeze({ status: "idle" });

export function successActionResult<T = undefined>(message: string, data?: T): ActionResult<T> {
  if (data === undefined) {
    return { status: "success", message };
  }
  return { status: "success", message, data };
}

export function errorActionResult(
  code: ActionErrorCode,
  message: string,
  fieldErrors?: ActionFieldErrors,
): Extract<ActionResult<never>, { readonly status: "error" }> {
  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    return { status: "error", code, message, fieldErrors };
  }
  return { status: "error", code, message };
}
