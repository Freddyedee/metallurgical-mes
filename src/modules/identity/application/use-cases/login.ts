/**
 * Caso de uso Login (E3.3 + integración de bloqueo temporal E3.4).
 *
 * Trazabilidad: RF-002 / CU-002; corte mínimo RF-006 y RF-007
 * (LOGIN_FAILED, ACCOUNT_LOCKED); P-05 y P-06 aprobados en E2-A;
 * DA-005, DA-006, DA-007, DA-008; reglas I-09, I-10, I-11, I-14, I-16;
 * T-ID-19, T-ID-20, T-ID-21, T-ID-22, T-ID-23, T-ID-24, T-ID-37, T-ID-39.
 *
 * Sin evento LOGIN_SUCCEEDED (P-10 diferido). No emite ni registra contraseñas,
 * identificadores intentados no verificados ni sessionId.
 */
import {
  INITIAL_LOCKOUT_STATE,
  LockoutPolicyError,
  createLockoutPolicyConfig,
  evaluatePreAuthentication,
  registerFailedAttempt,
  registerSuccessfulAuthentication,
  type LockoutPolicyConfig,
  type LockoutState,
} from "../../domain/lockout-policy";
import type { AuditWriter } from "../../ports/outbound/audit-writer";
import type { Clock } from "../../ports/outbound/clock";
import type { CredentialService } from "../../ports/outbound/credential-service";
import type { LockoutStateRepository } from "../../ports/outbound/repositories/lockout-state-repository";
import type { UserRepository } from "../../ports/outbound/repositories/user-repository";
import {
  SecurityPolicyUnavailableError,
  type SecurityPolicyReader,
} from "../../ports/outbound/security-policy-reader";
import type { SessionService } from "../../ports/outbound/session-service";
import type { TransactionRunner } from "../../ports/outbound/transaction-runner";
import type { AuthenticatedActorContext } from "../context/authenticated-actor-context";
import { createLoginResult, type LoginResult } from "../dto/login-result.dto";
import { IdentityApplicationError } from "../errors/identity-application-error";

export type LoginFailureReason =
  | "USER_NOT_FOUND"
  | "ACCOUNT_INACTIVE"
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_LOCKED";

export interface LoginInput {
  readonly loginIdentifier: string;
  readonly password: string;
}

export interface LoginDependencies {
  readonly userRepository: UserRepository;
  readonly lockoutStateRepository: LockoutStateRepository;
  readonly securityPolicyReader: SecurityPolicyReader;
  readonly credentialService: CredentialService;
  readonly sessionService: SessionService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
  readonly transactionRunner: TransactionRunner;
}

const INVALID_CREDENTIALS_MESSAGE = "Credenciales inválidas o acceso no disponible";
const SECURITY_POLICY_UNAVAILABLE_MESSAGE = "No es posible verificar la política de seguridad vigente";

function toAuditLockoutSnapshot(state: LockoutState): Readonly<Record<string, unknown>> {
  return Object.freeze({
    failedAttempts: state.failedAttempts,
    lockedUntil: state.lockedUntil === null ? null : state.lockedUntil.toISOString(),
  });
}

type LoginTxOutcome =
  | { readonly ok: true; readonly result: LoginResult }
  | { readonly ok: false; readonly error: IdentityApplicationError; readonly runDummyVerify: boolean };

export class Login {
  private readonly userRepository: UserRepository;
  private readonly lockoutStateRepository: LockoutStateRepository;
  private readonly securityPolicyReader: SecurityPolicyReader;
  private readonly credentialService: CredentialService;
  private readonly sessionService: SessionService;
  private readonly auditWriter: AuditWriter;
  private readonly clock: Clock;
  private readonly transactionRunner: TransactionRunner;

