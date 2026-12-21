/**
 * Puerto transversal de escritura en la bitácora centralizada de auditoría (RF-007).
 *
 * Trazabilidad: RF-007 (I-16); DA-002, DA-003, DA-004, DA-006; WP-0.2; V3.
 *
 * Contrato append-only independiente de infraestructura: cualquier módulo del MES
 * invoca este puerto para dejar evidencia inmutable en `audit.audit_log` dentro de
 * la transacción activa del caso de uso (o de forma directa cuando no existe transacción).
 * El catálogo de acciones (`action`) pertenece a cada módulo emisor.
 */
import type { RoleCode } from "@/modules/identity/ports/inbound/authorization-service";
import type { JsonValue } from "@/shared/json/json-value";

export const AUDIT_CATEGORIES = Object.freeze([
  "SECURITY_AND_ACCESS",
  "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
  "OPERATIONAL_AND_METALLURGICAL",
  "COMMERCIAL_AND_STRATEGIC_EXCEPTIONS",
] as const);

export type AuditCategory = (typeof AUDIT_CATEGORIES)[number];

export function isAuditCategory(value: unknown): value is AuditCategory {
  return typeof value === "string" && (AUDIT_CATEGORIES as readonly string[]).includes(value);
}

export const AUDIT_MODULES = Object.freeze([
  "identity",
  "configuration",
  "master_data",
  "reception",
  "operations",
  "balance",
  "commercial",
  "integration",
] as const);

export type AuditModule = (typeof AUDIT_MODULES)[number];

export function isAuditModule(value: unknown): value is AuditModule {
  return typeof value === "string" && (AUDIT_MODULES as readonly string[]).includes(value);
}

export interface AuditEvent {
  readonly occurredAt: Date;
  readonly actorId: string | null;
  readonly actorRole: RoleCode | null;
  readonly category: AuditCategory;
  readonly module: AuditModule;
  readonly action: string;
  readonly targetId: string | null;
  readonly previousValue?: JsonValue | null;
  readonly newValue?: JsonValue | null;
  readonly reason?: string | null;
  readonly authorizationRef?: string | null;
}

export interface AuditWriter {
  write(event: AuditEvent): Promise<void>;
}
