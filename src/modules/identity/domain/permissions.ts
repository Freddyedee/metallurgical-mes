/**
 * Política RBAC fija del módulo Identity.
 *
 * Trazabilidad: RF-001 / CU-001, RF-002 / CU-002, corte mínimo RF-006;
 * DA-005, DA-006, DA-007, DA-008; IDENTITY_ACCESS_DESIGN.md v0.3 §3;
 * IDENTITY_IMPLEMENTATION_PLAN.md §4.3; reglas I-04, I-05, I-12, I-15, I-17.
 *
 * - Catálogo cerrado de permisos y matriz inmutable definidos en código.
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
] as const);

export type Permission = (typeof PERMISSIONS)[number];

/**
 * Validación en tiempo de ejecución de un permiso del catálogo aprobado.
 * Los tipos de TypeScript no protegen las entradas no confiables.
 */
export function isPermission(value: unknown): value is Permission {
  return typeof value === "string" && (PERMISSIONS as readonly string[]).includes(value);
}

const SELF_SERVICE_PERMISSIONS = Object.freeze(["session.logout"] as const satisfies readonly Permission[]);

/**
 * Matriz rol → permisos. Solo `SYSTEM_ADMIN` recibe capacidades administrativas
 * de identidad y configuración de seguridad; los ocho roles pueden cerrar su
 * propia sesión. Ningún rol recibe permisos transaccionales metalúrgicos (I-05).
 *
 * `satisfies` garantiza en compilación que cada rol oficial tenga entrada y que
 * solo se asignen permisos del catálogo aprobado.
 */
export const ROLE_PERMISSIONS = Object.freeze({
  SYSTEM_ADMIN: Object.freeze([...PERMISSIONS]),
  OPERATIONS_MANAGER: SELF_SERVICE_PERMISSIONS,
  METALLURGIST: SELF_SERVICE_PERMISSIONS,
  COMMERCIAL_OFFICER: SELF_SERVICE_PERMISSIONS,
  LAB_CHEMIST: SELF_SERVICE_PERMISSIONS,
  QUALITY_ANALYST: SELF_SERVICE_PERMISSIONS,
  WEIGHBRIDGE_OPERATOR: SELF_SERVICE_PERMISSIONS,
  PLANT_OPERATOR: SELF_SERVICE_PERMISSIONS,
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
