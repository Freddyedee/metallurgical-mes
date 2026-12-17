/**
 * Doble en memoria para lectura y confirmación atómica de la política de seguridad (E3.6).
 *
 * Trazabilidad: Issue #2 (D5, D8, D9, D10, C-01, C-02, C-04, C-05, C-07).
 *
 * - Representa la política vigente, su revisión opaca y el historial de eventos
 *   `SECURITY_POLICY_CHANGED` como un único estado lógico inmutable (`LogicalStoreState`).
 * - Prepara un estado candidato completo y simula fallos de escritura, auditoría y
 *   confirmación ANTES de sustituir la referencia `this.state`, evitando efectos
 *   parciales o eventos de éxito falsos ante fallos confirmados (C-05).
 * - Nota de alcance (D9): verifica orquestación y contrato lógico; la atomicidad,
 *   aislamiento y durabilidad reales frente a fallos físicos corresponden a PostgreSQL en E5.
 */
import {
  areSecurityPoliciesEqual,
  createSecurityPolicySnapshot,
  type ConfigurationSecurityPolicyReader,
  type SecurityPolicySnapshot,
} from "@/modules/configuration/ports/outbound/configuration-security-policy-reader";
import {
  SecurityPolicyConflictError,
  SecurityPolicyPersistenceError,
  createSecurityPolicyChangedAuditEvent,
  normalizeCommitSecurityPolicyChangeCommand,
  type CommitSecurityPolicyChangeCommand,
  type SecurityPolicyChangedAuditEvent,
  type SecurityPolicyWriter,
} from "@/modules/configuration/ports/outbound/security-policy-writer";
import {
  DEFAULT_LOCKOUT_POLICY_CONFIG,
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";

type SimulatedWriteFailureMode =
  | "POLICY_WRITE"
  | "AUDIT_WRITE"
  | "COMMIT_CONFIRMED"
  | "COMMIT_INDETERMINATE";

interface LogicalStoreState {
  readonly policy: LockoutPolicyConfig;
  readonly revision: string;
  readonly sequence: number;
  readonly auditTrail: readonly SecurityPolicyChangedAuditEvent[];
}

function buildRevisionToken(sequence: number): string {
  return `sp-rev-${sequence}`;
}

function cloneAuditEvent(event: SecurityPolicyChangedAuditEvent): SecurityPolicyChangedAuditEvent {
  return createSecurityPolicyChangedAuditEvent({
    previousPolicy: event.previousValue,
    nextPolicy: event.newValue,
    audit: {
      occurredAt: event.occurredAt,
      actorId: event.actorId,
      actorRole: event.actorRole,
      reason: event.reason,
    },
  });
}

function createLogicalState(params: {
  readonly policy: LockoutPolicyConfig;
  readonly sequence: number;
  readonly auditTrail: readonly SecurityPolicyChangedAuditEvent[];
}): LogicalStoreState {
  const validatedPolicy = createLockoutPolicyConfig(params.policy);
  const maxFailedAttempts = validatedPolicy.maxFailedAttempts;
  const lockoutDurationMinutes = validatedPolicy.lockoutDurationMinutes;
  const revision = buildRevisionToken(params.sequence);
  const clonedTrail = Object.freeze(params.auditTrail.map(cloneAuditEvent));

  return Object.freeze({
    get policy(): LockoutPolicyConfig {
      return Object.freeze({
        maxFailedAttempts,
        lockoutDurationMinutes,
      });
    },
    revision,
    sequence: params.sequence,
    auditTrail: clonedTrail,
  });
}

export class InMemorySecurityPolicyStore
  implements ConfigurationSecurityPolicyReader, SecurityPolicyWriter
{
  private state: LogicalStoreState;
  private nextReadError: Error | null = null;
  private nextCorruptSnapshot: unknown | undefined = undefined;
  private nextWriteFailure:
    | { readonly mode: SimulatedWriteFailureMode; readonly customError?: Error }
    | { readonly mode: "CUSTOM_ERROR"; readonly customError: Error }
    | null = null;
  private readCalls = 0;
  private commitCalls = 0;
  private readonly observedCommands: CommitSecurityPolicyChangeCommand[] = [];

  constructor(initialPolicy: LockoutPolicyConfig = DEFAULT_LOCKOUT_POLICY_CONFIG) {
    this.state = createLogicalState({
      policy: initialPolicy,
      sequence: 1,
      auditTrail: [],
    });
  }

  async readCurrent(): Promise<SecurityPolicySnapshot> {
    this.readCalls += 1;

    if (this.nextReadError !== null) {
      const errorToThrow = this.nextReadError;
      this.nextReadError = null;
      throw errorToThrow;
    }

    if (this.nextCorruptSnapshot !== undefined) {
      const corrupt = this.nextCorruptSnapshot;
      this.nextCorruptSnapshot = undefined;
      return corrupt as SecurityPolicySnapshot;
    }

    return createSecurityPolicySnapshot({
      policy: this.state.policy,
      revision: this.state.revision,
    });
  }

  async commitChange(command: CommitSecurityPolicyChangeCommand): Promise<SecurityPolicySnapshot> {
    this.commitCalls += 1;
    const normalized = normalizeCommitSecurityPolicyChangeCommand(command);
    this.observedCommands.push(normalized);

    if (
      normalized.expectedCurrent.revision !== this.state.revision ||
      !areSecurityPoliciesEqual(normalized.expectedCurrent.policy, this.state.policy)
    ) {
      throw new SecurityPolicyConflictError(
        "La revisión o el estado vigente de la política no coinciden con la instantánea esperada",
      );
    }

    const pendingFailure = this.nextWriteFailure;
    this.nextWriteFailure = null;

    // Fase 1: preparar actualización candidata de política sin mutar `this.state`.
    if (pendingFailure?.mode === "POLICY_WRITE") {
      throw new SecurityPolicyPersistenceError(
        "CONFIRMED_FAILURE",
        "Fallo simulado al escribir la política de seguridad",
      );
    }

    const nextSequence = this.state.sequence + 1;
    const candidatePolicy = createLockoutPolicyConfig(normalized.nextPolicy);

    // Fase 2: preparar registro candidato de auditoría sin mutar `this.state`.
    if (pendingFailure?.mode === "AUDIT_WRITE") {
      throw new SecurityPolicyPersistenceError(
        "CONFIRMED_FAILURE",
        "Fallo simulado al registrar SECURITY_POLICY_CHANGED en auditoría",
      );
    }

    const candidateEvent = createSecurityPolicyChangedAuditEvent({
      previousPolicy: this.state.policy,
      nextPolicy: candidatePolicy,
      audit: normalized.audit,
    });

    const candidateState = createLogicalState({
      policy: candidatePolicy,
      sequence: nextSequence,
      auditTrail: [...this.state.auditTrail, candidateEvent],
    });

    // Fase 3: simular fallo en la confirmación conjunta antes de publicar `candidateState`.
    if (pendingFailure?.mode === "COMMIT_CONFIRMED") {
      throw new SecurityPolicyPersistenceError(
        "CONFIRMED_FAILURE",
        "Fallo confirmado antes de completar la confirmación atómica",
      );
    }

    if (pendingFailure?.mode === "COMMIT_INDETERMINATE") {
      throw new SecurityPolicyPersistenceError(
        "INDETERMINATE_OUTCOME",
        "Fallo de comunicación simulado con resultado transaccional indeterminado",
      );
    }

    if (pendingFailure?.mode === "CUSTOM_ERROR") {
      throw pendingFailure.customError;
    }

    // Fase 4: confirmación atómica en memoria mediante sustitución única de referencia.
    this.state = candidateState;

    return createSecurityPolicySnapshot({
      policy: this.state.policy,
      revision: this.state.revision,
    });
  }

  seedPolicy(policy: LockoutPolicyConfig): void {
    this.state = createLogicalState({
      policy,
      sequence: 1,
      auditTrail: [],
    });
  }

  failNextReadWith(error: Error): void {
    this.nextReadError = error;
  }

  returnCorruptSnapshotOnNextRead(corruptValue: unknown): void {
    this.nextCorruptSnapshot = corruptValue;
  }

  failNextPolicyWrite(): void {
    this.nextWriteFailure = { mode: "POLICY_WRITE" };
  }

  failNextAuditWrite(): void {
    this.nextWriteFailure = { mode: "AUDIT_WRITE" };
  }

  failNextCommitConfirmed(): void {
    this.nextWriteFailure = { mode: "COMMIT_CONFIRMED" };
  }

  failNextCommitIndeterminate(): void {
    this.nextWriteFailure = { mode: "COMMIT_INDETERMINATE" };
  }

  failNextCommitUnexpected(error: Error): void {
    this.nextWriteFailure = { mode: "CUSTOM_ERROR", customError: error };
  }

  get readCount(): number {
    return this.readCalls;
  }

  get commitCount(): number {
    return this.commitCalls;
  }

  get lastCommands(): readonly CommitSecurityPolicyChangeCommand[] {
    return Object.freeze([...this.observedCommands]);
  }

  get committedAuditEvents(): readonly SecurityPolicyChangedAuditEvent[] {
    return Object.freeze(this.state.auditTrail.map(cloneAuditEvent));
  }
}
