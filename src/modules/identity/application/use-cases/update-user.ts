/**
 * Caso de uso UpdateUser (E3.2).
 *
 * Trazabilidad: RF-001 / CU-001; DA-005, DA-006, DA-007, DA-008;
 * P-04 (actualización sin cambios como no-op); reglas I-01, I-04, I-12, I-16;
 * T-ID-07, T-ID-08, T-ID-11, T-ID-34.
 */
import { UserDomainError } from "../../domain/user";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import { DuplicateUserError, type UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";
import {
  IdentityApplicationError,
  mapDuplicateUserError,
  mapUserDomainError,
} from "../errors/identity-application-error";

export interface UpdateUserInput {
  readonly userId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
}

export interface UpdateUserDependencies {
  readonly userRepository: UserRepository;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

export class UpdateUser {
  private readonly userRepository: UserRepository;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: UpdateUserDependencies) {
    this.userRepository = dependencies.userRepository;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
  }

  async execute(actor: AuthenticatedActorContext, input: UpdateUserInput): Promise<AdminUserDto> {
    const candidateTargetId =
      typeof input === "object" && input !== null && typeof input.userId === "string" && input.userId.trim().length > 0
        ? input.userId
        : null;

    const verifiedActor = await assertAuthorizedActor({
      actor,
      permission: "identity.users.update",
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

      const previousProfile = Object.freeze({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      });

      try {
        user.updateProfile({
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
        });
      } catch (error) {
        if (error instanceof UserDomainError) {
          throw mapUserDomainError(error);
        }
        throw error;
      }

      if (
        user.firstName === previousProfile.firstName &&
        user.lastName === previousProfile.lastName &&
        user.email === previousProfile.email
      ) {
        return toAdminUserDto(user);
      }

      if (user.email !== previousProfile.email) {
        const existingByEmail = await this.userRepository.findByEmail(user.email);
        if (existingByEmail !== null && existingByEmail.id !== user.id) {
          throw new IdentityApplicationError("DUPLICATE_EMAIL", "El correo electrónico ya existe", "email");
        }
      }

      try {
        await this.userRepository.save(user);
      } catch (error) {
        if (error instanceof DuplicateUserError) {
          throw mapDuplicateUserError(error);
        }
        throw error;
      }

      const updatedProfile = Object.freeze({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      });

      await this.auditWriter.write({
        occurredAt: this.clock.now(),
        actorId: verifiedActor.actorId,
        actorRole: verifiedActor.actorRole,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_UPDATED",
        targetId: user.id,
        previousValue: previousProfile,
        newValue: updatedProfile,
      });

      return toAdminUserDto(user);
    });
  }
}
