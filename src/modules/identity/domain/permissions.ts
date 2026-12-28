/**
 * Política RBAC fija del módulo Identity.
 *
 * Trazabilidad: RF-001 / CU-001, RF-002 / CU-002, corte mínimo RF-006;
 * DA-005, DA-006, DA-007, DA-008; IDENTITY_ACCESS_DESIGN.md v0.3 §3;
 * IDENTITY_IMPLEMENTATION_PLAN.md §4.3; reglas I-04, I-05, I-12, I-15, I-17.
 * Sprint 0 v2, WP-0.3 y Anexo B (46 permisos nuevos, RF-003 a RF-039);
 * docs/management/sprint-0-verification.md V6 y acuerdo técnico 5.
 *
 * - Catálogo cerrado de permisos y matriz inmutable definidos en código.
 * - Protocolo posterior al congelamiento (WP-0.3): solo se añaden códigos;
 *   nunca se renombra ni se cambia el significado de un código existente.
 * - Sin herencia jerárquica (RN-32): cada rol recibe una lista explícita.
 * - Las filas `*.records.view`, `*.view` del Anexo B son propuestas a validar
 *   con negocio. El alcance de auditoría (RF-007) y de reportes (RF-038) se
 *   aplica en el caso de uso de consulta, no en esta matriz.
 * - Denegación por defecto ante rol, permiso, estado o actor desconocidos.
 * - `identity.users.activate` no forma parte de E2 (P-04 pendiente).
 * - No existe `identity.roles.read`: el catálogo de roles se usa directamente
 *   mediante `ROLE_CODES` dentro de los flujos autorizados.
 *
 * Alcance de la evaluación de dominio: rol, estado administrativo y permiso.
 * La validez de la sesión, el origen confiable del contexto y las reglas sobre
 * la cuenta destino (sesión propia, "otro usuario", anti-lockout) se coordinan
 * en la capa de aplicación (E3).
 *
 * Dominio puro: sin dependencias de infraestructura (DA-005).
 */
import { isRoleCode, type RoleCode } from "./role";
import type { UserStatus } from "./user";

export const PERMISSIONS = Object.freeze([
  // M 0.1 — once códigos legados (V6): no renombrar ni reutilizar.
  "identity.users.list",
  "identity.users.read",
  "identity.users.create",
  "identity.users.update",
  "identity.users.changeRole",
  "identity.users.deactivate",
  "identity.users.unlock",
  "identity.users.revokeSessions",
  "security.policy.read",
  "security.policy.update",
  "session.logout",

  // WP-0.3 / Anexo B — Maestros (RF-003 a RF-005).
  "master_data.suppliers_fleet.manage",
  "master_data.chemistry.manage",
  "master_data.infrastructure.manage",
  "master_data.catalog.view",
  // Parámetros operativos (RF-006).
  "configuration.operational_params.manage",
  "configuration.operational_params.view",
  // Integración y contingencia (RF-006, RF-039).
  "integration.webhooks.manage",
  "integration.events.view",
  "integration.events.resend",
  // Auditoría segregada (RF-007).
  "audit.logs.view_all",
  "audit.logs.view_security_master",
  "audit.logs.view_operations",
  "audit.logs.export",
  // S1 — Recepción, laboratorio de entrada y stockpiles (RF-008 a RF-017).
  "reception.contracts.manage",
  "reception.weighing.register",
  "reception.lab.certify",
  "reception.stockpiles.stack",
  "reception.blending.manage",
  "reception.feed.record",
  "reception.blending.override",
  "reception.records.view",
  // S2 — Operación de planta (RF-018 a RF-024).
  "operations.recipes.manage",
  "operations.shifts.manage",
  "operations.shifts.close_supplementary",
  "operations.bihorary.record",
  "operations.concentrate.record",
  "operations.records.adjust",
  "operations.quality.certify",
  "operations.quality.request_reassay",
  "operations.alerts.manage",
  "operations.records.view",
  // S3 — Balance y reconciliación (RF-025 a RF-030).
  "balance.holdup.certify",
  "balance.preclose.execute",
  "balance.calculate.execute",
  "balance.reconcile.execute",
  "balance.investigation.manage",
  "balance.approve.decide",
  "balance.records.view",
  // S4 — Comercial (RF-032 a RF-036).
  "commercial.quality.certify",
  "commercial.contracts.manage",
  "commercial.blending.manage",
  "commercial.dispatch.confirm",
  "commercial.valuation.emit",
  "commercial.records.view",
  // Reportes (RF-038).
  "reports.kpi.view",
  "reports.export",
] as const);

export type Permission = (typeof PERMISSIONS)[number];

/**
 * Validación en tiempo de ejecución de un permiso del catálogo aprobado.
 * Los tipos de TypeScript no protegen las entradas no confiables.
 */
export function isPermission(value: unknown): value is Permission {
  return typeof value === "string" && (PERMISSIONS as readonly string[]).includes(value);
}

function grant<const T extends readonly Permission[]>(permissions: T): Readonly<T> {
  return Object.freeze(permissions);
}

