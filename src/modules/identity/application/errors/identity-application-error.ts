/**
 * Errores tipados de la capa de aplicación de Identity.
 *
 * Trazabilidad: IDENTITY_IMPLEMENTATION_PLAN.md §8.1.
 * El mapeo a códigos HTTP y mensajes externos corresponde al adaptador de
 * entrada (E6), sin exponer detalles internos ni secretos.
 */
export type IdentityApplicationErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "INVALID_ROLE"
  | "DUPLICATE_IDENTIFIER"
  | "DUPLICATE_EMAIL"
  | "USER_NOT_FOUND";

export class IdentityApplicationError extends Error {
  readonly code: IdentityApplicationErrorCode;
  readonly field?: string;

  constructor(code: IdentityApplicationErrorCode, message: string, field?: string) {
    super(message);
    this.name = "IdentityApplicationError";
    this.code = code;
    this.field = field;
  }
}
