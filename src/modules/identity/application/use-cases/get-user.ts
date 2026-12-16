/**
 * Caso de uso GetUser (E3.1).
 *
 * Trazabilidad: RF-001 / CU-001; DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.3 (consulta individual independiente de
 * listado); IDENTITY_IMPLEMENTATION_PLAN.md §8.1.
 *
 * No emite auditoría en lecturas exitosas (P-10 diferido). Las denegaciones
 * RBAC sí registran `ACCESS_DENIED`.
 */
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface GetUserInput {
  readonly userId: string;
}

export interface GetUserDependencies {
  readonly userRepository: UserRepository;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
}

export class GetUser {
  private readonly userRepository: UserRepository;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;

  constructor(dependencies: GetUserDependencies) {
    this.userRepository = dependencies.userRepository;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
  }

  async execute(actor: AuthenticatedActorContext, input: GetUserInput): Promise<AdminUserDto> {
    const candidateTargetId =
      typeof input === "object" && input !== null && typeof input.userId === "string" && input.userId.trim().length > 0
        ? input.userId
        : null;

    await assertAuthorizedActor({
      actor,
      permission: "identity.users.read",
      auditWriter: this.auditWriter,
      clock: this.clock,
      targetId: candidateTargetId,
    });

    if (typeof input !== "object" || input === null || typeof input.userId !== "string" || input.userId.trim().length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "userId es obligatorio", "userId");
    }

    const user = await this.userRepository.findById(input.userId);
    if (user === null) {
      throw new IdentityApplicationError("USER_NOT_FOUND", "Usuario no encontrado", "userId");
    }

    return toAdminUserDto(user);
  }
}
