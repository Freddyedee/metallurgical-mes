/**
 * Contrato público de entrada de autorización del módulo Identity.
 *
 * Trazabilidad: RF-002 / CU-002 (I-12), corte mínimo RF-006 y RF-007 (I-16);
 * DA-002, DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.4, §8.1 y §9;
 * IDENTITY_IMPLEMENTATION_PLAN.md §6, §8, §8.1 y §8.2.
 *
 * Permite a módulos consumidores (p. ej. `configuration` en E3.6) y adaptadores
 * de entrada comprobar en servidor sesión vigente, estado `ACTIVE` y permiso RBAC
 * sin duplicar la matriz de permisos ni exponer `sessionId`.
 */
import type { Permission } from "../../domain/permissions";
import { isRoleCode, type RoleCode } from "../../domain/role";

export { isRoleCode };
export type { Permission, RoleCode };

export type AuthorizationRejectionCode = "UNAUTHENTICATED" | "FORBIDDEN";

export interface AuthorizationRejection {
  readonly code: AuthorizationRejectionCode;
  readonly message: string;
}

/**
 * Comprobación contractual de rechazos de autorización emitidos por `AuthorizationService`.
 * Permite a módulos consumidores distinguir denegaciones de seguridad sin acoplarse a
 * clases internas de `identity/application` (DA-002, C-03).
 */
export function isAuthorizationRejection(error: unknown): error is Error & AuthorizationRejection {
  if (!(error instanceof Error)) {
    return false;
  }
  const candidate = error as Error & { readonly code?: unknown };
  return candidate.code === "UNAUTHENTICATED" || candidate.code === "FORBIDDEN";
}

export interface VerifiedActor {
  readonly actorId: string;
  readonly actorRole: RoleCode;
}

export interface AuthorizeInput {
  /** Identificador secreto de sesión obtenido desde el contexto confiable del servidor. */
  readonly sessionId: string;
  readonly permission: Permission;
  /** Identificador opcional exclusivamente contextual para auditoría (`ACCESS_DENIED`). */
  readonly targetId?: string | null;
}

export interface AuthorizationService {
  authorize(input: AuthorizeInput): Promise<VerifiedActor>;
}
