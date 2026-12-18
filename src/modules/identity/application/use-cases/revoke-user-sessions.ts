/**
 * Caso de uso RevokeUserSessions (E3.5).
 *
 * Trazabilidad: RF-001 / RF-002; P-06 aprobado en E2-A;
 * DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.3, §6.6 y §7;
 * IDENTITY_IMPLEMENTATION_PLAN.md §4.3, §5.3, §8.1 y §10.1;
 * T-ID-11, T-ID-37, T-ID-39.
 *
 * Exclusivo de `SYSTEM_ADMIN` (`identity.users.revokeSessions`) y únicamente
 * sobre otro usuario: rechaza la auto-revocación con `SELF_SESSION_REVOCATION`
 * sin emitir `ACCESS_DENIED` ni modificar sesiones. Sin evento
 * `USER_SESSIONS_REVOKED` (P-10 diferido).
 */
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface RevokeUserSessionsInput {
  readonly userId: string;
}

export interface RevokeUserSessionsDependencies {
  readonly userRepository: UserRepository;
  readonly sessionService: SessionService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

const SELF_REVOCATION_MESSAGE =
  "Un administrador no puede revocar sus propias sesiones mediante esta operación; utilice session.logout";

export class RevokeUserSessions {
  private readonly userRepository: UserRepository;
  private readonly sessionService: SessionService;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: RevokeUserSessionsDependencies) {
    this.userRepository = dependencies.userRepository;
    this.sessionService = dependencies.sessionService;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
  }

  async execute(actor: AuthenticatedActorContext, input: RevokeUserSessionsInput): Promise<void> {
    const candidateTargetId =
      typeof input === "object" && input !== null && typeof input.userId === "string" && input.userId.trim().length > 0
        ? input.userId
        : null;

    const verifiedActor = await assertAuthorizedActor({
      actor,
      permission: "identity.users.revokeSessions",
      auditWriter: this.auditWriter,
      clock: this.clock,
      targetId: candidateTargetId,
    });

    if (typeof input !== "object" || input === null || typeof input.userId !== "string" || input.userId.trim().length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "userId es obligatorio", "userId");
    }

    if (input.userId.trim() === verifiedActor.actorId) {
      throw new IdentityApplicationError("SELF_SESSION_REVOCATION", SELF_REVOCATION_MESSAGE, "userId");
    }

    await this.transactionRunner.runInTransaction(async () => {
      const user = await this.userRepository.findByIdForUpdate(input.userId);
      if (user === null) {
        throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
      }

      if (user.id.trim() === verifiedActor.actorId) {
        throw new IdentityApplicationError("SELF_SESSION_REVOCATION", SELF_REVOCATION_MESSAGE, "userId");
      }

      await this.sessionService.revokeAllForUser(user.id);

      await this.auditWriter.write({
        occurredAt: this.clock.now(),
        actorId: verifiedActor.actorId,
        actorRole: verifiedActor.actorRole,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_SESSIONS_REVOKED",
        targetId: user.id,
        previousValue: null,
        newValue: Object.freeze({ sessionsRevoked: true }),
      });
    });
  }
}
