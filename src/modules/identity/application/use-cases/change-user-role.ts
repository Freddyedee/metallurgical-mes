/**
 * Caso de uso ChangeUserRole (E3.2).
 *
 * Trazabilidad: RF-001 / CU-001; DA-005, DA-006, DA-007, DA-008;
 * P-04 aprobada en E3.2 (protección del último SYSTEM_ADMIN activo, auto-cambio
 * permitido si existe otro administrador activo, no-op ante mismo rol);
 * reglas I-02, I-04, I-06, I-07, I-08, I-12, I-16;
 * T-ID-02, T-ID-06, T-ID-11, T-ID-16, T-ID-17, T-ID-34.
 */
import { ROLE_CODES, isRoleCode, type RoleCode } from "../../domain/role";
import { UserDomainError } from "../../domain/user";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";
import { IdentityApplicationError, mapUserDomainError } from "../errors/identity-application-error";

export interface ChangeUserRoleInput {
  readonly userId: string;
  readonly newRole: RoleCode;
}

export interface ChangeUserRoleDependencies {
  readonly userRepository: UserRepository;
  readonly sessionService: SessionService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

export class ChangeUserRole {
  private readonly userRepository: UserRepository;
  private readonly sessionService: SessionService;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: ChangeUserRoleDependencies) {
    this.userRepository = dependencies.userRepository;
    this.sessionService = dependencies.sessionService;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
  }

  async execute(actor: AuthenticatedActorContext, input: ChangeUserRoleInput): Promise<AdminUserDto> {
    const candidateTargetId =
      typeof input === "object" && input !== null && typeof input.userId === "string" && input.userId.trim().length > 0
        ? input.userId
        : null;

    const verifiedActor = await assertAuthorizedActor({
      actor,
      permission: "identity.users.changeRole",
      auditWriter: this.auditWriter,
      clock: this.clock,
      targetId: candidateTargetId,
    });

    if (typeof input !== "object" || input === null || typeof input.userId !== "string" || input.userId.trim().length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "userId es obligatorio", "userId");
    }

    if (!isRoleCode(input.newRole) || !ROLE_CODES.includes(input.newRole)) {
      throw new IdentityApplicationError("INVALID_ROLE", "newRole no pertenece al catálogo oficial", "role");
    }

    return this.transactionRunner.runInTransaction(async () => {
      // Orden determinista de bloqueos (E4 D3): si la cuenta objetivo es SYSTEM_ADMIN activa,
      // bloquear primero todas las cuentas administrativas activas en ORDER BY id para evitar deadlocks.
      const preloadedUser = await this.userRepository.findById(input.userId);
      if (preloadedUser === null) {
        throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
      }

      const activeAdmins =
        preloadedUser.role === "SYSTEM_ADMIN" &&
        preloadedUser.status === "ACTIVE" &&
        preloadedUser.role !== input.newRole
          ? await this.userRepository.countActiveByRoleForUpdate("SYSTEM_ADMIN")
          : null;

      const user = await this.userRepository.findByIdForUpdate(input.userId);
      if (user === null) {
        throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
      }

      const previousRole = user.role;
      if (previousRole === input.newRole) {
        return toAdminUserDto(user);
      }

      if (previousRole === "SYSTEM_ADMIN" && user.status === "ACTIVE") {
        const currentActiveAdmins =
          activeAdmins ?? (await this.userRepository.countActiveByRoleForUpdate("SYSTEM_ADMIN"));
        if (currentActiveAdmins <= 1) {
          throw new IdentityApplicationError(
            "LAST_ACTIVE_ADMIN",
            "No se puede cambiar el rol del último SYSTEM_ADMIN activo",
            "newRole",
          );
        }
      }

      try {
        user.changeRole(input.newRole);
      } catch (error) {
        if (error instanceof UserDomainError) {
          throw mapUserDomainError(error);
        }
        throw error;
      }

      await this.sessionService.revokeAllForUser(user.id);
      await this.userRepository.save(user);

      await this.auditWriter.write({
        occurredAt: this.clock.now(),
        actorId: verifiedActor.actorId,
        actorRole: verifiedActor.actorRole,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_ROLE_CHANGED",
        targetId: user.id,
        previousValue: Object.freeze({ role: previousRole }),
        newValue: Object.freeze({ role: user.role }),
      });

      return toAdminUserDto(user);
    });
  }
}
