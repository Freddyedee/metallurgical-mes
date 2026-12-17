/**
 * Puerto de salida de lectura para obtener la política vigente de bloqueo temporal.
 *
 * Trazabilidad: RF-002 / CU-002, corte mínimo RF-006; P-05 aprobado en E2-A;
 * DA-002, DA-005, DA-006; IDENTITY_ACCESS_DESIGN.md v0.3 §8.1 y §9;
 * IDENTITY_IMPLEMENTATION_PLAN.md §5.3 y §8.
 *
 * Declarado por Identity e implementado por el adaptador de Configuration.
 * Exclusivamente de lectura en Identity: SecurityPolicyWriter pertenece a Configuration.
 */
import type { LockoutPolicyConfig } from "../../domain/lockout-policy";

/**
 * Error contractual emitido por el adaptador de `SecurityPolicyReader` cuando no es
 * posible recuperar una política de seguridad íntegra y válida (DA-002, D6, C-06).
 */
export class SecurityPolicyUnavailableError extends Error {
  constructor(message = "La política de seguridad vigente no está disponible") {
    super(message);
    this.name = "SecurityPolicyUnavailableError";
  }
}

export interface SecurityPolicyReader {
  getLockoutPolicy(): Promise<LockoutPolicyConfig>;
}
