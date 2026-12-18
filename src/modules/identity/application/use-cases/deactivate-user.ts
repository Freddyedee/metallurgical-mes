/**
 * Caso de uso DeactivateUser (E3.2).
 *
 * Trazabilidad: RF-001 / CU-001; DA-005, DA-006, DA-007, DA-008;
 * P-04 aprobada en E3.2 (no-op ante cuenta ya inactiva, protección del último
 * SYSTEM_ADMIN activo); reglas I-03, I-04, I-07, I-08, I-12, I-16;
 * T-ID-09, T-ID-11, T-ID-13, T-ID-14, T-ID-18, T-ID-34.
 */
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface DeactivateUserInput {
  readonly userId: string;
}

export interface DeactivateUserDependencies {
  readonly userRepository: UserRepository;
  readonly sessionService: SessionService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

export class DeactivateUser {
  private readonly userRepository: UserRepository;
  private readonly sessionService: SessionService;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: DeactivateUserDependencies) {
    this.userRepository = dependencies.userRepository;
    this.sessionService = dependencies.sessionService;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
  }

  async execute(actor: AuthenticatedActorContext, input: DeactivateUserInput): Promise<AdminUserDto> {
    const candidateTargetId =
      typeof input === "object" && input !== null && typeof input.userId === "string" && input.userId.trim().length > 0
        ? input.userId
        : null;

    const verifiedActor = await assertAuthorizedActor({
      actor,
      permission: "identity.users.deactivate",
      auditWriter: this.auditWriter,
      clock: this.clock,
      targetId: candidateTargetId,
    });

    if (typeof input !== "object" || input === null || typeof input.userId !== "string" || input.userId.trim().length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "userId es obligatorio", "userId");
    }

    if (input.userId.trim() === verifiedActor.actorId) {
      throw new IdentityApplicationError(
        "SELF_DEACTIVATION",
        "Un administrador no puede desactivar su propia cuenta",
        "userId",
      );
    }

    return this.transactionRunner.runInTransaction(async () => {
      // Orden determinista de bloqueos (E4 D3): si la cuenta objetivo es SYSTEM_ADMIN activa,
      // bloquear primero todas las cuentas administrativas activas en ORDER BY id para evitar deadlocks.
      const preloadedUser = await this.userRepository.findById(input.userId);
      if (preloadedUser === null) {
        throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
      }

      const activeAdmins =
        preloadedUser.role === "SYSTEM_ADMIN" && preloadedUser.status === "ACTIVE"
          ? await this.userRepository.countActiveByRoleForUpdate("SYSTEM_ADMIN")
          : null;

      const user = await this.userRepository.findByIdForUpdate(input.userId);
      if (user === null) {
        throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
      }

      if (user.id.trim() === verifiedActor.actorId) {
        throw new IdentityApplicationError(
          "SELF_DEACTIVATION",
          "Un administrador no puede desactivar su propia cuenta",
          "userId",
        );
      }

      const previousStatus = user.status;
      if (previousStatus === "INACTIVE") {
        return toAdminUserDto(user);
      }

      if (user.role === "SYSTEM_ADMIN") {
        const currentActiveAdmins =
          activeAdmins ?? (await this.userRepository.countActiveByRoleForUpdate("SYSTEM_ADMIN"));
        if (currentActiveAdmins <= 1) {
          throw new IdentityApplicationError(
            "LAST_ACTIVE_ADMIN",
            "No se puede desactivar la última cuenta SYSTEM_ADMIN activa",
            "userId",
          );
        }
      }

      user.deactivate();

      await this.sessionService.revokeAllForUser(user.id);
      await this.userRepository.save(user);

      await this.auditWriter.write({
        occurredAt: this.clock.now(),
        actorId: verifiedActor.actorId,
        actorRole: verifiedActor.actorRole,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_DEACTIVATED",
        targetId: user.id,
        previousValue: Object.freeze({ status: previousStatus }),
        newValue: Object.freeze({ status: user.status }),
      });

      return toAdminUserDto(user);
    });
  }
}
