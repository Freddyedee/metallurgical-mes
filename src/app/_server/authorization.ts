/**
 * Helpers de resolución de identidad y autorización en servidor (E6-D16..D21).
 *
 * - Resuelven en vivo sesión y cuenta desde Identity, sin caché persistente.
 * - No duplican la matriz RBAC ni emiten eventos duplicados de `ACCESS_DENIED`.
 * - Nunca exponen `sessionId` al cliente.
 */
import { redirect } from "next/navigation";
import { readSessionToken } from "@/app/_server/session";
import { getIdentityComposition } from "@/infrastructure/composition/identity";
import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { isAuthorized, type Permission } from "@/modules/identity/domain/permissions";
import { getRoleName, type RoleCode } from "@/modules/identity/domain/role";
import {
  isAuthorizationRejection,
  type AuthorizationService,
  type VerifiedActor,
} from "@/modules/identity/ports/inbound/authorization-service";
import type { UserRepository } from "@/modules/identity/ports/outbound/repositories/user-repository";
import type { SessionService } from "@/modules/identity/ports/outbound/session-service";

export interface AuthenticatedSessionUser {
  readonly sessionId: string;
  readonly actor: AuthenticatedActorContext;
  readonly firstName: string;
  readonly lastName: string;
  readonly displayName: string;
  readonly loginIdentifier: string;
  readonly roleCode: RoleCode;
  readonly roleName: string;
}

/** Resumen seguro para presentación en componentes cliente (sin `sessionId`). */
export interface ClientSessionSummary {
  readonly firstName: string;
  readonly lastName: string;
  readonly displayName: string;
  readonly loginIdentifier: string;
  readonly roleCode: RoleCode;
  readonly roleName: string;
}

export interface AuthorizationHelperDependencies {
  readonly readToken?: () => Promise<string | null>;
  readonly sessionService?: SessionService;
  readonly userRepository?: UserRepository;
  readonly authorizationService?: AuthorizationService;
  readonly redirectToLogin?: () => never;
}

export function toClientSessionSummary(user: AuthenticatedSessionUser): ClientSessionSummary {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: user.displayName,
    loginIdentifier: user.loginIdentifier,
    roleCode: user.roleCode,
    roleName: user.roleName,
  };
}

/**
 * Resuelve la identidad autenticada vigente en servidor.
 * Devuelve `null` si no existe cookie, la sesión está revocada/expirada o la cuenta está inactiva.
 * Propaga errores de infraestructura para comportamiento fail-closed.
 */
export async function getAuthenticatedUser(
  deps?: AuthorizationHelperDependencies,
): Promise<AuthenticatedSessionUser | null> {
  const readToken = deps?.readToken ?? readSessionToken;
  const sessionId = await readToken();
  if (!sessionId) {
    return null;
  }

  const composition = deps?.sessionService && deps?.userRepository ? null : getIdentityComposition();
  const sessionService = deps?.sessionService ?? composition!.sessionService;
  const userRepository = deps?.userRepository ?? composition!.userRepository;

  const activeSession = await sessionService.resolveSession(sessionId);
  if (!activeSession || typeof activeSession.userId !== "string" || activeSession.userId.trim().length === 0) {
    return null;
  }

  const user = await userRepository.findById(activeSession.userId);
  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  const actor: AuthenticatedActorContext = Object.freeze({
    actorId: user.id,
    actorRole: user.role,
    actorStatus: user.status,
  });

  return Object.freeze({
    sessionId,
    actor,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: `${user.firstName} ${user.lastName}`,
    loginIdentifier: user.loginIdentifier,
    roleCode: user.role,
    roleName: getRoleName(user.role),
  });
}

/**
 * Exige sesión válida y cuenta activa para renderizado de rutas protegidas.
 * Redirige a `/login` si no existe sesión vigente.
 */
export async function requireAuthenticatedUser(
  deps?: AuthorizationHelperDependencies,
): Promise<AuthenticatedSessionUser> {
  const user = await getAuthenticatedUser(deps);
  if (!user) {
    const goLogin: () => never = deps?.redirectToLogin ?? (() => redirect("/login"));
    return goLogin();
  }
  return user;
}

/**
 * Comprueba autorización RBAC real mediante `AuthorizationService` (audita `ACCESS_DENIED`).
 * Redirige a `/login` si `UNAUTHENTICATED`; propaga rechazo `FORBIDDEN` al llamador.
 */
export async function requirePermission(
  permission: Permission,
  options?: { readonly targetId?: string | null },
  deps?: AuthorizationHelperDependencies,
): Promise<VerifiedActor> {
  const readToken = deps?.readToken ?? readSessionToken;
  const goLogin: () => never = deps?.redirectToLogin ?? (() => redirect("/login"));
  const sessionId = await readToken();

  if (!sessionId) {
    return goLogin();
  }

  const authorizationService =
    deps?.authorizationService ?? getIdentityComposition().authorizationService;

  try {
    return await authorizationService.authorize({
      sessionId,
      permission,
      targetId: options?.targetId ?? null,
    });
  } catch (error) {
    if (isAuthorizationRejection(error) && error.code === "UNAUTHENTICATED") {
      return goLogin();
    }
    throw error;
  }
}

/**
 * Evaluación pura de visibilidad en servidor (navegación y controles condicionales).
 * Reutiliza la política RBAC oficial sin generar eventos `ACCESS_DENIED`.
 */
export function canAccessPermission(actor: AuthenticatedActorContext, permission: Permission): boolean {
  return isAuthorized(
    {
      role: actor.actorRole,
      status: actor.actorStatus,
    },
    permission,
  );
}

/**
 * Comprueba si un error corresponde a un rechazo de autorización `FORBIDDEN`.
 */
export function isForbiddenError(error: unknown): boolean {
  if (error instanceof IdentityApplicationError) {
    return error.code === "FORBIDDEN";
  }
  return isAuthorizationRejection(error) && error.code === "FORBIDDEN";
}

/**
 * Comprueba si un error corresponde a sesión inválida o no autenticada.
 */
export function isUnauthenticatedError(error: unknown): boolean {
  if (error instanceof IdentityApplicationError) {
    return error.code === "UNAUTHENTICATED";
  }
  return isAuthorizationRejection(error) && error.code === "UNAUTHENTICATED";
}
