/**
 * Puerto de salida para consulta y persistencia del estado de bloqueo temporal por cuenta.
 *
 * Trazabilidad: RF-002 / CU-002; P-05 y P-06 aprobados en E2-A;
 * DA-005, DA-006; IDENTITY_ACCESS_DESIGN.md v0.3 §6 y §9;
 * IDENTITY_IMPLEMENTATION_PLAN.md §8 y §9.
 *
 * Independiente de UserRepository, sin dependencias de infraestructura y sin
 * operación de borrado físico. La atomicidad del contador bajo concurrencia
 * corresponde al adaptador de almacenamiento (E5).
 */
import type { LockoutState } from "../../../domain/lockout-policy";

export interface LockoutStateRepository {
  findByUserId(userId: string): Promise<LockoutState | null>;
  save(userId: string, state: LockoutState): Promise<void>;
}
