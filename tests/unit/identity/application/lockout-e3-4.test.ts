/**
 * Pruebas de aplicación con dobles en memoria para E3.4:
 * integración de bloqueo temporal en Login y caso de uso UnlockUser.
 *
 * Trazabilidad: RF-002 / CU-002 (E2, E3), corte mínimo RF-006 y RF-007
 * (ACCOUNT_LOCKED, ACCOUNT_UNLOCKED, LOGIN_FAILED, ACCESS_DENIED);
 * P-05 y P-06 aprobados en E2-A; DA-002, DA-005, DA-006, DA-007, DA-008;
 * reglas I-09, I-10, I-11, I-12, I-14, I-16;
 * T-ID (nivel A): T-ID-21, T-ID-22, T-ID-23, T-ID-24, T-ID-26, T-ID-27,
 * T-ID-28, T-ID-37, T-ID-39.
 */
import { describe, expect, it } from "vitest";

import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { Login } from "@/modules/identity/application/use-cases/login";
import { UnlockUser, type UnlockUserInput } from "@/modules/identity/application/use-cases/unlock-user";
import {
  createLockoutPolicyConfig,
  createLockoutState,
} from "@/modules/identity/domain/lockout-policy";
import { ROLE_CODES } from "@/modules/identity/domain/role";
import { User, type CreateUserProps, type UserStatus } from "@/modules/identity/domain/user";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import type { LockoutStateRepository } from "@/modules/identity/ports/outbound/repositories/lockout-state-repository";
import type { SecurityPolicyReader } from "@/modules/identity/ports/outbound/security-policy-reader";
import { FixedClock } from "../fakes/fixed-clock";
import { InMemoryAuditWriter } from "../fakes/in-memory-audit-writer";
import { InMemoryCredentialService } from "../fakes/in-memory-credential-service";
import { InMemoryLockoutStateRepository } from "../fakes/in-memory-lockout-state-repository";
import { InMemorySecurityPolicyReader } from "../fakes/in-memory-security-policy-reader";
import { InMemorySessionService } from "../fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../fakes/in-memory-user-repository";
import { PassThroughTransactionRunner } from "../fakes/pass-through-transaction-runner";

const T0 = new Date("2026-12-16T15:00:00.000Z");
const MINUTE_MS = 60_000;

const ADMIN_ACTOR: AuthenticatedActorContext = {
  actorId: "admin-001",
  actorRole: "SYSTEM_ADMIN",
  actorStatus: "ACTIVE",
};

const NON_ADMIN_ROLES = ROLE_CODES.filter((role) => role !== "SYSTEM_ADMIN");

function makeUser(overrides: Partial<CreateUserProps> & { status?: UserStatus } = {}): User {
  const { status = "ACTIVE", ...props } = overrides;
  return User.reconstitute({
    id: "user-001",
    loginIdentifier: "jperez",
    email: "jperez@planta.example",
    firstName: "Juan",
    lastName: "Pérez",
    role: "PLANT_OPERATOR",
    status,
    ...props,
  });
}

function createHarness() {
  const userRepository = new InMemoryUserRepository();
  const lockoutStateRepository = new InMemoryLockoutStateRepository();
  const securityPolicyReader = new InMemorySecurityPolicyReader();
  const credentialService = new InMemoryCredentialService();
  const sessionService = new InMemorySessionService();
  const auditWriter = new InMemoryAuditWriter();
  const clock = new FixedClock(T0);
  const transactionRunner = new PassThroughTransactionRunner();

  return {
    userRepository,
    lockoutStateRepository,
    securityPolicyReader,
    credentialService,
    sessionService,
    auditWriter,
    clock,
    transactionRunner,
    login: new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
      transactionRunner,
    }),
    unlockUser: new UnlockUser({
      userRepository,
      lockoutStateRepository,
      auditWriter,
      clock,
      transactionRunner,
    }),
  };
}

async function expectApplicationError(
  action: () => Promise<unknown>,
  code: IdentityApplicationError["code"],
  field?: string,
): Promise<IdentityApplicationError> {
  try {
    await action();
  } catch (error) {
    expect(error).toBeInstanceOf(IdentityApplicationError);
    const appError = error as IdentityApplicationError;
    expect(appError.code).toBe(code);
    if (field !== undefined) {
      expect(appError.field).toBe(field);
    }
    return appError;
  }
  throw new Error("Se esperaba que el caso de uso lanzara IdentityApplicationError");
}

