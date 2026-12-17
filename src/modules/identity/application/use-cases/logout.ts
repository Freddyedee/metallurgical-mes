/**
 * Caso de uso Logout (E3.5).
 *
 * Trazabilidad: RF-002 / CU-002 (I-12, I-13); P-06 aprobado en E2-A;
 * DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.3 y §7;
 * IDENTITY_IMPLEMENTATION_PLAN.md §5.2, §8.1 y §10.1;
 * T-ID-29, T-ID-37, T-ID-39.
 *
 * Permite a los ocho roles oficiales cerrar exclusivamente su propia sesión
 * actual (`session.logout`), impidiendo reutilizar ese `sessionId` sin revocar
 * otras sesiones paralelas del usuario. Sin evento `LOGOUT_SUCCEEDED` (P-10 diferido).
 */
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import { assertAuthorizedActor } from "../context/authenticated-actor-context";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface LogoutInput {
  readonly sessionId: string;
}

export interface LogoutDependencies {
  readonly sessionService: SessionService;
  readonly userRepository: UserRepository;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
}

const INVALID_SESSION_MESSAGE = "Sesión inválida o no autenticada";

export class Logout {
  private readonly sessionService: SessionService;
  private readonly userRepository: UserRepository;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;

  constructor(dependencies: LogoutDependencies) {
    this.sessionService = dependencies.sessionService;
    this.userRepository = dependencies.userRepository;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
  }

  async execute(input: LogoutInput): Promise<void> {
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

    await assertAuthorizedActor({
      actor: {
        actorId: user.id,
        actorRole: user.role,
        actorStatus: user.status,
      },
      permission: "session.logout",
      auditWriter: this.auditWriter,
      clock: this.clock,
    });

    await this.sessionService.revokeSession(input.sessionId);
  }
}
