/**
 * Caso de uso Authorize (E3.5).
 *
 * Trazabilidad: RF-002 / CU-002 (I-12), corte mínimo RF-007 (ACCESS_DENIED);
 * DA-002, DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.4, §6.6, §7 y §8.1;
 * IDENTITY_IMPLEMENTATION_PLAN.md §4.3, §8 y §8.1;
 * T-ID-11, T-ID-12, T-ID-17, T-ID-18, T-ID-29, T-ID-30, T-ID-37, T-ID-39.
 *
 * Resuelve en vivo la sesión en servidor y el usuario vigente desde persistencia,
 * evalúa estado `ACTIVE` y permiso mediante la matriz RBAC centralizada, deniega
 * por defecto y devuelve `VerifiedActor` sin exponer `sessionId`.
 */
import type {
  AuthorizationService,
  AuthorizeInput,
  VerifiedActor,
} from "../../ports/inbound/authorization-service";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import { assertAuthorizedActor } from "../context/authenticated-actor-context";
import { IdentityApplicationError } from "../errors/identity-application-error";

export type { AuthorizeInput, VerifiedActor };

export interface AuthorizeDependencies {
  readonly sessionService: SessionService;
  readonly userRepository: UserRepository;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
}

const INVALID_SESSION_MESSAGE = "Sesión inválida o no autenticada";

export class Authorize implements AuthorizationService {
  private readonly sessionService: SessionService;
  private readonly userRepository: UserRepository;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;

  constructor(dependencies: AuthorizeDependencies) {
    this.sessionService = dependencies.sessionService;
    this.userRepository = dependencies.userRepository;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
  }

  async authorize(input: AuthorizeInput): Promise<VerifiedActor> {
    return this.execute(input);
  }

  async execute(input: AuthorizeInput): Promise<VerifiedActor> {
    if (
      typeof input !== "object" ||
      input === null ||
      typeof input.sessionId !== "string" ||
      input.sessionId.trim().length === 0
    ) {
      throw new IdentityApplicationError("UNAUTHENTICATED", INVALID_SESSION_MESSAGE);
    }

    const activeSession = await this.sessionService.resolveSession(input.sessionId);
    if (
      activeSession === null ||
      typeof activeSession.userId !== "string" ||
      activeSession.userId.trim().length === 0
    ) {
      throw new IdentityApplicationError("UNAUTHENTICATED", INVALID_SESSION_MESSAGE);
    }

    const user = await this.userRepository.findById(activeSession.userId);
    if (user === null) {
      throw new IdentityApplicationError("UNAUTHENTICATED", INVALID_SESSION_MESSAGE);
    }

    const contextualTargetId =
      typeof input.targetId === "string" && input.targetId.trim().length > 0 ? input.targetId : null;

    const verified = await assertAuthorizedActor({
      actor: {
        actorId: user.id,
        actorRole: user.role,
        actorStatus: user.status,
      },
      permission: input.permission,
      auditWriter: this.auditWriter,
      clock: this.clock,
      targetId: contextualTargetId,
    });

    return Object.freeze({
      actorId: verified.actorId,
      actorRole: verified.actorRole,
    });
  }
}