describe("E3.4 — Incremento de fallos, bloqueo en quinto intento y rechazo durante bloqueo (T-ID-21, T-ID-22)", () => {
  it("incrementa failedAttempts del 1 al 4 sin bloquear y bloquea por 15 min al 5º intento con ACCOUNT_LOCKED", async () => {
    const { login, userRepository, lockoutStateRepository, credentialService, sessionService, auditWriter } =
      createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveValida#1");

    let referenceMessage: string | undefined;

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const err = await expectApplicationError(
        () => login.execute({ loginIdentifier: "jperez", password: `Erronea#${attempt}` }),
        "INVALID_CREDENTIALS",
      );
      referenceMessage ??= err.message;
      expect(err.message).toBe(referenceMessage);

      const stored = await lockoutStateRepository.findByUserId("user-001");
      expect(stored?.failedAttempts).toBe(attempt);
      expect(stored?.lockedUntil).toBeNull();
    }

    expect(auditWriter.events.filter((event) => event.action === "ACCOUNT_LOCKED")).toHaveLength(0);

    // 5º intento fallido: alcanza el umbral predeterminado (5) y bloquea durante 15 minutos.
    const lockError = await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "Erronea#5" }),
      "INVALID_CREDENTIALS",
    );
    expect(lockError.message).toBe(referenceMessage);

    const expectedLockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    const lockedState = await lockoutStateRepository.findByUserId("user-001");
    expect(lockedState?.failedAttempts).toBe(5);
    expect(lockedState?.lockedUntil?.getTime()).toBe(expectedLockedUntil.getTime());
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);

    const lockedEvents = auditWriter.events.filter((event) => event.action === "ACCOUNT_LOCKED");
    expect(lockedEvents).toEqual([
      {
        occurredAt: T0,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "ACCOUNT_LOCKED",
        targetId: "user-001",
        previousValue: {
          failedAttempts: 4,
          lockedUntil: null,
        },
        newValue: {
          failedAttempts: 5,
          lockedUntil: expectedLockedUntil.toISOString(),
        },
      },
    ]);
  });

  it("durante un bloqueo vigente rechaza antes de evaluar credenciales, no crea sesión, no extiende el bloqueo ni revoca sesiones previas", async () => {
    const {
      login,
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
    } = createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveCorrecta#1");

    // Sesión abierta en otro dispositivo antes del bloqueo (P-05: el bloqueo no revoca sesiones abiertas).
    sessionService.seedSession("user-001", "sess-preexistente-1");

    const lockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    lockoutStateRepository.seed(
      "user-001",
      createLockoutState({ failedAttempts: 5, lockedUntil }),
    );

    // Aunque cambie la duración configurada, un bloqueo ya vigente no se recalcula ni se extiende.
    securityPolicyReader.setLockoutPolicy(
      createLockoutPolicyConfig({ maxFailedAttempts: 5, lockoutDurationMinutes: 60 }),
    );

    // Intento 1 ms antes de que expire el bloqueo con la contraseña CORRECTA.
    const oneMsBeforeExpiry = new Date(lockedUntil.getTime() - 1);
    clock.setNow(oneMsBeforeExpiry);

    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "ClaveCorrecta#1" }),
      "INVALID_CREDENTIALS",
    );

    expect(credentialService.verifiedUserIds).toEqual([]);
    expect(sessionService.activeSessionsFor("user-001")).toEqual(["sess-preexistente-1"]);

    const persistedAfterBlockedAttempt = await lockoutStateRepository.findByUserId("user-001");
    expect(persistedAfterBlockedAttempt?.failedAttempts).toBe(5);
    expect(persistedAfterBlockedAttempt?.lockedUntil?.getTime()).toBe(lockedUntil.getTime());

    expect(auditWriter.events).toEqual([
      {
        occurredAt: oneMsBeforeExpiry,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "LOGIN_FAILED",
        targetId: "user-001",
        previousValue: null,
        newValue: { reason: "ACCOUNT_LOCKED" },
      },
    ]);
  });
});

