/**
 * Definición declarativa de navegación del shell autenticado (E6-D32, E6-D33).
 *
 * Incluye únicamente funciones implementadas en E6. La visibilidad se resuelve
 * en servidor reutilizando la política RBAC oficial sin generar eventos `ACCESS_DENIED`.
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
]);

export function getVisibleNavigationItems(
  actor: AuthenticatedActorContext,
): readonly NavigationItem[] {
  return NAVIGATION_ITEMS.filter(
    (item) => item.permission === undefined || canAccessPermission(actor, item.permission),
  );
}
