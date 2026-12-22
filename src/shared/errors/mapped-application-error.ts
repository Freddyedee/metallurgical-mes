/**
 * Contrato estructural desacoplado para errores de aplicación mapeables a
 * respuestas seguras de Server Actions (Sprint 0 v2, WP-0.4; acuerdo técnico V1).
 *
 * Módulo puro en `src/shared/` sin dependencias de Next.js, React, Prisma ni
 * módulos de negocio (compatible con la regla R1 de `check-architecture.ts`).
 *
 * Cualquier módulo en `src/modules/<modulo>/application/` puede satisfacer
 * `MappedApplicationError` por tipado estructural (duck typing) sin importar
 * desde `src/app/`, o bien importar los tipos desde aquí y re-exportarlos en
 * la capa web.
 */
export const STANDARD_ACTION_ERROR_CODES = Object.freeze([
  "VALIDATION_ERROR",
  "BUSINESS_RULE_VIOLATION",
  "CONFLICT",
  "NOT_FOUND",
  "FORBIDDEN",
  "UNAUTHENTICATED",
  "INTERNAL_ERROR",
  "INDETERMINATE",
] as const);

export type StandardActionErrorCode = (typeof STANDARD_ACTION_ERROR_CODES)[number];

export function isStandardActionErrorCode(value: unknown): value is StandardActionErrorCode {
  return (
    typeof value === "string" &&
    (STANDARD_ACTION_ERROR_CODES as readonly string[]).includes(value)
  );
}

export interface MappedApplicationError {
  readonly code: StandardActionErrorCode;
  readonly message: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
}

function isValidFieldErrors(value: unknown): value is Readonly<Record<string, string>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    return false;
  }

  return Object.values(value).every((entry) => typeof entry === "string");
}

/**
 * Type guard defensivo para detectar errores que cumplen estructuralmente
 * `MappedApplicationError` antes de exponer su código o mensaje al cliente.
 */
export function isMappedApplicationError(error: unknown): error is MappedApplicationError {
  if (typeof error !== "object" || error === null || Array.isArray(error)) {
    return false;
  }

  const candidate = error as {
    readonly code?: unknown;
    readonly message?: unknown;
    readonly fieldErrors?: unknown;
  };

  if (!isStandardActionErrorCode(candidate.code)) {
    return false;
  }

  if (typeof candidate.message !== "string" || candidate.message.trim().length === 0) {
    return false;
  }

  if (candidate.fieldErrors !== undefined && !isValidFieldErrors(candidate.fieldErrors)) {
    return false;
  }

  return true;
}
