import type { UserDomainError } from "../../domain/user";
import type { DuplicateUserError } from "../../ports/outbound/repositories/user-repository";

/**
 * Errores tipados de la capa de aplicación de Identity.
 *
 * Trazabilidad: IDENTITY_IMPLEMENTATION_PLAN.md §8.1.
 * El mapeo a códigos HTTP y mensajes externos corresponde al adaptador de
 * entrada (E6), sin exponer detalles internos ni secretos.
 */
export type IdentityApplicationErrorCode =
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "INVALID_ROLE"
  | "DUPLICATE_IDENTIFIER"
  | "DUPLICATE_EMAIL"
  | "USER_NOT_FOUND"
  | "LAST_ACTIVE_ADMIN"
  | "SELF_DEACTIVATION"
  | "SELF_SESSION_REVOCATION"
  | "DEPENDENCY_FAILURE";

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

export function mapUserDomainError(error: UserDomainError): IdentityApplicationError {
  return new IdentityApplicationError(error.code, error.message, error.field);
}

export function mapDuplicateUserError(error: DuplicateUserError): IdentityApplicationError {
  if (error.field === "loginIdentifier") {
    return new IdentityApplicationError("DUPLICATE_IDENTIFIER", "El identificador de acceso ya existe", "loginIdentifier");
  }
  return new IdentityApplicationError("DUPLICATE_EMAIL", "El correo electrónico ya existe", "email");
}
