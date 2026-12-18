/**
 * Puerto de salida hacia el módulo Audit (bitácora centralizada RF-007).
 *
 * Trazabilidad: RF-007 (I-16); DA-002, DA-004, DA-006;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §8.1, §9, §10;
 * IDENTITY_IMPLEMENTATION_PLAN.md §8, §10.
 *
 * Contrato append-only de escritura: Identity nunca mantiene una bitácora
 * paralela ni expone secretos en los valores registrados.
 */
import type { RoleCode } from "../../domain/role";

export type AuditCategory = "SECURITY_AND_ACCESS";

export type IdentityAuditAction =
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_ROLE_CHANGED"
  | "USER_DEACTIVATED"
  | "USER_SESSIONS_REVOKED"
  | "LOGIN_FAILED"
  | "ACCOUNT_LOCKED"
  | "ACCOUNT_UNLOCKED"
  | "ACCESS_DENIED";

export interface AuditEvent {
  readonly occurredAt: Date;
  readonly actorId: string | null;
  readonly actorRole: RoleCode | null;
  readonly category: AuditCategory;
  readonly module: "identity";
  readonly action: IdentityAuditAction;
  readonly targetId: string | null;
  readonly previousValue: Readonly<Record<string, unknown>> | null;
  readonly newValue: Readonly<Record<string, unknown>> | null;
}

export interface AuditWriter {
  write(event: AuditEvent): Promise<void>;
}
