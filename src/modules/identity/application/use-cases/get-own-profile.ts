/**
 * Caso de uso GetOwnProfile (E6 — E6-D20, E6-D43..E6-D49).
 *
 * Capacidad inherente a toda sesión válida y cuenta activa, restringida
 * exclusivamente a la propia identidad resuelta en servidor. No acepta
 * identificador de usuario objetivo, no requiere permiso RBAC adicional y
 * no emite nuevos eventos en lecturas exitosas.
 */
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import { toOwnProfileDto, type OwnProfileDto } from "../dto/own-profile.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export interface GetOwnProfileInput {
  readonly sessionId: string;
}

export interface GetOwnProfileDependencies {
  readonly sessionService: SessionService;
  readonly userRepository: UserRepository;
}

const INVALID_SESSION_MESSAGE = "Sesión inválida o no autenticada";
const INACTIVE_ACCOUNT_MESSAGE = "La cuenta no se encuentra activa";

export class GetOwnProfile {
  private readonly sessionService: SessionService;
  private readonly userRepository: UserRepository;

  constructor(dependencies: GetOwnProfileDependencies) {
    this.sessionService = dependencies.sessionService;
    this.userRepository = dependencies.userRepository;
  }

  async execute(input: GetOwnProfileInput): Promise<OwnProfileDto> {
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

    if (user.status !== "ACTIVE") {
      throw new IdentityApplicationError("UNAUTHENTICATED", INACTIVE_ACCOUNT_MESSAGE);
    }

    return toOwnProfileDto(user);
  }
}
