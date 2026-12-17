/**
 * Puerto especializado de confirmación atómica de modificación de política de seguridad
 * y su evento obligatorio de auditoría.
 *
 * Trazabilidad: RF-006 / CU-006 (corte mínimo), RF-007 (I-16);
 * DA-002, DA-003, DA-004, DA-005, DA-006; IDENTITY_ACCESS_DESIGN.md v0.3 §8.1 y §10;
 * Issue #2 (E3.6 — D4, D5, D8, D9, D10, C-01, C-02, C-03, C-04, C-07).
 *
 * - Configuration posee los parámetros de seguridad y declara este puerto de salida.
 * - Audit conserva la propiedad lógica de la bitácora centralizada: el adaptador real (E5)
 *   confirmará la actualización de parámetros y la inserción append-only en la bitácora
 *   dentro de una única transacción.
 * - Fuente única de datos en el comando (C-01): sin duplicar actor, motivo ni valores
 *   anteriores/nuevos entre el comando y un evento preconstruido.
 */
import {
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";
import {
  isRoleCode,
  type RoleCode,
} from "@/modules/identity/ports/inbound/authorization-service";
import {
  SECURITY_POLICY_TARGET_ID,
  areSecurityPoliciesEqual,
  createSecurityPolicySnapshot,
  type SecurityPolicySnapshot,
} from "./configuration-security-policy-reader";

export { SECURITY_POLICY_TARGET_ID };
export type { SecurityPolicySnapshot };

export type ConfigurationAuditCategory = "TECHNICAL_GOVERNANCE_AND_MASTER_DATA";

export type ConfigurationAuditAction = "SECURITY_POLICY_CHANGED";

export interface SecurityPolicyAuditValues {
  readonly maxFailedAttempts: number;
  readonly lockoutDurationMinutes: number;
}

export interface SecurityPolicyChangeAuditMetadata {
  readonly occurredAt: Date;
  readonly actorId: string;
  readonly actorRole: RoleCode;
  readonly reason: string;
}

/**
 * Comando único para confirmación atómica (C-01, C-04).
 * Contiene exclusivamente el estado anterior esperado (con su revisión opaca),
 * la nueva política validada y los metadatos de auditoría sin campos redundantes.
 */
export interface CommitSecurityPolicyChangeCommand {
  readonly expectedCurrent: SecurityPolicySnapshot;
  readonly nextPolicy: LockoutPolicyConfig;
  readonly audit: SecurityPolicyChangeAuditMetadata;
}

export interface SecurityPolicyChangedAuditEvent {
  readonly occurredAt: Date;
  readonly actorId: string;
  readonly actorRole: RoleCode;
  readonly category: ConfigurationAuditCategory;
  readonly module: "configuration";
  readonly action: ConfigurationAuditAction;
  readonly targetId: typeof SECURITY_POLICY_TARGET_ID;
  readonly previousValue: SecurityPolicyAuditValues;
  readonly newValue: SecurityPolicyAuditValues;
  readonly reason: string;
}

/** Error contractual cuando la revisión o política vigente difiere del estado anterior esperado (C-04, C-07). */
export class SecurityPolicyConflictError extends Error {
  constructor(message = "La política de seguridad cambió respecto de la revisión esperada") {
    super(message);
    this.name = "SecurityPolicyConflictError";
  }
}

export type SecurityPolicyPersistenceFailureKind = "CONFIRMED_FAILURE" | "INDETERMINATE_OUTCOME";

/**
 * Error contractual de persistencia/auditoría que distingue fallos confirmados previos
 * a la confirmación respecto de resultados transaccionales indeterminados (D9, C-07).
 */
export class SecurityPolicyPersistenceError extends Error {
  readonly kind: SecurityPolicyPersistenceFailureKind;

  constructor(
    kind: SecurityPolicyPersistenceFailureKind,
    message = "Fallo al confirmar la actualización de la política de seguridad",
  ) {
    super(message);
    this.name = "SecurityPolicyPersistenceError";
    this.kind = kind;
  }
}

/**
 * Deriva un evento `SECURITY_POLICY_CHANGED` profundamente inmutable a partir de
 * la transición efectivamente confirmada, aislando `Date` y subobjetos (C-01, C-02).
 */
export function createSecurityPolicyChangedAuditEvent(params: {
  readonly previousPolicy: LockoutPolicyConfig;
  readonly nextPolicy: LockoutPolicyConfig;
  readonly audit: SecurityPolicyChangeAuditMetadata;
}): SecurityPolicyChangedAuditEvent {
  if (typeof params !== "object" || params === null) {
    throw new TypeError("Los datos del evento de auditoría son obligatorios");
  }

  const confirmedPrevious = createLockoutPolicyConfig(params.previousPolicy);
  const confirmedNext = createLockoutPolicyConfig(params.nextPolicy);

  if (areSecurityPoliciesEqual(confirmedPrevious, confirmedNext)) {
    throw new TypeError("SECURITY_POLICY_CHANGED requiere una modificación efectiva confirmada");
  }

  const { audit } = params;
  if (typeof audit !== "object" || audit === null) {
    throw new TypeError("Los metadatos de auditoría son obligatorios");
  }

  if (!(audit.occurredAt instanceof Date) || Number.isNaN(audit.occurredAt.getTime())) {
    throw new TypeError("occurredAt debe ser una fecha válida");
  }

  if (typeof audit.actorId !== "string" || audit.actorId.trim().length === 0) {
    throw new TypeError("actorId es obligatorio para registrar SECURITY_POLICY_CHANGED");
  }

  if (!isRoleCode(audit.actorRole)) {
    throw new TypeError("actorRole debe pertenecer al catálogo oficial de roles");
  }

  if (typeof audit.reason !== "string" || audit.reason.trim().length === 0) {
    throw new TypeError("reason es obligatorio para registrar SECURITY_POLICY_CHANGED");
  }

  const occurredAtMs = audit.occurredAt.getTime();
  const actorId = audit.actorId.trim();
  const actorRole = audit.actorRole;
  const reason = audit.reason.trim();
  const prevMaxFailedAttempts = confirmedPrevious.maxFailedAttempts;
  const prevLockoutDurationMinutes = confirmedPrevious.lockoutDurationMinutes;
  const nextMaxFailedAttempts = confirmedNext.maxFailedAttempts;
  const nextLockoutDurationMinutes = confirmedNext.lockoutDurationMinutes;

  return Object.freeze({
    get occurredAt(): Date {
      return new Date(occurredAtMs);
    },
    actorId,
    actorRole,
    category: "TECHNICAL_GOVERNANCE_AND_MASTER_DATA" as const,
    module: "configuration" as const,
    action: "SECURITY_POLICY_CHANGED" as const,
    targetId: SECURITY_POLICY_TARGET_ID,
    get previousValue(): SecurityPolicyAuditValues {
      return Object.freeze({
        maxFailedAttempts: prevMaxFailedAttempts,
        lockoutDurationMinutes: prevLockoutDurationMinutes,
      });
    },
    get newValue(): SecurityPolicyAuditValues {
      return Object.freeze({
        maxFailedAttempts: nextMaxFailedAttempts,
        lockoutDurationMinutes: nextLockoutDurationMinutes,
      });
    },
    reason,
  });
}

/**
 * Normaliza y valida defensivamente un comando de confirmación atómica antes de procesarlo,
 * aislando todas las referencias mutables (C-01, C-02, C-04).
 */
export function normalizeCommitSecurityPolicyChangeCommand(
  command: CommitSecurityPolicyChangeCommand,
): CommitSecurityPolicyChangeCommand {
  if (typeof command !== "object" || command === null) {
    throw new TypeError("El comando de actualización de política de seguridad es obligatorio");
  }

  const expectedCurrent = createSecurityPolicySnapshot(command.expectedCurrent);
  const nextPolicy = createLockoutPolicyConfig(command.nextPolicy);

  if (areSecurityPoliciesEqual(expectedCurrent.policy, nextPolicy)) {
    throw new TypeError("commitChange solo admite modificaciones efectivas de política");
  }

  const validatedEvent = createSecurityPolicyChangedAuditEvent({
    previousPolicy: expectedCurrent.policy,
    nextPolicy,
    audit: command.audit,
  });
  const occurredAtMs = validatedEvent.occurredAt.getTime();
  const nextMaxFailedAttempts = nextPolicy.maxFailedAttempts;
  const nextLockoutDurationMinutes = nextPolicy.lockoutDurationMinutes;

  return Object.freeze({
    expectedCurrent,
    get nextPolicy(): LockoutPolicyConfig {
      return Object.freeze({
        maxFailedAttempts: nextMaxFailedAttempts,
        lockoutDurationMinutes: nextLockoutDurationMinutes,
      });
    },
    audit: Object.freeze({
      get occurredAt(): Date {
        return new Date(occurredAtMs);
      },
      actorId: validatedEvent.actorId,
      actorRole: validatedEvent.actorRole,
      reason: validatedEvent.reason,
    }),
  });
}

export interface SecurityPolicyWriter {
  commitChange(command: CommitSecurityPolicyChangeCommand): Promise<SecurityPolicySnapshot>;
}
