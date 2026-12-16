/**
 * Pruebas unitarias puras de la política de bloqueo temporal (E2).
 *
 * Trazabilidad: RF-002 / CU-002 (E2, E3), RF-006 (corte mínimo); P-05 y P-06;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §6 y §11.1; IDENTITY_IMPLEMENTATION_PLAN.md §5.3 y §11.1.
 * T-ID (nivel U): T-ID-21, T-ID-22, T-ID-23, T-ID-24, T-ID-28, T-ID-33, T-ID-45.
 *
 * Fuera de alcance: atomicidad bajo concurrencia (T-ID-25, E5), autorización y
 * evento ACCOUNT_UNLOCKED (T-ID-26/27, E3), persistencia de la configuración (Configuration).
 */
import { describe, expect, it } from "vitest";

import {
  DEFAULT_LOCKOUT_POLICY_CONFIG,
  INITIAL_LOCKOUT_STATE,
  LOCKOUT_POLICY_LIMITS,
  LockoutPolicyError,
  createLockoutPolicyConfig,
  createLockoutState,
  evaluatePreAuthentication,
  isLockActive,
  registerFailedAttempt,
  registerSuccessfulAuthentication,
  unlockAccount,
  type LockoutPolicyConfig,
  type LockoutState,
} from "@/modules/identity/domain/lockout-policy";
import { User } from "@/modules/identity/domain/user";

const T0 = new Date("2026-12-15T15:00:00.000Z");
const MINUTE = 60_000;

function at(minutesAfterT0: number, extraMs = 0): Date {
  return new Date(T0.getTime() + minutesAfterT0 * MINUTE + extraMs);
}

function captureError(action: () => unknown): unknown {
  try {
    action();
  } catch (error) {
    return error;
  }
  throw new Error("Se esperaba que la operación lanzara un error");
}

function expectPolicyError(action: () => unknown, code: LockoutPolicyError["code"], field: string): void {
  const error = captureError(action);
  expect(error).toBeInstanceOf(LockoutPolicyError);
  expect((error as LockoutPolicyError).code).toBe(code);
  expect((error as LockoutPolicyError).field).toBe(field);
}

function failTimes(times: number, config: LockoutPolicyConfig, now: Date, from: LockoutState = INITIAL_LOCKOUT_STATE) {
  let state = from;
  let lockApplied = false;
  for (let i = 0; i < times; i += 1) {
    ({ state, lockApplied } = registerFailedAttempt(state, config, now));
  }
  return { state, lockApplied };
}

describe("LockoutPolicyConfig — valores y límites aprobados (P-05, T-ID-33)", () => {
  it("usa 5 intentos y 15 minutos como valores predeterminados", () => {
    expect(DEFAULT_LOCKOUT_POLICY_CONFIG).toEqual({ maxFailedAttempts: 5, lockoutDurationMinutes: 15 });
  });

  it("publica los límites inclusivos 3/5/10 y 5/15/60", () => {
    expect(LOCKOUT_POLICY_LIMITS).toEqual({
      maxFailedAttempts: { min: 3, default: 5, max: 10 },
      lockoutDurationMinutes: { min: 5, default: 15, max: 60 },
    });
  });

  it.each([
    [3, 5],
    [10, 60],
    [7, 30],
  ])("acepta valores enteros dentro de los límites inclusivos (%i, %i)", (maxFailedAttempts, lockoutDurationMinutes) => {
    expect(createLockoutPolicyConfig({ maxFailedAttempts, lockoutDurationMinutes })).toEqual({
      maxFailedAttempts,
      lockoutDurationMinutes,
    });
  });

  it.each([2, 11, 0, -1, 4.5, Number.NaN, Number.POSITIVE_INFINITY, "5", null, undefined])(
    "rechaza maxFailedAttempts no entero o fuera de rango (%j)",
    (maxFailedAttempts) => {
      expectPolicyError(
        () => createLockoutPolicyConfig({ maxFailedAttempts, lockoutDurationMinutes: 15 }),
        "INVALID_SECURITY_POLICY",
        "maxFailedAttempts",
      );
    },
  );

  it.each([4, 61, 0, -15, 15.5, Number.NaN, "15", null, undefined])(
    "rechaza lockoutDurationMinutes no entero o fuera de rango (%j)",
    (lockoutDurationMinutes) => {
      expectPolicyError(
        () => createLockoutPolicyConfig({ maxFailedAttempts: 5, lockoutDurationMinutes }),
        "INVALID_SECURITY_POLICY",
        "lockoutDurationMinutes",
      );
    },
  );

  it("la configuración, los límites y el estado inicial están congelados", () => {
    expect(Object.isFrozen(DEFAULT_LOCKOUT_POLICY_CONFIG)).toBe(true);
    expect(Object.isFrozen(LOCKOUT_POLICY_LIMITS)).toBe(true);
    expect(Object.isFrozen(LOCKOUT_POLICY_LIMITS.maxFailedAttempts)).toBe(true);
    expect(Object.isFrozen(INITIAL_LOCKOUT_STATE)).toBe(true);
    expect(() => {
      (DEFAULT_LOCKOUT_POLICY_CONFIG as { maxFailedAttempts: number }).maxFailedAttempts = 100;
    }).toThrow(TypeError);
  });
});

