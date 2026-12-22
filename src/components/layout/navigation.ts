/**
 * Definición declarativa de navegación raíz del shell autenticado (E6-D32, E6-D33, WP-0.5).
 *
 * Incluye las rutas de M 0.1 y únicamente las 6 rutas raíz de los módulos nuevos
 * (las subpantallas viven en el `layout.tsx` de cada módulo). La visibilidad se
 * resuelve en servidor reutilizando `canAccessPermission` sin generar `ACCESS_DENIED`.
 */
import { canAccessPermission } from "@/app/_server/authorization";
import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import type { Permission } from "@/modules/identity/domain/permissions";

export interface NavigationItem {
  readonly label: string;
  readonly href: string;
  readonly description: string;
  readonly permission?: Permission;
}

export const NAVIGATION_ITEMS: readonly NavigationItem[] = Object.freeze([
  Object.freeze({
    label: "Inicio",
    href: "/",
    description: "Resumen de sesión y accesos disponibles.",
  }),
  Object.freeze({
    label: "Mi perfil",
    href: "/profile",
    description: "Consulta de solo lectura de tus datos de cuenta y rol.",
  }),
  Object.freeze({
    label: "Recepción",
    href: "/reception",
    description: "Recepción de mineral, pesaje en báscula, laboratorio de entrada y stockpiles.",
    permission: "reception.records.view" as const,
  }),
  Object.freeze({
    label: "Operaciones",
    href: "/operations",
    description: "Recetas metalúrgicas, turnos, ventanas bihorarias y producción de concentrado.",
    permission: "operations.records.view" as const,
  }),
  Object.freeze({
    label: "Balance metalúrgico",
    href: "/balance",
    description: "Cubicación WIP, pre-cierre, cálculo, reconciliación y aprobación de balances.",
    permission: "balance.records.view" as const,
  }),
  Object.freeze({
    label: "Comercial",
    href: "/commercial",
    description: "Certificación comercial, contratos, blending, despachos y valorización.",
    permission: "commercial.records.view" as const,
  }),
  Object.freeze({
    label: "Usuarios",
    href: "/admin/users",
    description: "Alta, consulta y administración de cuentas de personal.",
    permission: "identity.users.list" as const,
  }),
  Object.freeze({
    label: "Política de seguridad",
    href: "/admin/security",
    description: "Parámetros vigentes de bloqueo temporal por intentos fallidos.",
    permission: "security.policy.read" as const,
  }),
  Object.freeze({
    label: "Datos maestros",
    href: "/admin/master-data",
    description: "Catálogos de proveedores, flota, elementos químicos, reactivos e infraestructura.",
    permission: "master_data.catalog.view" as const,
  }),
  Object.freeze({
    label: "Parámetros operativos",
    href: "/admin/parameters",
    description: "Parámetros versionados de turnos, tolerancias, umbrales y sigmas instrumentales.",
    permission: "configuration.operational_params.view" as const,
  }),
]);

export function getVisibleNavigationItems(
  actor: AuthenticatedActorContext,
): readonly NavigationItem[] {
  return NAVIGATION_ITEMS.filter(
    (item) => item.permission === undefined || canAccessPermission(actor, item.permission),
  );
}
