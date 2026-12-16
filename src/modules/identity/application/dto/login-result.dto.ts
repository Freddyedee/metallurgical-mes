/**
 * Resultado de autenticación exitosa (E3.3).
 *
 * Trazabilidad: RF-002 / CU-002 (I-09); IDENTITY_ACCESS_DESIGN.md v0.3 §9.1;
 * IDENTITY_IMPLEMENTATION_PLAN.md §8.1.
 *
 * `sessionId` es una credencial secreta de sesión gestionada por la frontera de
 * servidor (p. ej. cookie HTTP-only). Nunca debe tratarse como dato público,
 * registrarse en auditoría ni incorporarse a DTOs de perfil.
 */
import type { AuthenticatedActorContext } from "../context/authenticated-actor-context";

export interface LoginResult {
  /** Identificador secreto de sesión; reservado para almacenamiento/transporte seguro de servidor. */
  readonly sessionId: string;
  readonly issuedAt: Date;
  readonly actor: AuthenticatedActorContext;
}

export function createLoginResult(params: {
  readonly sessionId: string;
  readonly issuedAt: Date;
  readonly actor: AuthenticatedActorContext;
}): LoginResult {
  const issuedAtMs = params.issuedAt.getTime();
  const frozenActor: AuthenticatedActorContext = Object.freeze({
    actorId: params.actor.actorId,
    actorRole: params.actor.actorRole,
    actorStatus: params.actor.actorStatus,
  });

  return Object.freeze({
    sessionId: params.sessionId,
    get issuedAt(): Date {
      return new Date(issuedAtMs);
    },
    actor: frozenActor,
  });
}
