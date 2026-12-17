/**
 * DTOs públicos de aplicación para la política mínima de seguridad (E3.6).
 *
 * Trazabilidad: RF-006 / CU-006 (corte mínimo); DA-002, DA-006;
 * Issue #2 (E3.6 — D1, D3, C-02, C-03, C-04).
 *
 * No exponen secretos, `sessionId` ni la revisión interna de control optimista (C-04).
 */
import {
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";

export interface SecurityPolicyDto {
  readonly maxFailedAttempts: number;
  readonly lockoutDurationMinutes: number;
}

export interface UpdateSecurityPolicyResult {
  readonly policy: SecurityPolicyDto;
  readonly changed: boolean;
}

export function toSecurityPolicyDto(policy: LockoutPolicyConfig): SecurityPolicyDto {
  const validated = createLockoutPolicyConfig(policy);
  return Object.freeze({
    maxFailedAttempts: validated.maxFailedAttempts,
    lockoutDurationMinutes: validated.lockoutDurationMinutes,
  });
}

export function createUpdateSecurityPolicyResult(params: {
  readonly policy: LockoutPolicyConfig;
  readonly changed: boolean;
}): UpdateSecurityPolicyResult {
  const validated = createLockoutPolicyConfig(params.policy);
  const maxFailedAttempts = validated.maxFailedAttempts;
  const lockoutDurationMinutes = validated.lockoutDurationMinutes;
  const changed = Boolean(params.changed);

  return Object.freeze({
    get policy(): SecurityPolicyDto {
      return Object.freeze({
        maxFailedAttempts,
        lockoutDurationMinutes,
      });
    },
    changed,
  });
}