/**
 * Matriz rol → permisos (Anexo B; mapeo ACT-xx → RoleCode según V6).
 *
 * - Solo `SYSTEM_ADMIN` (ACT-09) recibe capacidades administrativas de
 *   identidad y configuración de seguridad. Su lista es explícita (acuerdo V6):
 *   no recibe permisos transaccionales ni de aprobación de negocio (RF-001, I-05).
 * - Los ocho roles pueden cerrar su propia sesión.
 * - Ninguna lista se deriva de otra (RN-32).
 *
 * `satisfies` garantiza en compilación que cada rol oficial tenga entrada y que
 * solo se asignen permisos del catálogo aprobado.
 */
export const ROLE_PERMISSIONS = Object.freeze({
  // ACT-09
  SYSTEM_ADMIN: grant([
    "identity.users.list",
    "identity.users.read",
    "identity.users.create",
    "identity.users.update",
    "identity.users.changeRole",
    "identity.users.deactivate",
    "identity.users.unlock",
    "identity.users.revokeSessions",
    "security.policy.read",
    "security.policy.update",
    "session.logout",
    "master_data.suppliers_fleet.manage",
    "master_data.chemistry.manage",
    "master_data.infrastructure.manage",
    "master_data.catalog.view",
    "configuration.operational_params.view",
    "integration.webhooks.manage",
    "integration.events.view",
    "integration.events.resend",
    "audit.logs.view_security_master",
    "audit.logs.export",
  ]),
  // ACT-07
  OPERATIONS_MANAGER: grant([
    "session.logout",
    "master_data.catalog.view",
    "configuration.operational_params.manage",
    "configuration.operational_params.view",
    "integration.events.view",
    "audit.logs.view_all",
    "audit.logs.export",
    "reception.blending.override",
    "reception.records.view",
    "operations.records.view",
    "balance.approve.decide",
    "balance.records.view",
    "commercial.records.view",
    "reports.kpi.view",
    "reports.export",
  ]),
  // ACT-06
  METALLURGIST: grant([
    "session.logout",
    "configuration.operational_params.view",
    "audit.logs.view_operations",
    "audit.logs.export",
    "reception.stockpiles.stack",
    "reception.blending.manage",
    "reception.records.view",
    "operations.recipes.manage",
    "operations.shifts.close_supplementary",
    "operations.records.adjust",
    "operations.quality.request_reassay",
    "operations.alerts.manage",
    "operations.records.view",
    "balance.holdup.certify",
    "balance.preclose.execute",
    "balance.calculate.execute",
    "balance.reconcile.execute",
    "balance.investigation.manage",
    "balance.records.view",
    "commercial.records.view",
    "reports.kpi.view",
    "reports.export",
  ]),
  // ACT-08
  COMMERCIAL_OFFICER: grant([
    "session.logout",
    "reception.contracts.manage",
    "reception.records.view",
    "commercial.contracts.manage",
    "commercial.blending.manage",
    "commercial.dispatch.confirm",
    "commercial.valuation.emit",
    "commercial.records.view",
    "reports.kpi.view",
    "reports.export",
  ]),
  // ACT-02
  LAB_CHEMIST: grant([
    "session.logout",
    "reception.lab.certify",
    "reception.records.view",
  ]),
  // ACT-05
  QUALITY_ANALYST: grant([
    "session.logout",
    "operations.quality.certify",
    "operations.records.view",
    "commercial.quality.certify",
    "commercial.records.view",
  ]),
  // ACT-01
  WEIGHBRIDGE_OPERATOR: grant([
    "session.logout",
    "reception.weighing.register",
    "reception.records.view",
  ]),
  // ACT-04
  PLANT_OPERATOR: grant([
    "session.logout",
    "reception.stockpiles.stack",
    "reception.feed.record",
    "reception.records.view",
    "operations.shifts.manage",
    "operations.bihorary.record",
    "operations.concentrate.record",
    "operations.alerts.manage",
    "operations.records.view",
  ]),
} as const satisfies Readonly<Record<RoleCode, readonly Permission[]>>);

/** Contexto mínimo del actor, construido por el servidor a partir de datos confiables. */
export interface AuthorizationActor {
  readonly role: RoleCode;
  readonly status: UserStatus;
}

/**
 * Contrato público de autorización de dominio.
 *
 * Concede únicamente si el actor tiene estado `ACTIVE`, su rol pertenece al
 * catálogo oficial, el permiso pertenece al catálogo aprobado y la pareja
 * rol-permiso figura explícitamente en la matriz. Cualquier otro caso se deniega.
 */
export function isAuthorized(actor: AuthorizationActor, permission: Permission): boolean {
  if (typeof actor !== "object" || actor === null) {
    return false;
  }

  const { role, status } = actor as { role?: unknown; status?: unknown };

  if (status !== "ACTIVE") {
    return false;
  }
  if (!isRoleCode(role) || !isPermission(permission)) {
    return false;
  }

  const granted: readonly Permission[] = ROLE_PERMISSIONS[role];
  return granted.includes(permission);
}
