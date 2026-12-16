/**
 * Caso de uso ListUsers (E3.1).
 *
 * Trazabilidad: RF-001 / CU-001; DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §3.3 (listado independiente de consulta
 * individual); IDENTITY_IMPLEMENTATION_PLAN.md §8.1; T-ID-44.
 *
 * No emite auditoría en lecturas exitosas (P-10 diferido). Las denegaciones
 * RBAC sí registran `ACCESS_DENIED`.
 */
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import { assertAuthorizedActor, type AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { toAdminUserDto, type AdminUserDto } from "../dto/admin-user.dto";

export interface ListUsersDependencies {
  readonly userRepository: UserRepository;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
}

export class ListUsers {
  private readonly userRepository: UserRepository;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;

  constructor(dependencies: ListUsersDependencies) {
    this.userRepository = dependencies.userRepository;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
  }

  async execute(actor: AuthenticatedActorContext): Promise<readonly AdminUserDto[]> {
    await assertAuthorizedActor({
      actor,
      permission: "identity.users.list",
      auditWriter: this.auditWriter,
      clock: this.clock,
    });

    const users = await this.userRepository.listAll();
    return Object.freeze(users.map((user) => toAdminUserDto(user)));
  }
}