describe("LockoutState — validación de entradas", () => {
  it("rechaza contadores negativos o no enteros y fechas inválidas", () => {
    expectPolicyError(() => createLockoutState({ failedAttempts: -1, lockedUntil: null }), "INVALID_LOCKOUT_STATE", "failedAttempts");
    expectPolicyError(() => createLockoutState({ failedAttempts: 1.5, lockedUntil: null }), "INVALID_LOCKOUT_STATE", "failedAttempts");
    expectPolicyError(
      () => createLockoutState({ failedAttempts: 0, lockedUntil: new Date("invalid") }),
      "INVALID_LOCKOUT_STATE",
      "lockedUntil",
    );
    expectPolicyError(
      () => createLockoutState({ failedAttempts: 0, lockedUntil: "2026-12-15T15:00:00Z" }),
      "INVALID_LOCKOUT_STATE",
      "lockedUntil",
    );
  });

  it("rechaza una hora de evaluación inválida", () => {
    expectPolicyError(
      () => evaluatePreAuthentication(INITIAL_LOCKOUT_STATE, DEFAULT_LOCKOUT_POLICY_CONFIG, new Date("invalid")),
      "INVALID_INPUT",
      "now",
    );
  });

  it("rechaza una configuración fuera de rango recibida por la política", () => {
    expectPolicyError(
      () => registerFailedAttempt(INITIAL_LOCKOUT_STATE, { maxFailedAttempts: 1, lockoutDurationMinutes: 15 }, T0),
      "INVALID_SECURITY_POLICY",
      "maxFailedAttempts",
    );
  });

  it("copia la fecha recibida para evitar mutaciones externas", () => {
    const external = at(15);
    const state = createLockoutState({ failedAttempts: 5, lockedUntil: external });
    external.setTime(T0.getTime());
    expect(state.lockedUntil?.getTime()).toBe(at(15).getTime());
  });

  it("impide alterar el estado mediante setTime() sobre la fecha leída de state.lockedUntil en createLockoutState", () => {
    const state = createLockoutState({ failedAttempts: 5, lockedUntil: at(15) });
    const firstRead = state.lockedUntil;

    expect(firstRead).not.toBeNull();
    firstRead!.setTime(0);
    state.lockedUntil!.setTime(Number.NaN);

    const secondRead = state.lockedUntil;
    expect(secondRead).not.toBe(firstRead);
    expect(secondRead?.getTime()).toBe(at(15).getTime());
    expect(Object.isFrozen(state)).toBe(true);
    expect(Object.keys(state).sort()).toEqual(["failedAttempts", "lockedUntil"]);
  });

  it("protege lockedUntil frente a setTime() en todas las transiciones que devuelven estado bloqueado", () => {
    const fromThreshold = failTimes(5, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    const fromWhileLocked = registerFailedAttempt(fromThreshold, DEFAULT_LOCKOUT_POLICY_CONFIG, at(5)).state;
    const fromPreAuthActive = evaluatePreAuthentication(fromThreshold, DEFAULT_LOCKOUT_POLICY_CONFIG, at(5)).state;
    const accumulated = failTimes(4, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    const reducedConfig = createLockoutPolicyConfig({ maxFailedAttempts: 3, lockoutDurationMinutes: 20 });
    const fromReducedThreshold = evaluatePreAuthentication(accumulated, reducedConfig, at(1)).state;

    const cases: ReadonlyArray<readonly [LockoutState, number]> = [
      [fromThreshold, at(15).getTime()],
      [fromWhileLocked, at(15).getTime()],
      [fromPreAuthActive, at(15).getTime()],
      [fromReducedThreshold, at(21).getTime()],
    ];

    for (const [lockedState, expectedMs] of cases) {
      const leakedDate = lockedState.lockedUntil;
      expect(leakedDate).not.toBeNull();
      leakedDate!.setTime(0);

      expect(lockedState.lockedUntil?.getTime()).toBe(expectedMs);
      expect(Object.isFrozen(lockedState)).toBe(true);
    }
  });

  it("mantiene evaluaciones de bloqueo y expiración exactas tras mutar fechas obtenidas de lockedUntil", () => {
    const locked = failTimes(5, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    locked.lockedUntil!.setTime(T0.getTime());

    expect(isLockActive(locked, at(15, -1))).toBe(true);
    const beforeExpiry = evaluatePreAuthentication(locked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(15, -1));
    expect(beforeExpiry.allowed).toBe(false);
    expect(beforeExpiry.state.lockedUntil?.getTime()).toBe(at(15).getTime());

    beforeExpiry.state.lockedUntil!.setTime(at(120).getTime());
    const atExpiry = evaluatePreAuthentication(beforeExpiry.state, DEFAULT_LOCKOUT_POLICY_CONFIG, at(15));
    expect(atExpiry).toEqual({ allowed: true, state: INITIAL_LOCKOUT_STATE });
  });

  it("devuelve null en lockedUntil para todos los estados sin bloqueo", () => {
    const partialFail = registerFailedAttempt(INITIAL_LOCKOUT_STATE, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    const expiredEval = evaluatePreAuthentication(
      createLockoutState({ failedAttempts: 5, lockedUntil: at(15) }),
      DEFAULT_LOCKOUT_POLICY_CONFIG,
      at(15),
    ).state;

    for (const unlockedState of [
      INITIAL_LOCKOUT_STATE,
      createLockoutState({ failedAttempts: 2, lockedUntil: null }),
      partialFail,
      expiredEval,
      registerSuccessfulAuthentication(),
      unlockAccount(),
    ]) {
      expect(unlockedState.lockedUntil).toBeNull();
      expect(Object.isFrozen(unlockedState)).toBe(true);
    }
  });
});

describe("Umbral de bloqueo failedAttempts >= maxFailedAttempts (T-ID-21)", () => {
  it("no bloquea por debajo del umbral", () => {
    const { state, lockApplied } = failTimes(4, DEFAULT_LOCKOUT_POLICY_CONFIG, T0);
    expect(state).toEqual({ failedAttempts: 4, lockedUntil: null });
    expect(lockApplied).toBe(false);
  });

  it("bloquea exactamente al alcanzar el umbral, con la duración vigente", () => {
    const { state, lockApplied } = failTimes(5, DEFAULT_LOCKOUT_POLICY_CONFIG, T0);
    expect(lockApplied).toBe(true);
    expect(state.failedAttempts).toBe(5);
    expect(state.lockedUntil?.getTime()).toBe(at(15).getTime());
  });

  it("respeta umbral y duración configurados (3 intentos, 60 minutos)", () => {
    const config = createLockoutPolicyConfig({ maxFailedAttempts: 3, lockoutDurationMinutes: 60 });
    const { state, lockApplied } = failTimes(3, config, T0);
    expect(lockApplied).toBe(true);
    expect(state.lockedUntil?.getTime()).toBe(at(60).getTime());
  });

  it("un fallo adicional durante el bloqueo vigente no lo recalcula ni lo extiende", () => {
    const locked = failTimes(5, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    const result = registerFailedAttempt(locked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(10));
    expect(result.lockApplied).toBe(false);
    expect(result.state).toEqual(locked);
  });
});

describe("Bloqueo vigente y expiración (T-ID-22, T-ID-23)", () => {
  const locked = createLockoutState({ failedAttempts: 5, lockedUntil: at(15) });

  it("rechaza la autenticación antes de evaluar credenciales mientras now < lockedUntil", () => {
    const decision = evaluatePreAuthentication(locked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(15, -1));
    expect(decision).toEqual({ allowed: false, reason: "LOCKED", lockApplied: false, state: locked });
    expect(isLockActive(locked, at(15, -1))).toBe(true);
  });

  it("considera expirado el bloqueo exactamente en now === lockedUntil y reinicia el contador antes de evaluar", () => {
    expect(isLockActive(locked, at(15))).toBe(false);
    const decision = evaluatePreAuthentication(locked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(15));
    expect(decision).toEqual({ allowed: true, state: INITIAL_LOCKOUT_STATE });
  });

  it("permite evaluar credenciales después de lockedUntil con el contador reiniciado", () => {
    const decision = evaluatePreAuthentication(locked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(16));
    expect(decision).toEqual({ allowed: true, state: INITIAL_LOCKOUT_STATE });
  });

  it("tras la expiración, un nuevo fallo inicia un conteo desde el primer intento", () => {
    const { state } = evaluatePreAuthentication(locked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(15));
    const result = registerFailedAttempt(state, DEFAULT_LOCKOUT_POLICY_CONFIG, at(15));
    expect(result.state).toEqual({ failedAttempts: 1, lockedUntil: null });
  });

  it("los cambios de configuración no recalculan ni extienden un bloqueo vigente", () => {
    const longer = createLockoutPolicyConfig({ maxFailedAttempts: 3, lockoutDurationMinutes: 60 });
    const decision = evaluatePreAuthentication(locked, longer, at(10));
    expect(decision.allowed).toBe(false);
    expect(decision.state.lockedUntil?.getTime()).toBe(at(15).getTime());
    expect(evaluatePreAuthentication(locked, longer, at(15)).allowed).toBe(true);
  });
});

describe("Reinicio del contador por autenticación exitosa (T-ID-24)", () => {
  it("un acceso exitoso tras fallos no bloqueantes deja el contador en 0", () => {
    const { state } = failTimes(4, DEFAULT_LOCKOUT_POLICY_CONFIG, T0);
    expect(evaluatePreAuthentication(state, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).allowed).toBe(true);
    expect(registerSuccessfulAuthentication()).toEqual({ failedAttempts: 0, lockedUntil: null });
  });

  it("los fallos se cuentan de forma consecutiva: tras un éxito se requieren de nuevo cinco fallos", () => {
    const afterSuccess = registerSuccessfulAuthentication();
    expect(failTimes(4, DEFAULT_LOCKOUT_POLICY_CONFIG, T0, afterSuccess).lockApplied).toBe(false);
  });
});

describe("Reducción del umbral con fallos acumulados (T-ID-45)", () => {
  it("bloquea en el siguiente intento, antes de evaluar la contraseña, con la duración vigente", () => {
    const accumulated = failTimes(4, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    const reduced = createLockoutPolicyConfig({ maxFailedAttempts: 3, lockoutDurationMinutes: 20 });

    const decision = evaluatePreAuthentication(accumulated, reduced, at(1));

    expect(decision.allowed).toBe(false);
    expect(decision).toMatchObject({ reason: "LOCKED", lockApplied: true });
    expect(decision.state.failedAttempts).toBe(4);
    expect(decision.state.lockedUntil?.getTime()).toBe(at(21).getTime());
  });

  it("no altera el estado si el contador acumulado sigue por debajo del nuevo umbral", () => {
    const accumulated = failTimes(2, DEFAULT_LOCKOUT_POLICY_CONFIG, T0).state;
    const reduced = createLockoutPolicyConfig({ maxFailedAttempts: 3, lockoutDurationMinutes: 20 });
    expect(evaluatePreAuthentication(accumulated, reduced, at(1))).toEqual({ allowed: true, state: accumulated });
  });
});

describe("Desbloqueo manual e independencia del estado administrativo (P-05/P-06, T-ID-28)", () => {
  it("establece failedAttempts = 0 y lockedUntil = null", () => {
    expect(unlockAccount()).toEqual({ failedAttempts: 0, lockedUntil: null });
  });

  it("después del desbloqueo se permite evaluar credenciales aunque el plazo no haya vencido", () => {
    const unlocked = unlockAccount();
    expect(evaluatePreAuthentication(unlocked, DEFAULT_LOCKOUT_POLICY_CONFIG, at(1)).allowed).toBe(true);
  });

  it("no reactiva una cuenta INACTIVE ni modifica una cuenta ACTIVE", () => {
    const inactive = User.create({
      id: "user-002",
      loginIdentifier: "mrojas",
      email: "mrojas@planta.example",
      firstName: "María",
      lastName: "Rojas",
      role: "PLANT_OPERATOR",
    });
    inactive.deactivate();
    const active = User.create({
      id: "user-003",
      loginIdentifier: "lgomez",
      email: "lgomez@planta.example",
      firstName: "Luis",
      lastName: "Gómez",
      role: "LAB_CHEMIST",
    });

    unlockAccount();

    expect(inactive.status).toBe("INACTIVE");
    expect(active.status).toBe("ACTIVE");
  });

  it("las funciones de la política no exponen ni requieren el estado administrativo", () => {
    expect(Object.keys(unlockAccount()).sort()).toEqual(["failedAttempts", "lockedUntil"]);
    expect(Object.keys(INITIAL_LOCKOUT_STATE)).not.toContain("status");
  });
});