describe("E3.4 — Expiración exacta, reinicio tras éxito y reducción de umbral P-05 (T-ID-23, T-ID-24)", () => {
  it("expira exactamente cuando now === lockedUntil, reinicia el contador y permite autenticar con contraseña válida", async () => {
    const { login, userRepository, lockoutStateRepository, credentialService, sessionService, clock } =
      createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveCorrecta#1");

    const lockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    lockoutStateRepository.seed(
      "user-001",
      createLockoutState({ failedAttempts: 5, lockedUntil }),
    );

    clock.setNow(lockedUntil);
    const result = await login.execute({ loginIdentifier: "jperez", password: "ClaveCorrecta#1" });

    expect(credentialService.verifiedUserIds).toEqual(["user-001"]);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([result.sessionId]);

    const stateAfterLogin = await lockoutStateRepository.findByUserId("user-001");
    expect(stateAfterLogin?.failedAttempts).toBe(0);
    expect(stateAfterLogin?.lockedUntil).toBeNull();
  });

  it("al expirar el bloqueo (now >= lockedUntil) con contraseña errónea, reinicia el contador antes de contar el nuevo fallo (= 1)", async () => {
    const { login, userRepository, lockoutStateRepository, credentialService, auditWriter, clock } =
      createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveCorrecta#1");

    const lockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    lockoutStateRepository.seed(
      "user-001",
      createLockoutState({ failedAttempts: 5, lockedUntil }),
    );

    clock.setNow(lockedUntil);
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "OtraIncorrecta" }),
      "INVALID_CREDENTIALS",
    );

    const stateAfterFailure = await lockoutStateRepository.findByUserId("user-001");
    expect(stateAfterFailure?.failedAttempts).toBe(1);
    expect(stateAfterFailure?.lockedUntil).toBeNull();
    expect(auditWriter.events.filter((event) => event.action === "ACCOUNT_LOCKED")).toHaveLength(0);
  });

  it("reinicia el contador acumulado después de una autenticación exitosa previa al umbral", async () => {
    const { login, userRepository, lockoutStateRepository, credentialService } = createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveCorrecta#1");

    for (let i = 1; i <= 4; i += 1) {
      await expectApplicationError(
        () => login.execute({ loginIdentifier: "jperez", password: "MalPassword" }),
        "INVALID_CREDENTIALS",
      );
    }
    expect((await lockoutStateRepository.findByUserId("user-001"))?.failedAttempts).toBe(4);

    await login.execute({ loginIdentifier: "jperez", password: "ClaveCorrecta#1" });

    const resetState = await lockoutStateRepository.findByUserId("user-001");
    expect(resetState?.failedAttempts).toBe(0);
    expect(resetState?.lockedUntil).toBeNull();

    // Un fallo posterior comienza nuevamente en 1, sin arrastrar los 4 anteriores.
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "MalPassword" }),
      "INVALID_CREDENTIALS",
    );
    expect((await lockoutStateRepository.findByUserId("user-001"))?.failedAttempts).toBe(1);
  });

  it("aplica la reducción del umbral en el siguiente intento antes de verificar la contraseña (P-05 §6.3)", async () => {
    const {
      login,
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
    } = createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveCorrecta#1");

    // Acumula 3 intentos fallidos bajo el umbral predeterminado (5): aún sin bloqueo.
    for (let i = 1; i <= 3; i += 1) {
      await expectApplicationError(
        () => login.execute({ loginIdentifier: "jperez", password: "MalPassword" }),
        "INVALID_CREDENTIALS",
      );
    }
    const callsBeforePolicyChange = credentialService.verifiedUserIds.length;
    expect((await lockoutStateRepository.findByUserId("user-001"))?.lockedUntil).toBeNull();

    // Reducción del umbral a 3 intentos y duración a 20 minutos (sin barrido masivo previo).
    securityPolicyReader.setLockoutPolicy(
      createLockoutPolicyConfig({ maxFailedAttempts: 3, lockoutDurationMinutes: 20 }),
    );
    expect((await lockoutStateRepository.findByUserId("user-001"))?.lockedUntil).toBeNull();

    const nextAttemptTime = new Date(T0.getTime() + 2 * MINUTE_MS);
    clock.setNow(nextAttemptTime);

    // Siguiente intento incluso con contraseña CORRECTA: bloquea de inmediato sin invocar CredentialService.
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "ClaveCorrecta#1" }),
      "INVALID_CREDENTIALS",
    );

    expect(credentialService.verifiedUserIds).toHaveLength(callsBeforePolicyChange);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);

    const expectedLockedUntil = new Date(nextAttemptTime.getTime() + 20 * MINUTE_MS);
    const newState = await lockoutStateRepository.findByUserId("user-001");
    expect(newState?.failedAttempts).toBe(3);
    expect(newState?.lockedUntil?.getTime()).toBe(expectedLockedUntil.getTime());

    const lockedEvents = auditWriter.events.filter((event) => event.action === "ACCOUNT_LOCKED");
    expect(lockedEvents).toEqual([
      {
        occurredAt: nextAttemptTime,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "ACCOUNT_LOCKED",
        targetId: "user-001",
        previousValue: {
          failedAttempts: 3,
          lockedUntil: null,
        },
        newValue: {
          failedAttempts: 3,
          lockedUntil: expectedLockedUntil.toISOString(),
        },
      },
    ]);
  });
});

