/**
 * Mapeador de errores de aplicación e infraestructura a respuestas seguras
 * para Server Actions (E6-D11, E6-D27).
 *
 * Nunca expone excepciones internas, trazas SQL, tokens ni detalles de BD.
 */
import {
  errorActionResult,
  type ActionResult,
} from "@/app/_shared/action-result";
import { isMappedApplicationError } from "@/app/_shared/mapped-application-error";
import { ConfigurationApplicationError } from "@/modules/configuration/application/errors/configuration-application-error";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";

export const UNIFORM_INVALID_CREDENTIALS_MESSAGE =
  "Credenciales inválidas o acceso no disponible.";
export const DEPENDENCY_UNAVAILABLE_MESSAGE =
  "El servicio no está disponible en este momento. Intenta nuevamente más tarde.";
export const INTERNAL_ERROR_MESSAGE =
  "Ocurrió un error interno inesperado. Intenta nuevamente más tarde.";

/**
 * Detecta señales internas de navegación de Next.js (`redirect`, `notFound`)
 * para no capturarlas como errores de negocio (E6-D09 paso 6).
 */
export function isNextNavigationError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return false;
  }
  const digest = (error as { readonly digest?: unknown }).digest;
  if (typeof digest !== "string") {
    return false;
  }
  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")
  );
}

export function mapActionError(
  error: unknown,
): Extract<ActionResult<never>, { readonly status: "error" }> {
  if (isNextNavigationError(error)) {
    throw error;
  }

  if (error instanceof IdentityApplicationError) {
    switch (error.code) {
      case "INVALID_CREDENTIALS":
        return errorActionResult("INVALID_CREDENTIALS", UNIFORM_INVALID_CREDENTIALS_MESSAGE);
      case "UNAUTHENTICATED":
        return errorActionResult(
          "UNAUTHENTICATED",
          "Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.",
        );
      case "FORBIDDEN":
        return errorActionResult("FORBIDDEN", "No tienes permisos para realizar esta operación.");
      case "INVALID_INPUT":
      case "INVALID_ROLE": {
        const fieldErrors = error.field ? { [error.field]: error.message } : undefined;
        return errorActionResult("INVALID_INPUT", error.message, fieldErrors);
      }
      case "DUPLICATE_IDENTIFIER":
        return errorActionResult(
          "DUPLICATE_IDENTIFIER",
          "El identificador de acceso ya está registrado.",
          { loginIdentifier: "El identificador de acceso ya está registrado." },
        );
      case "DUPLICATE_EMAIL":
        return errorActionResult(
          "DUPLICATE_EMAIL",
          "El correo electrónico ya está registrado.",
          { email: "El correo electrónico ya está registrado." },
        );
      case "USER_NOT_FOUND":
        return errorActionResult("USER_NOT_FOUND", "La cuenta solicitada no fue encontrada.");
      case "LAST_ACTIVE_ADMIN":
        return errorActionResult(
          "LAST_ACTIVE_ADMIN",
          "No es posible completar la operación porque dejaría al sistema sin un Administrador del Sistema activo.",
        );
      case "SELF_DEACTIVATION":
        return errorActionResult(
          "SELF_DEACTIVATION",
          "No puedes desactivar tu propia cuenta.",
        );
      case "SELF_SESSION_REVOCATION":
        return errorActionResult(
          "SELF_SESSION_REVOCATION",
          "No puedes revocar tus propias sesiones desde administración; utiliza Cerrar sesión.",
        );
      case "DEPENDENCY_FAILURE":
        return errorActionResult("DEPENDENCY_UNAVAILABLE", DEPENDENCY_UNAVAILABLE_MESSAGE);
    }
  }

  if (error instanceof ConfigurationApplicationError) {
    switch (error.code) {
      case "UNAUTHENTICATED":
        return errorActionResult(
          "UNAUTHENTICATED",
          "Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.",
        );
      case "FORBIDDEN":
        return errorActionResult(
          "FORBIDDEN",
          "No tienes permisos para consultar o modificar la política de seguridad.",
        );
      case "INVALID_INPUT":
      case "INVALID_SECURITY_POLICY": {
        const fieldErrors = error.field ? { [error.field]: error.message } : undefined;
        return errorActionResult(error.code, error.message, fieldErrors);
      }
      case "CONFLICT":
        return errorActionResult(
          "CONFLICT",
          "La política de seguridad fue modificada concurrentemente. Revisa los valores vigentes antes de reintentar.",
        );
      case "DEPENDENCY_FAILURE":
        if (error.outcome === "INDETERMINATE") {
          return errorActionResult(
            "INDETERMINATE",
            "No fue posible confirmar si el cambio se guardó. Consulta el estado vigente antes de reintentar.",
          );
        }
        return errorActionResult(
          "DEPENDENCY_UNAVAILABLE",
          "No se pudo completar la operación por indisponibilidad del servicio.",
        );
    }
  }

  if (isMappedApplicationError(error)) {
    return errorActionResult(error.code, error.message, error.fieldErrors);
  }

  return errorActionResult("INTERNAL_ERROR", INTERNAL_ERROR_MESSAGE);
}
