/**
 * Puerto de salida de lectura de la política vigente de seguridad dentro de Configuration,
 * incluyendo su revisión opaca para control optimista de concurrencia.
 *
 * Trazabilidad: RF-006 / CU-006 (corte mínimo), RF-002 / CU-002;
 * DA-002, DA-004, DA-005, DA-006; IDENTITY_ACCESS_DESIGN.md v0.3 §8.1;
 * Issue #2 (E3.6 — D1, D6, D7, C-02, C-03, C-04).
 *
 * Este contrato no depende de DTOs internos de `configuration/application` (C-03).
 * La revisión permanece interna a los contratos de almacenamiento; no se expone en
 * `LockoutPolicyConfig` ni en los DTOs públicos de aplicación (C-04).
 */
import {
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";

/** Identificador canónico del recurso de política de bloqueo para autorización y auditoría (C-03). */
export const SECURITY_POLICY_TARGET_ID = "security.lockout_policy" as const;

export interface SecurityPolicySnapshot {
  readonly policy: LockoutPolicyConfig;
  readonly revision: string;
}

/**
 * Construye una instantánea inmutable validando la política mediante el validador
 * canónico de Identity y aislando todas las referencias mutables (C-02, C-04).
 */
export function createSecurityPolicySnapshot(input: {
  readonly policy: unknown;
  readonly revision: unknown;
}): SecurityPolicySnapshot {
  if (typeof input !== "object" || input === null) {
    throw new TypeError("La instantánea de política de seguridad es obligatoria");
  }

  if (typeof input.revision !== "string" || input.revision.trim().length === 0) {
    throw new TypeError("La revisión de la política de seguridad debe ser una cadena no vacía");
  }

  const validatedPolicy = createLockoutPolicyConfig(
    input.policy as { maxFailedAttempts: unknown; lockoutDurationMinutes: unknown },
  );
  const maxFailedAttempts = validatedPolicy.maxFailedAttempts;
  const lockoutDurationMinutes = validatedPolicy.lockoutDurationMinutes;
  const revision = input.revision;

  return Object.freeze({
    get policy(): LockoutPolicyConfig {
      return Object.freeze({
        maxFailedAttempts,
        lockoutDurationMinutes,
      });
    },
    revision,
  });
}

export function areSecurityPoliciesEqual(
  left: LockoutPolicyConfig,
  right: LockoutPolicyConfig,
): boolean {
  return (
    left.maxFailedAttempts === right.maxFailedAttempts &&
    left.lockoutDurationMinutes === right.lockoutDurationMinutes
  );
}

export interface ConfigurationSecurityPolicyReader {
  readCurrent(): Promise<SecurityPolicySnapshot>;
}