describe("E3.4 — UnlockUser: autorización, conservación de estado administrativo y auditoría (T-ID-26, T-ID-27, T-ID-28)", () => {
  it("SYSTEM_ADMIN desbloquea una cuenta ACTIVE bloqueada, registra ACCOUNT_UNLOCKED, conserva sesiones y habilita login", async () => {
    const {
      login,
      unlockUser,
      userRepository,
      lockoutStateRepository,
      credentialService,
      sessionService,
      auditWriter,
    } = createHarness();
    userRepository.seed(makeUser({ id: "user-locked", status: "ACTIVE" }));
    credentialService.setPassword("user-locked", "ClaveSegura#9");
    sessionService.seedSession("user-locked", "sess-abierta-1");

    const lockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    lockoutStateRepository.seed(
      "user-locked",
      createLockoutState({ failedAttempts: 5, lockedUntil }),
    );

    const dto = await unlockUser.execute(ADMIN_ACTOR, { userId: "user-locked" });

    expect(dto.status).toBe("ACTIVE");
    expect(userRepository.savedUserIds).toEqual([]);
    expect(sessionService.activeSessionsFor("user-locked")).toEqual(["sess-abierta-1"]);

    const stateAfterUnlock = await lockoutStateRepository.findByUserId("user-locked");
    expect(stateAfterUnlock?.failedAttempts).toBe(0);
    expect(stateAfterUnlock?.lockedUntil).toBeNull();

    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: ADMIN_ACTOR.actorId,
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "ACCOUNT_UNLOCKED",
        targetId: "user-locked",
        previousValue: {
          failedAttempts: 5,
          lockedUntil: lockedUntil.toISOString(),
        },
        newValue: {
          failedAttempts: 0,
          lockedUntil: null,
        },
      },
    ]);

    const loginResult = await login.execute({ loginIdentifier: "jperez", password: "ClaveSegura#9" });
    expect(loginResult.actor.actorId).toBe("user-locked");
  });

  it("conserva INACTIVE al desbloquear una cuenta inactiva sin reactivarla implícitamente (T-ID-28)", async () => {
    const { login, unlockUser, userRepository, lockoutStateRepository, credentialService, auditWriter } =
      createHarness();
    userRepository.seed(makeUser({ id: "user-inactive", status: "INACTIVE" }));
    credentialService.setPassword("user-inactive", "ClaveSegura#9");

    const lockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    lockoutStateRepository.seed(
      "user-inactive",
      createLockoutState({ failedAttempts: 5, lockedUntil }),
    );

    const dto = await unlockUser.execute(ADMIN_ACTOR, { userId: "user-inactive" });

    expect(dto.status).toBe("INACTIVE");
    expect((await userRepository.findById("user-inactive"))?.status).toBe("INACTIVE");
    expect(userRepository.savedUserIds).toEqual([]);

    const stateAfterUnlock = await lockoutStateRepository.findByUserId("user-inactive");
    expect(stateAfterUnlock?.failedAttempts).toBe(0);
    expect(stateAfterUnlock?.lockedUntil).toBeNull();

    expect(auditWriter.events[0]?.action).toBe("ACCOUNT_UNLOCKED");

    // La cuenta sigue administrativamente INACTIVE: no puede iniciar sesión.
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "ClaveSegura#9" }),
      "INVALID_CREDENTIALS",
    );
    expect(credentialService.verifiedUserIds).toEqual([]);
  });

  it("rechaza el desbloqueo invocado por los siete roles no administradores, actores INACTIVE o sin autenticar (T-ID-27)", async () => {
    const { unlockUser, userRepository, lockoutStateRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "user-locked" }));

    const lockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    lockoutStateRepository.seed(
      "user-locked",
      createLockoutState({ failedAttempts: 5, lockedUntil }),
    );

    await expectApplicationError(
      () => unlockUser.execute(null as unknown as AuthenticatedActorContext, { userId: "user-locked" }),
      "UNAUTHENTICATED",
    );

    for (const role of NON_ADMIN_ROLES) {
      const actor: AuthenticatedActorContext = {
        actorId: `actor-${role}`,
        actorRole: role,
        actorStatus: "ACTIVE",
      };
      await expectApplicationError(
        () => unlockUser.execute(actor, { userId: "user-locked" }),
        "FORBIDDEN",
      );
    }

    const inactiveAdmin: AuthenticatedActorContext = {
      actorId: "admin-inactive",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "INACTIVE",
    };
    await expectApplicationError(
      () => unlockUser.execute(inactiveAdmin, { userId: "user-locked" }),
      "FORBIDDEN",
    );

    const untouchedState = await lockoutStateRepository.findByUserId("user-locked");
    expect(untouchedState?.failedAttempts).toBe(5);
    expect(untouchedState?.lockedUntil?.getTime()).toBe(lockedUntil.getTime());
    expect(lockoutStateRepository.savedUserIds).toEqual([]);

    expect(auditWriter.events).toHaveLength(NON_ADMIN_ROLES.length + 1);
    expect(
      auditWriter.events.every(
        (event) =>
          event.action === "ACCESS_DENIED" &&
          event.targetId === "user-locked" &&
          event.newValue?.permission === "identity.users.unlock",
      ),
    ).toBe(true);
  });

  it("valida userId obligatorio y devuelve USER_NOT_FOUND si la cuenta destino no existe", async () => {
    const { unlockUser, lockoutStateRepository, auditWriter } = createHarness();

    await expectApplicationError(
      () => unlockUser.execute(ADMIN_ACTOR, null as unknown as UnlockUserInput),
      "INVALID_INPUT",
      "userId",
    );
    await expectApplicationError(
      () => unlockUser.execute(ADMIN_ACTOR, { userId: "   " }),
      "INVALID_INPUT",
      "userId",
    );
    await expectApplicationError(
      () => unlockUser.execute(ADMIN_ACTOR, { userId: "inexistente" }),
      "USER_NOT_FOUND",
      "userId",
    );

    expect(lockoutStateRepository.savedUserIds).toEqual([]);
    expect(auditWriter.events).toEqual([]);
  });

  it("actúa como no-op cuando la cuenta ya está desbloqueada (failedAttempts = 0 y lockedUntil = null)", async () => {
    const { unlockUser, userRepository, lockoutStateRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "user-clean", status: "ACTIVE" }));
    lockoutStateRepository.seed("user-clean", createLockoutState({ failedAttempts: 0, lockedUntil: null }));

    const dto = await unlockUser.execute(ADMIN_ACTOR, { userId: "user-clean" });

    expect(dto).toEqual({
      id: "user-clean",
      loginIdentifier: "jperez",
      email: "jperez@planta.example",
      firstName: "Juan",
      lastName: "Pérez",
      role: "PLANT_OPERATOR",
      status: "ACTIVE",
    });
    expect(lockoutStateRepository.savedUserIds).toEqual([]);
    expect(auditWriter.events).toEqual([]);

    const storedState = await lockoutStateRepository.findByUserId("user-clean");
    expect(storedState?.failedAttempts).toBe(0);
    expect(storedState?.lockedUntil).toBeNull();
  });

  it("reinicia failedAttempts y audita ACCOUNT_UNLOCKED cuando hay fallos acumulados sin bloqueo vigente", async () => {
    const { unlockUser, userRepository, lockoutStateRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "user-partial-fails", status: "ACTIVE" }));
    lockoutStateRepository.seed(
      "user-partial-fails",
      createLockoutState({ failedAttempts: 3, lockedUntil: null }),
    );

    const dto = await unlockUser.execute(ADMIN_ACTOR, { userId: "user-partial-fails" });

    expect(dto.status).toBe("ACTIVE");
    expect(lockoutStateRepository.savedUserIds).toEqual(["user-partial-fails"]);

    const storedState = await lockoutStateRepository.findByUserId("user-partial-fails");
    expect(storedState?.failedAttempts).toBe(0);
    expect(storedState?.lockedUntil).toBeNull();

    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: ADMIN_ACTOR.actorId,
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "ACCOUNT_UNLOCKED",
        targetId: "user-partial-fails",
        previousValue: {
          failedAttempts: 3,
          lockedUntil: null,
        },
        newValue: {
          failedAttempts: 0,
          lockedUntil: null,
        },
      },
    ]);
  });
});

