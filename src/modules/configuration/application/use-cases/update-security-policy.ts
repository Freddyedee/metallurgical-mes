/**
 * Caso de uso UpdateSecurityPolicy (E3.6).
 *
 * Trazabilidad: RF-006 / CU-006 (corte mínimo, regla I-15), RF-002 / CU-002 (I-10, I-12),
 * RF-007 (SECURITY_POLICY_CHANGED y ACCESS_DENIED, regla I-16);
 * DA-002, DA-003, DA-004, DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §6 y §8.1;
 * Issue #2 (D1–D10 y C-01–C-07); T-ID-32, T-ID-33, T-ID-39, T-ID-45.
 */
import {
  LockoutPolicyError,
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";
import {
  isAuthorizationRejection,
  isRoleCode,
  type AuthorizationService,
  type VerifiedActor,
} from "@/modules/identity/ports/inbound/authorization-service";
import type { Clock } from "../../ports/outbound/clock";
import {
  SECURITY_POLICY_TARGET_ID,
  areSecurityPoliciesEqual,
  createSecurityPolicySnapshot,
  type ConfigurationSecurityPolicyReader,
  type SecurityPolicySnapshot,
} from "../../ports/outbound/configuration-security-policy-reader";
import {
  SecurityPolicyConflictError,
  SecurityPolicyPersistenceError,
  type SecurityPolicyWriter,
} from "../../ports/outbound/security-policy-writer";
import {
  createUpdateSecurityPolicyResult,
  type UpdateSecurityPolicyResult,
} from "../dto/security-policy.dto";
import { ConfigurationApplicationError } from "../errors/configuration-application-error";

export interface UpdateSecurityPolicyInput {
  readonly sessionId: string;
  readonly maxFailedAttempts: number;
  readonly lockoutDurationMinutes: number;
  readonly reason?: string | null;
}

export interface UpdateSecurityPolicyDependencies {
  readonly authorizationService: AuthorizationService;
  readonly securityPolicyReader: ConfigurationSecurityPolicyReader;
  readonly securityPolicyWriter: SecurityPolicyWriter;
  readonly clock: Clock;
}

const UNAUTHENTICATED_MESSAGE = "Sesión inválida o no autenticada";
const FORBIDDEN_UPDATE_MESSAGE = "El actor no tiene autorización para actualizar la política de seguridad";
const AUTHORIZATION_FAILURE_MESSAGE = "No fue posible verificar la autorización de la solicitud";
const POLICY_READ_FAILURE_MESSAGE = "No fue posible obtener una política de seguridad vigente válida";
const CLOCK_FAILURE_MESSAGE = "No fue posible obtener una marca temporal válida del servidor";
const JUSTIFICATION_REQUIRED_MESSAGE =
  "La justificación de modificación es obligatoria cuando cambia la política de seguridad";
const CONFLICT_MESSAGE =
  "La política de seguridad fue modificada concurrentemente; consulte los valores vigentes antes de reintentar";
const CONFIRMED_COMMIT_FAILURE_MESSAGE =
  "No fue posible confirmar la actualización de la política de seguridad";
const INDETERMINATE_COMMIT_FAILURE_MESSAGE =
  "El resultado de la confirmación de la política de seguridad es indeterminado; verifique el estado vigente";

export class UpdateSecurityPolicy {
  private readonly authorizationService: AuthorizationService;
  private readonly securityPolicyReader: ConfigurationSecurityPolicyReader;
  private readonly securityPolicyWriter: SecurityPolicyWriter;
  private readonly clock: Clock;

  constructor(dependencies: UpdateSecurityPolicyDependencies) {
    this.authorizationService = dependencies.authorizationService;
    this.securityPolicyReader = dependencies.securityPolicyReader;
    this.securityPolicyWriter = dependencies.securityPolicyWriter;
    this.clock = dependencies.clock;
  }

  async execute(input: UpdateSecurityPolicyInput): Promise<UpdateSecurityPolicyResult> {
    const isInputObject = typeof input === "object" && input !== null;
    const sessionId =
      isInputObject && typeof input.sessionId === "string" ? input.sessionId : "";

    // 1. Autorizar siempre primero en servidor, incluso si la solicitud resultará no-op (D3, C-08).
    const verifiedActor = await this.authorizeUpdate(sessionId);

    if (!isInputObject) {
      throw new ConfigurationApplicationError(
        "INVALID_INPUT",
        "Los datos de actualización de política son obligatorios",
        "input",
      );
    }

    // 2. Validar conjuntamente los dos parámetros reutilizando LockoutPolicyConfig (D1, CA-02).
    const requestedPolicy = this.validateRequestedPolicy(input);

    // 3. Leer y validar la instantánea vigente con su revisión opaca (D6, C-04, C-07).
    const currentSnapshot = await this.readValidatedSnapshot();

    // 4. Si no existen cambios efectivos, devolver resultado no-op sin exigir motivo ni escribir (D3).
    if (areSecurityPoliciesEqual(currentSnapshot.policy, requestedPolicy)) {
      return createUpdateSecurityPolicyResult({
        policy: currentSnapshot.policy,
        changed: false,
      });
    }

    // 5. Exigir justificación válida cuando cambia al menos un parámetro (D2).
    const normalizedReason = this.requireValidReason(input.reason);

    // 6. Obtener hora confiable del servidor y aislar referencia Date (C-02, C-07).
    const occurredAt = this.readValidatedNow();

    // 7. Confirmar atómicamente actualización y auditoría mediante fuente única de datos (C-01, C-04, C-07).
    const committedSnapshot = await this.commitAtomicChange({
      expectedCurrent: currentSnapshot,
      nextPolicy: requestedPolicy,
      actor: verifiedActor,
      reason: normalizedReason,
      occurredAt,
    });

    return createUpdateSecurityPolicyResult({
      policy: committedSnapshot.policy,
      changed: true,
    });
  }

  private async authorizeUpdate(sessionId: string): Promise<VerifiedActor> {
    let verifiedActor: VerifiedActor;
    try {
      verifiedActor = await this.authorizationService.authorize({
        sessionId,
        permission: "security.policy.update",
        targetId: SECURITY_POLICY_TARGET_ID,
      });
    } catch (error) {
      if (isAuthorizationRejection(error)) {
        if (error.code === "UNAUTHENTICATED") {
          throw new ConfigurationApplicationError("UNAUTHENTICATED", UNAUTHENTICATED_MESSAGE);
        }
        throw new ConfigurationApplicationError("FORBIDDEN", FORBIDDEN_UPDATE_MESSAGE);
      }
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        AUTHORIZATION_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }

    if (
      typeof verifiedActor !== "object" ||
      verifiedActor === null ||
      typeof verifiedActor.actorId !== "string" ||
      verifiedActor.actorId.trim().length === 0 ||
      !isRoleCode(verifiedActor.actorRole)
    ) {
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        AUTHORIZATION_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }

    return Object.freeze({
      actorId: verifiedActor.actorId.trim(),
      actorRole: verifiedActor.actorRole,
    });
  }

  private validateRequestedPolicy(input: UpdateSecurityPolicyInput): LockoutPolicyConfig {
    try {
      return createLockoutPolicyConfig({
        maxFailedAttempts: input.maxFailedAttempts,
        lockoutDurationMinutes: input.lockoutDurationMinutes,
      });
    } catch (error) {
      if (error instanceof LockoutPolicyError) {
        throw new ConfigurationApplicationError(
          "INVALID_SECURITY_POLICY",
          error.message,
          error.field,
        );
      }
      throw new ConfigurationApplicationError(
        "INVALID_SECURITY_POLICY",
        "Los parámetros de la política de seguridad son inválidos",
        "config",
      );
    }
  }

  private async readValidatedSnapshot(): Promise<SecurityPolicySnapshot> {
    try {
      const rawSnapshot = await this.securityPolicyReader.readCurrent();
      return createSecurityPolicySnapshot(rawSnapshot);
    } catch {
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        POLICY_READ_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }
  }

  private requireValidReason(reason: unknown): string {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      throw new ConfigurationApplicationError(
        "INVALID_INPUT",
        JUSTIFICATION_REQUIRED_MESSAGE,
        "reason",
      );
    }
    return reason.trim();
  }

  private readValidatedNow(): Date {
    try {
      const rawNow = this.clock.now();
      if (!(rawNow instanceof Date) || Number.isNaN(rawNow.getTime())) {
        throw new TypeError("Clock devolvió una fecha inválida");
      }
      return new Date(rawNow.getTime());
    } catch {
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        CLOCK_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }
  }

  private async commitAtomicChange(params: {
    readonly expectedCurrent: SecurityPolicySnapshot;
    readonly nextPolicy: LockoutPolicyConfig;
    readonly actor: VerifiedActor;
    readonly reason: string;
    readonly occurredAt: Date;
  }): Promise<SecurityPolicySnapshot> {
    let rawCommitted: SecurityPolicySnapshot;
    try {
      rawCommitted = await this.securityPolicyWriter.commitChange({
        expectedCurrent: params.expectedCurrent,
        nextPolicy: params.nextPolicy,
        audit: Object.freeze({
          occurredAt: new Date(params.occurredAt.getTime()),
          actorId: params.actor.actorId,
          actorRole: params.actor.actorRole,
          reason: params.reason,
        }),
      });
    } catch (error) {
      if (error instanceof SecurityPolicyConflictError) {
        throw new ConfigurationApplicationError("CONFLICT", CONFLICT_MESSAGE);
      }
      if (error instanceof SecurityPolicyPersistenceError && error.kind === "CONFIRMED_FAILURE") {
        throw new ConfigurationApplicationError(
          "DEPENDENCY_FAILURE",
          CONFIRMED_COMMIT_FAILURE_MESSAGE,
          undefined,
          "CONFIRMED_FAILURE",
        );
      }
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        INDETERMINATE_COMMIT_FAILURE_MESSAGE,
        undefined,
        "INDETERMINATE",
      );
    }

    try {
      return createSecurityPolicySnapshot(rawCommitted);
    } catch {
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        INDETERMINATE_COMMIT_FAILURE_MESSAGE,
        undefined,
        "INDETERMINATE",
      );
    }
  }
}
