/**
 * Política de bloqueo temporal por intentos fallidos consecutivos.
 *
 * Trazabilidad: RF-002 / CU-002 (E2, E3), corte mínimo RF-006; P-05 y P-06
 * aprobados en E2-A; IDENTITY_ACCESS_DESIGN.md v0.3 §6;
 * IDENTITY_IMPLEMENTATION_PLAN.md §5.3; reglas I-09, I-10, I-14.
 *
 * - El bloqueo temporal es independiente del estado administrativo
 *   (`ACTIVE` / `INACTIVE`): ninguna función de este archivo lo lee ni lo altera.
 * - La política es determinista: recibe explícitamente la hora (`now`) y la
 *   configuración; no lee el reloj global ni infraestructura (DA-005).
 * - El tipo y el validador de `LockoutPolicyConfig` pertenecen a Identity; la
 *   gestión y persistencia de los parámetros pertenecen a Configuration (§8.1).
 * - La atomicidad del contador bajo concurrencia corresponde al almacenamiento
 *   y se verifica en E5.
 */

const MILLISECONDS_PER_MINUTE = 60_000;

export const LOCKOUT_POLICY_LIMITS = Object.freeze({
  maxFailedAttempts: Object.freeze({ min: 3, default: 5, max: 10 }),
  lockoutDurationMinutes: Object.freeze({ min: 5, default: 15, max: 60 }),
});

export type LockoutPolicyErrorCode = "INVALID_SECURITY_POLICY" | "INVALID_LOCKOUT_STATE" | "INVALID_INPUT";

export class LockoutPolicyError extends Error {
  readonly code: LockoutPolicyErrorCode;
  readonly field: string;

  constructor(code: LockoutPolicyErrorCode, field: string, message: string) {
    super(message);
    this.name = "LockoutPolicyError";
    this.code = code;
    this.field = field;
  }
}

export interface LockoutPolicyConfig {
  readonly maxFailedAttempts: number;
  readonly lockoutDurationMinutes: number;
}

/** Condición temporal de bloqueo de una cuenta. `lockedUntil = null` indica que no existe bloqueo registrado. */
export interface LockoutState {
  readonly failedAttempts: number;
  readonly lockedUntil: Date | null;
}

export type PreAuthenticationDecision =
  | { readonly allowed: true; readonly state: LockoutState }
  | { readonly allowed: false; readonly reason: "LOCKED"; readonly lockApplied: boolean; readonly state: LockoutState };

export interface FailedAttemptResult {
  readonly state: LockoutState;
  readonly lockApplied: boolean;
}

function requireIntegerInRange(value: unknown, field: keyof typeof LOCKOUT_POLICY_LIMITS): number {
  const { min, max } = LOCKOUT_POLICY_LIMITS[field];
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new LockoutPolicyError(
      "INVALID_SECURITY_POLICY",
      field,
      `${field} debe ser un entero entre ${min} y ${max} (inclusive)`,
    );
  }
  return value;
}

function requireValidDate(value: unknown, field: string, code: LockoutPolicyErrorCode): Date {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    throw new LockoutPolicyError(code, field, `${field} debe ser una fecha válida`);
  }
  return new Date(value.getTime());
}

function buildState(failedAttempts: number, lockedUntil: Date | null): LockoutState {
  const lockedUntilMs = lockedUntil === null ? null : lockedUntil.getTime();
  return Object.freeze({
    failedAttempts,
    get lockedUntil(): Date | null {
      return lockedUntilMs === null ? null : new Date(lockedUntilMs);
    },
  });
}

/** Valida y construye una configuración de bloqueo (límites inclusivos P-05, solo enteros). */
export function createLockoutPolicyConfig(input: {
  maxFailedAttempts: unknown;
  lockoutDurationMinutes: unknown;
}): LockoutPolicyConfig {
  if (typeof input !== "object" || input === null) {
    throw new LockoutPolicyError("INVALID_SECURITY_POLICY", "config", "la configuración es obligatoria");
  }
  return Object.freeze({
    maxFailedAttempts: requireIntegerInRange(input.maxFailedAttempts, "maxFailedAttempts"),
    lockoutDurationMinutes: requireIntegerInRange(input.lockoutDurationMinutes, "lockoutDurationMinutes"),
  });
}

/** Valores predeterminados aprobados: 5 intentos y 15 minutos. */
export const DEFAULT_LOCKOUT_POLICY_CONFIG: LockoutPolicyConfig = createLockoutPolicyConfig({
  maxFailedAttempts: LOCKOUT_POLICY_LIMITS.maxFailedAttempts.default,
  lockoutDurationMinutes: LOCKOUT_POLICY_LIMITS.lockoutDurationMinutes.default,
});

/** Estado sin fallos ni bloqueo. */
export const INITIAL_LOCKOUT_STATE: LockoutState = buildState(0, null);

