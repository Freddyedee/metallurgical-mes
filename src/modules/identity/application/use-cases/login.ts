/**
 * Caso de uso Login (E3.3).
 *
 * Trazabilidad: RF-002 / CU-002; RF-007 (corte mínimo LOGIN_FAILED);
 * DA-005, DA-006, DA-007, DA-008; reglas I-09, I-11, I-16; T-ID-19, T-ID-20, T-ID-37.
 *
 * Alcance E3.3: autenticación contra puertos de prueba sin bloqueo temporal
 * (LockoutPolicy se integra en E3.4) y sin evento LOGIN_SUCCEEDED (P-10 diferido).
 * No emite ni registra contraseñas, identificadores intentados no verificados ni sessionId.
 */
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { CredentialService } from "../../ports/outbound/credential-service";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import type { SessionService } from "../../ports/outbound/session-service";
import type { AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { createLoginResult, type LoginResult } from "../dto/login-result.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export type LoginFailureReason = "USER_NOT_FOUND" | "ACCOUNT_INACTIVE" | "INVALID_CREDENTIALS";

export interface LoginInput {
  readonly loginIdentifier: string;
  readonly password: string;
}

export interface LoginDependencies {
  readonly userRepository: UserRepository;
  readonly credentialService: CredentialService;
  readonly sessionService: SessionService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
}

const INVALID_CREDENTIALS_MESSAGE = "Credenciales inválidas o acceso no disponible";

export class Login {
  private readonly userRepository: UserRepository;
  private readonly credentialService: CredentialService;
  private readonly sessionService: SessionService;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;

  constructor(dependencies: LoginDependencies) {
    this.userRepository = dependencies.userRepository;
    this.credentialService = dependencies.credentialService;
    this.sessionService = dependencies.sessionService;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
  }

  async execute(input: LoginInput): Promise<LoginResult> {
    if (typeof input !== "object" || input === null) {
      throw new IdentityApplicationError("INVALID_INPUT", "Las credenciales de acceso son obligatorias", "input");
    }

    if (typeof input.loginIdentifier !== "string" || input.loginIdentifier.trim().length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "loginIdentifier es obligatorio", "loginIdentifier");
    }

    // No normalizar ni recortar `password`: los espacios forman parte de la credencial.
    if (typeof input.password !== "string" || input.password.length === 0) {
      throw new IdentityApplicationError("INVALID_INPUT", "password es obligatorio", "password");
    }

    const normalizedIdentifier = input.loginIdentifier.trim().toLowerCase();
    const user = await this.userRepository.findByLoginIdentifier(normalizedIdentifier);

    if (user === null) {
      throw await this.recordFailedLogin(null, "USER_NOT_FOUND");
    }

    if (user.status !== "ACTIVE") {
      throw await this.recordFailedLogin(user.id, "ACCOUNT_INACTIVE");
    }

    const validPassword = await this.credentialService.verifyPassword(user.id, input.password);
    if (!validPassword) {
      throw await this.recordFailedLogin(user.id, "INVALID_CREDENTIALS");
    }

    const issuedAt = this.clock.now();
    const { sessionId } = await this.sessionService.createSession({
      userId: user.id,
      issuedAt,
    });

    if (typeof sessionId !== "string" || sessionId.trim().length === 0) {
      throw new Error("SessionService devolvió un identificador de sesión inválido");
    }

    const actor: AuthenticatedActorContext = {
      actorId: user.id,
      actorRole: user.role,
      actorStatus: user.status,
    };

    return createLoginResult({
      sessionId,
      issuedAt,
      actor,
    });
  }

  private async recordFailedLogin(targetId: string | null, reason: LoginFailureReason): Promise<IdentityApplicationError> {
    await this.auditWriter.write({
      occurredAt: this.clock.now(),
      actorId: null,
      actorRole: null,
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "LOGIN_FAILED",
      targetId,
      previousValue: null,
      newValue: Object.freeze({ reason }),
    });

    return new IdentityApplicationError("INVALID_CREDENTIALS", INVALID_CREDENTIALS_MESSAGE);
  }
}