  constructor(dependencies: LoginDependencies) {
    this.userRepository = dependencies.userRepository;
    this.lockoutStateRepository = dependencies.lockoutStateRepository;
    this.securityPolicyReader = dependencies.securityPolicyReader;
    this.credentialService = dependencies.credentialService;
    this.sessionService = dependencies.sessionService;
    this.auditWriter = dependencies.auditWriter;
    this.clock = dependencies.clock;
    this.transactionRunner = dependencies.transactionRunner;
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
    const candidateUser = await this.userRepository.findByLoginIdentifier(normalizedIdentifier);

    if (candidateUser === null) {
      await this.runDummyVerify(input.password);
      throw await this.recordFailedLogin(this.clock.now(), null, "USER_NOT_FOUND");
    }

    // E4 D3 / C-E4-04: las actualizaciones de bloqueo y eventos LOGIN_FAILED/ACCOUNT_LOCKED
    // se confirman (COMMIT) antes de lanzar INVALID_CREDENTIALS al llamador.
    const outcome = await this.transactionRunner.runInTransaction<LoginTxOutcome>(async () => {
      const user = await this.userRepository.findByIdForUpdate(candidateUser.id);
      if (user === null) {
        const error = await this.recordFailedLogin(this.clock.now(), null, "USER_NOT_FOUND");
        return { ok: false, error, runDummyVerify: true };
      }

      if (user.status !== "ACTIVE") {
        const error = await this.recordFailedLogin(this.clock.now(), user.id, "ACCOUNT_INACTIVE");
        return { ok: false, error, runDummyVerify: true };
      }

      const now = this.clock.now();
      const policyConfig = await this.readValidLockoutPolicy();
      const currentLockoutState = (await this.lockoutStateRepository.findByUserId(user.id)) ?? INITIAL_LOCKOUT_STATE;
      const preAuth = evaluatePreAuthentication(currentLockoutState, policyConfig, now);

      if (!preAuth.allowed) {
        if (preAuth.lockApplied) {
          await this.lockoutStateRepository.save(user.id, preAuth.state);
          await this.recordAccountLocked(now, user.id, currentLockoutState, preAuth.state);
        }
        const error = await this.recordFailedLogin(now, user.id, "ACCOUNT_LOCKED");
        return { ok: false, error, runDummyVerify: true };
      }

      const validPassword = await this.credentialService.verifyPassword(user.id, input.password);
      if (!validPassword) {
        const failedResult = registerFailedAttempt(preAuth.state, policyConfig, now);
        await this.lockoutStateRepository.save(user.id, failedResult.state);
        const failureError = await this.recordFailedLogin(now, user.id, "INVALID_CREDENTIALS");
        if (failedResult.lockApplied) {
          await this.recordAccountLocked(now, user.id, currentLockoutState, failedResult.state);
        }
        return { ok: false, error: failureError, runDummyVerify: false };
      }

      const resetState = registerSuccessfulAuthentication();
      if (
        currentLockoutState.failedAttempts !== resetState.failedAttempts ||
        currentLockoutState.lockedUntil !== resetState.lockedUntil
      ) {
        await this.lockoutStateRepository.save(user.id, resetState);
      }

      const { sessionId } = await this.sessionService.createSession({
        userId: user.id,
        issuedAt: now,
      });

      if (typeof sessionId !== "string" || sessionId.trim().length === 0) {
        throw new Error("SessionService devolvió un identificador de sesión inválido");
      }

      const actor: AuthenticatedActorContext = {
        actorId: user.id,
        actorRole: user.role,
        actorStatus: user.status,
      };

      return {
        ok: true,
        result: createLoginResult({
          sessionId,
          issuedAt: now,
          actor,
        }),
      };
    });

    if (!outcome.ok) {
      if (outcome.runDummyVerify) {
        await this.runDummyVerify(input.password);
      }
      throw outcome.error;
    }

    return outcome.result;
  }

  private async runDummyVerify(plainPassword: string): Promise<void> {
    if (typeof this.credentialService.verifyAgainstDummy === "function") {
      await this.credentialService.verifyAgainstDummy(plainPassword);
    }
  }

  private async readValidLockoutPolicy(): Promise<LockoutPolicyConfig> {
    try {
      return createLockoutPolicyConfig(await this.securityPolicyReader.getLockoutPolicy());
    } catch (error) {
      if (error instanceof IdentityApplicationError) {
        throw error;
      }
      if (
        error instanceof SecurityPolicyUnavailableError ||
        error instanceof LockoutPolicyError ||
        !(error instanceof Error) ||
        error.constructor !== Error
      ) {
        throw new IdentityApplicationError("DEPENDENCY_FAILURE", SECURITY_POLICY_UNAVAILABLE_MESSAGE);
      }
      throw error;
    }
  }

  private async recordFailedLogin(
    occurredAt: Date,
    targetId: string | null,
    reason: LoginFailureReason,
  ): Promise<IdentityApplicationError> {
    await this.auditWriter.write({
      occurredAt,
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

  private async recordAccountLocked(
    occurredAt: Date,
    targetId: string,
    previousState: LockoutState,
    newState: LockoutState,
  ): Promise<void> {
    await this.auditWriter.write({
      occurredAt,
      actorId: null,
      actorRole: null,
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "ACCOUNT_LOCKED",
      targetId,
      previousValue: toAuditLockoutSnapshot(previousState),
      newValue: toAuditLockoutSnapshot(newState),
    });
  }
}