describe("E3.4 — Propagación de errores de dependencias y ausencia de secretos (T-ID-37, T-ID-39)", () => {
  it("propaga errores de SecurityPolicyReader, LockoutStateRepository y AuditWriter en Login y UnlockUser sin éxito falso", async () => {
    const {
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
    } = createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "ClaveValida#1");

    const policyError = new Error("Lectura de política fallida");
    const failingPolicyReader: SecurityPolicyReader = {
      getLockoutPolicy: async () => {
        throw policyError;
      },
    };
    const loginWithFailingPolicy = new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader: failingPolicyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      loginWithFailingPolicy.execute({ loginIdentifier: "jperez", password: "ClaveValida#1" }),
    ).rejects.toBe(policyError);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);

    const repoSaveError = new Error("Persistencia de bloqueo caída");
    const failingSaveLockoutRepo: LockoutStateRepository = {
      findByUserId: async (userId) => lockoutStateRepository.findByUserId(userId),
      save: async () => {
        throw repoSaveError;
      },
    };

    // Si falla el reinicio del contador durante un login válido con fallos previos, no se emite sesión.
    lockoutStateRepository.seed("user-001", createLockoutState({ failedAttempts: 2, lockedUntil: null }));
    const loginWithFailingLockoutSave = new Login({
      userRepository,
      lockoutStateRepository: failingSaveLockoutRepo,
      securityPolicyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      loginWithFailingLockoutSave.execute({ loginIdentifier: "jperez", password: "ClaveValida#1" }),
    ).rejects.toBe(repoSaveError);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);

    // En UnlockUser: fallo en LockoutStateRepository.save propaga error sin auditar éxito falso.
    const unlockWithFailingRepo = new UnlockUser({
      userRepository,
      lockoutStateRepository: failingSaveLockoutRepo,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      unlockWithFailingRepo.execute(ADMIN_ACTOR, { userId: "user-001" }),
    ).rejects.toBe(repoSaveError);
    expect(auditWriter.events).toEqual([]);

    // En UnlockUser: fallo en AuditWriter.write propaga error sin devolver éxito falso.
    // Limitación E3.4 (atomicidad diferida a E5): LockoutState ya guardado permanece persistido.
    const auditFailure = new Error("Bitácora caída en desbloqueo");
    const failingAudit: AuditWriter = {
      write: async () => {
        throw auditFailure;
      },
    };
    const unlockWithFailingAudit = new UnlockUser({
      userRepository,
      lockoutStateRepository,
      auditWriter: failingAudit,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      unlockWithFailingAudit.execute(ADMIN_ACTOR, { userId: "user-001" }),
    ).rejects.toBe(auditFailure);

    const persistedAfterAuditFailure = await lockoutStateRepository.findByUserId("user-001");
    expect(lockoutStateRepository.savedUserIds).toEqual(["user-001"]);
    expect(persistedAfterAuditFailure?.failedAttempts).toBe(0);
    expect(persistedAfterAuditFailure?.lockedUntil).toBeNull();
  });

  it("no expone contraseñas, identificadores desconocidos ni sessionId en eventos de auditoría ni resultados de UnlockUser", async () => {
    const { login, unlockUser, userRepository, credentialService, auditWriter } = createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "SecretoOperativo#2026");

    for (let i = 1; i <= 5; i += 1) {
      await expectApplicationError(
        () => login.execute({ loginIdentifier: "jperez", password: `IntentoSecreto#${i}` }),
        "INVALID_CREDENTIALS",
      );
    }

    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "SecretoOperativo#2026" }),
      "INVALID_CREDENTIALS",
    );

    const unlockedDto = await unlockUser.execute(ADMIN_ACTOR, { userId: "user-001" });
    const loginResult = await login.execute({
      loginIdentifier: "jperez",
      password: "SecretoOperativo#2026",
    });

    expect("sessionId" in unlockedDto).toBe(false);
    expect("password" in unlockedDto).toBe(false);

    const serializedAudit = JSON.stringify(auditWriter.events);
    expect(serializedAudit).not.toContain("SecretoOperativo#2026");
    expect(serializedAudit).not.toContain("IntentoSecreto#");
    expect(serializedAudit).not.toContain(loginResult.sessionId);
  });
});