/** Valida y construye un estado de bloqueo (p. ej. al reconstituirlo desde persistencia). */
export function createLockoutState(input: { failedAttempts: unknown; lockedUntil: unknown }): LockoutState {
  if (typeof input !== "object" || input === null) {
    throw new LockoutPolicyError("INVALID_LOCKOUT_STATE", "state", "el estado de bloqueo es obligatorio");
  }
  const { failedAttempts, lockedUntil } = input;
  if (typeof failedAttempts !== "number" || !Number.isInteger(failedAttempts) || failedAttempts < 0) {
    throw new LockoutPolicyError(
      "INVALID_LOCKOUT_STATE",
      "failedAttempts",
      "failedAttempts debe ser un entero no negativo",
    );
  }
  const until = lockedUntil === null ? null : requireValidDate(lockedUntil, "lockedUntil", "INVALID_LOCKOUT_STATE");
  return buildState(failedAttempts, until);
}

function normalizeInputs(
  state: LockoutState,
  config: LockoutPolicyConfig,
  now: Date,
): { state: LockoutState; config: LockoutPolicyConfig; now: Date } {
  return {
    state: createLockoutState(state),
    config: createLockoutPolicyConfig(config),
    now: requireValidDate(now, "now", "INVALID_INPUT"),
  };
}

/** Bloqueo vigente: `now < lockedUntil`. Expirado: `now >= lockedUntil`. */
export function isLockActive(state: LockoutState, now: Date): boolean {
  const current = createLockoutState(state);
  const instant = requireValidDate(now, "now", "INVALID_INPUT");
  return current.lockedUntil !== null && instant.getTime() < current.lockedUntil.getTime();
}

function resetIfExpired(state: LockoutState, now: Date): LockoutState {
  if (state.lockedUntil !== null && now.getTime() >= state.lockedUntil.getTime()) {
    return INITIAL_LOCKOUT_STATE;
  }
  return state;
}

function lockFrom(failedAttempts: number, config: LockoutPolicyConfig, now: Date): LockoutState {
  return buildState(
    failedAttempts,
    new Date(now.getTime() + config.lockoutDurationMinutes * MILLISECONDS_PER_MINUTE),
  );
}

/**
 * Evaluación previa a la comprobación de credenciales. Debe invocarse antes de
 * evaluar la contraseña:
 *
 * 1. Bloqueo vigente → rechazo sin evaluar credenciales; el bloqueo no se extiende.
 * 2. Bloqueo expirado → el contador se reinicia antes de evaluar credenciales.
 * 3. Contador que ya alcanza el umbral vigente (p. ej. tras reducir el umbral)
 *    → bloqueo inmediato con la duración vigente y rechazo sin evaluar credenciales.
 */
export function evaluatePreAuthentication(
  state: LockoutState,
  config: LockoutPolicyConfig,
  now: Date,
): PreAuthenticationDecision {
  const input = normalizeInputs(state, config, now);

  if (isLockActive(input.state, input.now)) {
    return Object.freeze({ allowed: false, reason: "LOCKED", lockApplied: false, state: input.state });
  }

  const current = resetIfExpired(input.state, input.now);

  if (current.failedAttempts >= input.config.maxFailedAttempts) {
    return Object.freeze({
      allowed: false,
      reason: "LOCKED",
      lockApplied: true,
      state: lockFrom(current.failedAttempts, input.config, input.now),
    });
  }

  return Object.freeze({ allowed: true, state: current });
}

/**
 * Registra un intento fallido de credenciales. Al alcanzar el umbral
 * (`failedAttempts >= maxFailedAttempts`) aplica un bloqueo con la duración vigente.
 * Un bloqueo vigente no se recalcula ni se extiende.
 */
export function registerFailedAttempt(
  state: LockoutState,
  config: LockoutPolicyConfig,
  now: Date,
): FailedAttemptResult {
  const input = normalizeInputs(state, config, now);

  if (isLockActive(input.state, input.now)) {
    return Object.freeze({ state: input.state, lockApplied: false });
  }

  const failedAttempts = resetIfExpired(input.state, input.now).failedAttempts + 1;

  if (failedAttempts >= input.config.maxFailedAttempts) {
    return Object.freeze({ state: lockFrom(failedAttempts, input.config, input.now), lockApplied: true });
  }

  return Object.freeze({ state: buildState(failedAttempts, null), lockApplied: false });
}

/** Una autenticación exitosa reinicia el contador. */
export function registerSuccessfulAuthentication(): LockoutState {
  return INITIAL_LOCKOUT_STATE;
}

/**
 * Desbloqueo manual administrativo (`identity.users.unlock`, P-05/P-06):
 * `failedAttempts = 0` y `lockedUntil = null`. No recibe ni modifica el estado
 * administrativo de la cuenta; por tanto no reactiva cuentas `INACTIVE`.
 * La autorización y el evento `ACCOUNT_UNLOCKED` se coordinan en aplicación (E3).
 */
export function unlockAccount(): LockoutState {
  return INITIAL_LOCKOUT_STATE;
}
