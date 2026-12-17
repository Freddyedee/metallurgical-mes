/**
 * Contexto confiable de actor autenticado y verificación RBAC en servidor.
 *
 * Trazabilidad: RF-001 / CU-001 (I-04), RF-002 / CU-002 (I-12), RF-007 (I-16);
 * DA-007, DA-008; IDENTITY_ACCESS_DESIGN.md v0.3 §3.4 y §10;
 * IDENTITY_IMPLEMENTATION_PLAN.md §4.3 y §10.1.
 *
 * E3.1 no autentica ni verifica sesiones directamente: asume que la frontera de
 * servidor construyó este contexto a partir de una sesión vigente confiable.
 */
import {
  PERMISSIONS,
  isAuthorized,
  type AuthorizationActor,
  type Permission,
} from "../../domain/permissions";
import { isRoleCode, type RoleCode } from "../../domain/role";
import type { UserStatus } from "../../domain/user";
import type { VerifiedActor } from "../../ports/inbound/authorization-service";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface AuthenticatedActorContext {
  readonly actorId: string;
  readonly actorRole: RoleCode;
  readonly actorStatus: UserStatus;
}

export type { VerifiedActor };

export interface AuthorizeActorParams {
  readonly actor: AuthenticatedActorContext;
  readonly permission: Permission;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly targetId?: string | null;
}

/**
 * Comprueba presencia de actor autenticado y permiso RBAC mediante `isAuthorized()`.
 * Toda denegación de un actor autenticado registra `ACCESS_DENIED` vía `AuditWriter`.
 */
export async function assertAuthorizedActor(params: AuthorizeActorParams): Promise<VerifiedActor> {
  const { actor, permission, auditWriter, clock, targetId = null } = params;

  if (typeof actor !== "object" || actor === null || typeof actor.actorId !== "string" || actor.actorId.trim().length === 0) {
    throw new IdentityApplicationError("UNAUTHENTICATED", "Se requiere un contexto de actor autenticado confiable");
  }

  const actorId = actor.actorId.trim();
  const authorizationActor: AuthorizationActor = {
    role: actor.actorRole,
    status: actor.actorStatus,
  };

  const validPermission = (PERMISSIONS as readonly string[]).includes(permission);
  if (!validPermission || !isAuthorized(authorizationActor, permission)) {
    await auditWriter.write({
      occurredAt: clock.now(),
      actorId,
      actorRole: isRoleCode(actor.actorRole) ? actor.actorRole : null,
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "ACCESS_DENIED",
      targetId,
      previousValue: null,
      newValue: Object.freeze({ permission }),
    });

    throw new IdentityApplicationError("FORBIDDEN", `El actor no tiene autorización para ${String(permission)}`);
  }

  return { actorId, actorRole: actor.actorRole };
}
