/**
 * Caso de uso CreateUser (E3.1).
 *
 * Trazabilidad: RF-001 / CU-001; DA-002, DA-005, DA-006, DA-007, DA-008;
 * reglas I-01, I-02, I-03, I-04, I-12, I-16; T-ID-01, T-ID-02, T-ID-03, T-ID-04,
 * T-ID-11, T-ID-34.
 */
import {
  PasswordPolicyError,
  validateAndNormalizePassword,
} from "../../domain/password-policy";
import { ROLE_CODES, isRoleCode, type RoleCode } from "../../domain/role";
import { User, UserDomainError } from "../../domain/user";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { CredentialService } from "../../ports/outbound/credential-service";
import { DuplicateUserError, type UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface CreateUserInput {
  readonly id: string;
  readonly loginIdentifier: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: RoleCode;
  readonly initialPassword: string;
}

export interface CreateUserDependencies {
  readonly userRepository: UserRepository;
  readonly credentialService: CredentialService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

function mapDomainError(error: UserDomainError): IdentityApplicationError {
  return new IdentityApplicationError(error.code, error.message, error.field);
}

function mapDuplicateError(error: DuplicateUserError): IdentityApplicationError {
  if (error.field === "loginIdentifier") {
    return new IdentityApplicationError("DUPLICATE_IDENTIFIER", "El identificador de acceso ya existe", "loginIdentifier");
  }
  return new IdentityApplicationError("DUPLICATE_EMAIL", "El correo electrónico ya existe", "email");
}

export class CreateUser {
  private readonly userRepository: UserRepository;
  private readonly credentialService: CredentialService;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: CreateUserDependencies) {
    this.userRepository = dependencies.userRepository;
    this.credentialService = dependencies.credentialService;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
  }

  async execute(actor: AuthenticatedActorContext, input: CreateUserInput): Promise<AdminUserDto> {
    const verifiedActor = await assertAuthorizedActor({
      actor,
      permission: "identity.users.create",
      auditWriter: this.auditWriter,
      clock: this.clock,
    });

    if (typeof input !== "object" || input === null) {
      throw new IdentityApplicationError("INVALID_INPUT", "Los datos del usuario son obligatorios", "input");
    }

    if (!isRoleCode(input.role) || !ROLE_CODES.includes(input.role)) {
      throw new IdentityApplicationError("INVALID_ROLE", "role no pertenece al catálogo oficial", "role");
    }

    let user: User;
    try {
      user = User.create(input);
    } catch (error) {
      if (error instanceof UserDomainError) {
        throw mapDomainError(error);
      }
      throw error;
    }

    let normalizedPassword: string;
    try {
      normalizedPassword = validateAndNormalizePassword(input.initialPassword, {
        loginIdentifier: user.loginIdentifier,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
    } catch (error) {
      if (error instanceof PasswordPolicyError) {
        throw new IdentityApplicationError("INVALID_INPUT", error.message, error.field);
      }
      throw error;
    }

    const dto = toAdminUserDto(user);

    await this.transactionRunner.runInTransaction(async () => {
      if (await this.userRepository.findByLoginIdentifier(user.loginIdentifier)) {
        throw new IdentityApplicationError("DUPLICATE_IDENTIFIER", "El identificador de acceso ya existe", "loginIdentifier");
      }

      if (await this.userRepository.findByEmail(user.email)) {
        throw new IdentityApplicationError("DUPLICATE_EMAIL", "El correo electrónico ya existe", "email");
      }

      try {
        await this.userRepository.save(user);
      } catch (error) {
        if (error instanceof DuplicateUserError) {
          throw mapDuplicateError(error);
        }
        throw error;
      }

      await this.credentialService.provisionPassword(user.id, normalizedPassword);

      await this.auditWriter.write({
        occurredAt: this.clock.now(),
        actorId: verifiedActor.actorId,
        actorRole: verifiedActor.actorRole,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_CREATED",
        targetId: user.id,
        previousValue: null,
        newValue: Object.freeze({ ...dto }),
      });
    });

    return dto;
  }
}
