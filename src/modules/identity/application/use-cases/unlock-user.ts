/**
 * Caso de uso UnlockUser (E3.4).
 *
 * Trazabilidad: RF-002 / CU-002 (E3), RF-007 (ACCOUNT_UNLOCKED);
 * P-05 y P-06 aprobados en E2-A; DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §6.4 y §10;
 * IDENTITY_IMPLEMENTATION_PLAN.md §5.3, §8.1 y §10.1;
 * reglas I-12, I-14, I-16; T-ID-26, T-ID-27, T-ID-28, T-ID-39.
 *
 * Limpia exclusivamente la condición temporal de bloqueo (`failedAttempts = 0`,
 * `lockedUntil = null`). Conserva intacto `UserStatus` (`ACTIVE` o `INACTIVE`),
 * no reactiva cuentas ni revoca sesiones.
 */
import { INITIAL_LOCKOUT_STATE, unlockAccount, type LockoutState } from "../../domain/lockout-policy";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { LockoutStateRepository } from "../../ports/outbound/repositories/lockout-state-repository";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface UnlockUserInput {
  readonly userId: string;
}

export interface UnlockUserDependencies {
  readonly userRepository: UserRepository;
  readonly lockoutStateRepository: LockoutStateRepository;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

function toAuditLockoutSnapshot(state: LockoutState): Readonly<Record<string, unknown>> {
  return Object.freeze({
    failedAttempts: state.failedAttempts,
    lockedUntil: state.lockedUntil === null ? null : state.lockedUntil.toISOString(),
  });
}

export class UnlockUser {
  private readonly userRepository: UserRepository;
  private readonly lockoutStateRepository: LockoutStateRepository;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: UnlockUserDependencies) {
    this.userRepository = dependencies.userRepository;
    this.lockoutStateRepository = dependencies.lockoutStateRepository;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
  }

  async execute(actor: AuthenticatedActorContext, input: UnlockUserInput): Promise<AdminUserDto> {
    const candidateTargetId =
      typeof input === "object" && input !== null && typeof input.userId === "string" && input.userId.trim().length > 0
        ? input.userId
        : null;

    const verifiedActor = await assertAuthorizedActor({
      actor,
      permission: "identity.users.unlock",
      auditWriter: this.auditWriter,
      clock: this.clock,
      targetId: candidateTargetId,
    });

    if (typeof input !== "object" || input === null || typeof input.userId !== "string" || input.userId.trim().length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "userId es obligatorio", "userId");
    }

    return this.transactionRunner.runInTransaction(async () => {
      const user = await this.userRepository.findByIdForUpdate(input.userId);
      if (user === null) {
        throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
      }

      const previousState = (await this.lockoutStateRepository.findByUserId(user.id)) ?? INITIAL_LOCKOUT_STATE;
      if (previousState.failedAttempts === 0 && previousState.lockedUntil === null) {
        return toAdminUserDto(user);
      }

      const unlockedState = unlockAccount();

      await this.lockoutStateRepository.save(user.id, unlockedState);

      await this.auditWriter.write({
        occurredAt: this.clock.now(),
        actorId: verifiedActor.actorId,
        actorRole: verifiedActor.actorRole,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "ACCOUNT_UNLOCKED",
        targetId: user.id,
        previousValue: toAuditLockoutSnapshot(previousState),
        newValue: toAuditLockoutSnapshot(unlockedState),
      });

      return toAdminUserDto(user);
    });
  }
}
