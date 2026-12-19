/**
 * Catálogo cerrado de roles oficiales del MES.
 *
 * Trazabilidad: RF-001 / CU-001 (catálogo oficial de ocho roles), DA-007, DA-008.
 * Contrato de dominio aprobado v1.1 (E1).
 *
 * El catálogo es fijo en código: no existen roles dinámicos, permisos
 * individuales ni múltiples roles por usuario. Incorporar un rol nuevo
 * requiere un cambio controlado y versionado del software (DA-008).
 */
export const ROLE_CODES = Object.freeze([
  "SYSTEM_ADMIN",
  "OPERATIONS_MANAGER",
  "METALLURGIST",
  "COMMERCIAL_OFFICER",
  "LAB_CHEMIST",
  "QUALITY_ANALYST",
  "WEIGHBRIDGE_OPERATOR",
  "PLANT_OPERATOR",
] as const);

export type RoleCode = (typeof ROLE_CODES)[number];

/**
 * Denominación oficial en español de los ocho roles del catálogo cerrado (DA-008).
 * Coincide exactamente con la semilla persistida en `identity.roles`.
 */
export const ROLE_LABELS: Readonly<Record<RoleCode, string>> = Object.freeze({
  SYSTEM_ADMIN: "Administrador del Sistema",
  OPERATIONS_MANAGER: "Gerente de Operaciones",
  METALLURGIST: "Ingeniero Metalurgista",
  COMMERCIAL_OFFICER: "Responsable Comercial",
  LAB_CHEMIST: "Químico/Laboratorio",
  QUALITY_ANALYST: "Analista de Calidad",
  WEIGHBRIDGE_OPERATOR: "Operador de Báscula",
  PLANT_OPERATOR: "Operador de Planta",
});

export function getRoleName(role: RoleCode): string {
  return ROLE_LABELS[role];
}

/**
 * Validación en tiempo de ejecución de un código de rol oficial.
 * Los tipos de TypeScript no protegen las entradas no confiables.
 */
export function isRoleCode(value: unknown): value is RoleCode {
  return typeof value === "string" && (ROLE_CODES as readonly string[]).includes(value);
}
