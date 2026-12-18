/**
 * Pruebas de aplicación, fronteras arquitectónicas y colaboración intermodular
 * con dobles en memoria para E3.6: GetSecurityPolicy, UpdateSecurityPolicy y
 * ConfigurationSecurityPolicyReaderAdapter junto con Authorize y Login reales.
 *
 * Trazabilidad: RF-006 / CU-006 (corte mínimo, regla I-15), RF-002 / CU-002 (I-09..I-14),
 * RF-007 (SECURITY_POLICY_CHANGED y ACCESS_DENIED, regla I-16);
 * DA-002, DA-003, DA-004, DA-005, DA-006, DA-007, DA-008;
 * P-05, P-06 y resolución parcial de P-10 (D4);
 * Issue #2 (D1–D10, C-01–C-08, CA-01..CA-07);
 * T-ID-32, T-ID-33, T-ID-39, T-ID-45.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { ConfigurationSecurityPolicyReaderAdapter } from "@/modules/configuration/adapters/outbound/configuration-security-policy-reader-adapter";
import {
  ConfigurationApplicationError,
  type ConfigurationApplicationErrorCode,
  type DependencyFailureOutcome,
} from "@/modules/configuration/application/errors/configuration-application-error";
import {
  GetSecurityPolicy,
  type GetSecurityPolicyInput,
} from "@/modules/configuration/application/use-cases/get-security-policy";
import {
  UpdateSecurityPolicy,
  type UpdateSecurityPolicyInput,
} from "@/modules/configuration/application/use-cases/update-security-policy";
import type { Clock } from "@/modules/configuration/ports/outbound/clock";
import {
  SECURITY_POLICY_TARGET_ID,
  type ConfigurationSecurityPolicyReader,
} from "@/modules/configuration/ports/outbound/configuration-security-policy-reader";
import type { SecurityPolicyWriter } from "@/modules/configuration/ports/outbound/security-policy-writer";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { Authorize } from "@/modules/identity/application/use-cases/authorize";
import { Login } from "@/modules/identity/application/use-cases/login";
import { Logout } from "@/modules/identity/application/use-cases/logout";
import { RevokeUserSessions } from "@/modules/identity/application/use-cases/revoke-user-sessions";
import {
  DEFAULT_LOCKOUT_POLICY_CONFIG,
  LOCKOUT_POLICY_LIMITS,
  createLockoutState,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";
import { ROLE_CODES, type RoleCode } from "@/modules/identity/domain/role";
import { User, type CreateUserProps, type UserStatus } from "@/modules/identity/domain/user";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import {
  SecurityPolicyUnavailableError,
  type SecurityPolicyReader,
} from "@/modules/identity/ports/outbound/security-policy-reader";
import { FixedClock } from "../../identity/fakes/fixed-clock";
import { InMemoryAuditWriter } from "../../identity/fakes/in-memory-audit-writer";
import { InMemoryCredentialService } from "../../identity/fakes/in-memory-credential-service";
import { InMemoryLockoutStateRepository } from "../../identity/fakes/in-memory-lockout-state-repository";
import { InMemorySessionService } from "../../identity/fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../../identity/fakes/in-memory-user-repository";
import { PassThroughTransactionRunner } from "../../identity/fakes/pass-through-transaction-runner";
import { InMemorySecurityPolicyStore } from "../fakes/in-memory-security-policy-store";

const T0 = new Date("2026-12-17T15:00:00.000Z");
const MINUTE_MS = 60_000;
const NON_ADMIN_ROLES = ROLE_CODES.filter((role) => role !== "SYSTEM_ADMIN");

function makeUser(overrides: Partial<CreateUserProps> & { status?: UserStatus } = {}): User {
  const { status = "ACTIVE", ...props } = overrides;
  return User.reconstitute({
    id: "admin-001",
    loginIdentifier: "admin_planta",
    email: "admin@planta.example",
    firstName: "Elena",
    lastName: "Valdés",
    role: "SYSTEM_ADMIN",
    status,
    ...props,
  });
}

function createIntegratedHarness(initialPolicy: LockoutPolicyConfig = DEFAULT_LOCKOUT_POLICY_CONFIG) {
  const userRepository = new InMemoryUserRepository();
  const lockoutStateRepository = new InMemoryLockoutStateRepository();
  const credentialService = new InMemoryCredentialService();
  const sessionService = new InMemorySessionService();
  const identityAuditWriter = new InMemoryAuditWriter();
  const clock = new FixedClock(T0);
  const transactionRunner = new PassThroughTransactionRunner();

  const policyStore = new InMemorySecurityPolicyStore(initialPolicy);
  const policyReaderAdapter = new ConfigurationSecurityPolicyReaderAdapter(policyStore);

  const authorize = new Authorize({
    sessionService,
    userRepository,
    auditWriter: identityAuditWriter,
    clock,
  });

  const login = new Login({
    userRepository,
    lockoutStateRepository,
    securityPolicyReader: policyReaderAdapter,
    credentialService,
    sessionService,
    auditWriter: identityAuditWriter,
    clock,
    transactionRunner,
  });

  const logout = new Logout({
    sessionService,
    userRepository,
    auditWriter: identityAuditWriter,
    clock,
  });

  const revokeUserSessions = new RevokeUserSessions({
    userRepository,
    sessionService,
    auditWriter: identityAuditWriter,
    clock,
    transactionRunner,
  });

  const getSecurityPolicy = new GetSecurityPolicy({
    authorizationService: authorize,
    securityPolicyReader: policyStore,
  });

  const updateSecurityPolicy = new UpdateSecurityPolicy({
    authorizationService: authorize,
    securityPolicyReader: policyStore,
    securityPolicyWriter: policyStore,
    clock,
  });

  async function seedAndLogin(params: {
    readonly id: string;
    readonly loginIdentifier: string;
    readonly role: RoleCode;
    readonly password?: string;
  }): Promise<string> {
    const password = params.password ?? `Clave#${params.id}#Segura`;
    userRepository.seed(
      makeUser({
        id: params.id,
        loginIdentifier: params.loginIdentifier,
        email: `${params.loginIdentifier}@planta.example`,
        role: params.role,
        status: "ACTIVE",
      }),
    );
    credentialService.setPassword(params.id, password);
    const result = await login.execute({
      loginIdentifier: params.loginIdentifier,
      password,
    });
    return result.sessionId;
  }

  return {
    userRepository,
    lockoutStateRepository,
    credentialService,
    sessionService,
    identityAuditWriter,
    clock,
    policyStore,
    policyReaderAdapter,
    authorize,
    login,
    logout,
    revokeUserSessions,
    getSecurityPolicy,
    updateSecurityPolicy,
    seedAndLogin,
  };
}

async function expectConfigurationError(
  action: () => Promise<unknown>,
  code: ConfigurationApplicationErrorCode,
  options: { readonly field?: string; readonly outcome?: DependencyFailureOutcome } = {},
): Promise<ConfigurationApplicationError> {
  try {
    await action();
  } catch (error) {
    expect(error).toBeInstanceOf(ConfigurationApplicationError);
    const configError = error as ConfigurationApplicationError;
    expect(configError.code).toBe(code);
    if (options.field !== undefined) {
      expect(configError.field).toBe(options.field);
    }
    if (options.outcome !== undefined) {
      expect(configError.outcome).toBe(options.outcome);
    }
    return configError;
  }
  throw new Error(`Se esperaba ConfigurationApplicationError con código ${code}`);
}

async function expectIdentityError(
  action: () => Promise<unknown>,
  code: IdentityApplicationError["code"],
): Promise<IdentityApplicationError> {
  try {
    await action();
  } catch (error) {
    expect(error).toBeInstanceOf(IdentityApplicationError);
    const identityError = error as IdentityApplicationError;
    expect(identityError.code).toBe(code);
    return identityError;
  }
  throw new Error(`Se esperaba IdentityApplicationError con código ${code}`);
}

function listTypeScriptFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listTypeScriptFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("E3.6 — Autorización mediante AuthorizationService (CA-01, CA-05, D3, D4, C-08)", () => {
  it("permite a SYSTEM_ADMIN con sesión válida consultar la política vigente sin auditar lecturas ni exponer revisión", async () => {
    const { getSecurityPolicy, seedAndLogin, identityAuditWriter, policyStore } =
      createIntegratedHarness();
    const adminSessionId = await seedAndLogin({
      id: "admin-1",
      loginIdentifier: "admin_1",
      role: "SYSTEM_ADMIN",
    });
    const readsAfterLogin = policyStore.readCount;

    const dto = await getSecurityPolicy.execute({ sessionId: adminSessionId });

    expect(dto).toEqual({
      maxFailedAttempts: 5,
      lockoutDurationMinutes: 15,
    });
    expect(Object.keys(dto).sort()).toEqual(["lockoutDurationMinutes", "maxFailedAttempts"]);
    expect("revision" in dto).toBe(false);
    expect(policyStore.readCount).toBe(readsAfterLogin + 1);
    expect(identityAuditWriter.events).toEqual([]);
    expect(policyStore.committedAuditEvents).toEqual([]);
  });

  it.each(NON_ADMIN_ROLES)(
    "deniega GetSecurityPolicy y UpdateSecurityPolicy al rol %s con FORBIDDEN, audita un único ACCESS_DENIED y no lee ni escribe configuración",
    async (role) => {
      const { getSecurityPolicy, updateSecurityPolicy, seedAndLogin, identityAuditWriter, policyStore } =
        createIntegratedHarness();
      const nonAdminSessionId = await seedAndLogin({
        id: `u-${role}`,
        loginIdentifier: `usr_${role.toLowerCase()}`,
        role,
      });
      const readsAfterLogin = policyStore.readCount;

      const readErr = await expectConfigurationError(
        () => getSecurityPolicy.execute({ sessionId: nonAdminSessionId }),
        "FORBIDDEN",
      );
      const updateErr = await expectConfigurationError(
        () =>
          updateSecurityPolicy.execute({
            sessionId: nonAdminSessionId,
            maxFailedAttempts: 3,
            lockoutDurationMinutes: 30,
            reason: "Intento sin privilegios",
          }),
        "FORBIDDEN",
      );

      expect(readErr.message).not.toContain(nonAdminSessionId);
      expect(updateErr.message).not.toContain(nonAdminSessionId);
      expect(policyStore.readCount).toBe(readsAfterLogin);
      expect(policyStore.commitCount).toBe(0);
      expect(policyStore.committedAuditEvents).toEqual([]);

      // Un único evento ACCESS_DENIED por intento denegado, emitido por Authorize de Identity.
      expect(identityAuditWriter.events).toHaveLength(2);
      expect(identityAuditWriter.events[0]).toMatchObject({
        action: "ACCESS_DENIED",
        actorId: `u-${role}`,
        actorRole: role,
        targetId: SECURITY_POLICY_TARGET_ID,
        newValue: { permission: "security.policy.read" },
      });
      expect(identityAuditWriter.events[1]).toMatchObject({
        action: "ACCESS_DENIED",
        actorId: `u-${role}`,
        actorRole: role,
        targetId: SECURITY_POLICY_TARGET_ID,
        newValue: { permission: "security.policy.update" },
      });
    },
  );

  it("exige autorización incluso cuando UpdateSecurityPolicy solicita valores idénticos a los vigentes (no-op, D3, C-08)", async () => {
    const { updateSecurityPolicy, seedAndLogin, identityAuditWriter, policyStore } =
      createIntegratedHarness();
    const operatorSessionId = await seedAndLogin({
      id: "op-noop",
      loginIdentifier: "op_noop",
      role: "PLANT_OPERATOR",
    });
    const readsAfterLogin = policyStore.readCount;

    await expectConfigurationError(
      () =>
        updateSecurityPolicy.execute({
          sessionId: operatorSessionId,
          maxFailedAttempts: DEFAULT_LOCKOUT_POLICY_CONFIG.maxFailedAttempts,
          lockoutDurationMinutes: DEFAULT_LOCKOUT_POLICY_CONFIG.lockoutDurationMinutes,
        }),
      "FORBIDDEN",
    );

    await expectConfigurationError(
      () =>
        updateSecurityPolicy.execute({
          sessionId: "sess-inexistente",
          maxFailedAttempts: DEFAULT_LOCKOUT_POLICY_CONFIG.maxFailedAttempts,
          lockoutDurationMinutes: DEFAULT_LOCKOUT_POLICY_CONFIG.lockoutDurationMinutes,
        }),
      "UNAUTHENTICATED",
    );

    expect(policyStore.readCount).toBe(readsAfterLogin);
    expect(policyStore.commitCount).toBe(0);
    expect(identityAuditWriter.events).toHaveLength(1);
    expect(identityAuditWriter.events[0]).toMatchObject({
      action: "ACCESS_DENIED",
      actorId: "op-noop",
      targetId: SECURITY_POLICY_TARGET_ID,
      newValue: { permission: "security.policy.update" },
    });
  });

  it("rechaza sesiones vacías, cerradas, revocadas, cuentas INACTIVE y cargas manipuladas con actorRole falso", async () => {
    const {
      getSecurityPolicy,
      updateSecurityPolicy,
      logout,
      userRepository,
      sessionService,
      seedAndLogin,
      identityAuditWriter,
      policyStore,
    } = createIntegratedHarness();

    await expectConfigurationError(
      () => getSecurityPolicy.execute(null as unknown as GetSecurityPolicyInput),
      "UNAUTHENTICATED",
    );
    await expectConfigurationError(
      () => getSecurityPolicy.execute({ sessionId: "   " }),
      "UNAUTHENTICATED",
    );
    await expectConfigurationError(
      () => updateSecurityPolicy.execute(null as unknown as UpdateSecurityPolicyInput),
      "UNAUTHENTICATED",
    );

    // Sesión cerrada mediante Logout no puede reutilizarse.
    const adminSessionId = await seedAndLogin({
      id: "admin-logout",
      loginIdentifier: "admin_logout",
      role: "SYSTEM_ADMIN",
    });
    await logout.execute({ sessionId: adminSessionId });

    await expectConfigurationError(
      () => getSecurityPolicy.execute({ sessionId: adminSessionId }),
      "UNAUTHENTICATED",
    );

    // Cuenta SYSTEM_ADMIN INACTIVE con sesión residual recibe FORBIDDEN y registra ACCESS_DENIED.
    userRepository.seed(
      makeUser({
        id: "admin-inactive",
        loginIdentifier: "admin_inactivo",
        email: "inactivo@planta.example",
        role: "SYSTEM_ADMIN",
        status: "INACTIVE",
      }),
    );
    sessionService.seedSession("admin-inactive", "sess-residual-admin");

    await expectConfigurationError(
      () =>
        updateSecurityPolicy.execute({
          sessionId: "sess-residual-admin",
          maxFailedAttempts: 4,
          lockoutDurationMinutes: 20,
          reason: "Intento desde cuenta inactiva",
        }),
      "FORBIDDEN",
    );

    // Inyección de `actorRole: "SYSTEM_ADMIN"` en la solicitud de un operador no concede acceso.
    const chemistSessionId = await seedAndLogin({
      id: "chem-1",
      loginIdentifier: "quimico_1",
      role: "LAB_CHEMIST",
    });
    const readsAfterLogins = policyStore.readCount;
    const tamperedInput = {
      sessionId: chemistSessionId,
      maxFailedAttempts: 4,
      lockoutDurationMinutes: 20,
      reason: "Intento manipulado",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "ACTIVE",
    } as UpdateSecurityPolicyInput;

    await expectConfigurationError(
      () => updateSecurityPolicy.execute(tamperedInput),
      "FORBIDDEN",
    );

    // Las 2 únicas lecturas provienen de los 2 `seedAndLogin` exitosos; ninguna operación denegada leyó política.
    expect(readsAfterLogins).toBe(2);
    expect(policyStore.readCount).toBe(readsAfterLogins);
    expect(policyStore.commitCount).toBe(0);
    expect(identityAuditWriter.events).toHaveLength(2);
  });
});

describe("E3.6 — Validación conjunta, las 4 combinaciones de cambio, justificación y auditoría (CA-02, CA-03, CA-05, D1–D4, C-01, C-08)", () => {
  it("acepta los límites inclusivos exactos (3..10 y 5..60) y rechaza valores inválidos sin leer ni escribir en el almacén", async () => {
    const { updateSecurityPolicy, seedAndLogin, policyStore } = createIntegratedHarness();
    const adminSessionId = await seedAndLogin({
      id: "admin-limits",
      loginIdentifier: "admin_limits",
      role: "SYSTEM_ADMIN",
    });
    const readsAfterLogin = policyStore.readCount;

    const invalidCases: Array<{
      readonly maxFailedAttempts: unknown;
      readonly lockoutDurationMinutes: unknown;
      readonly expectedField: string;
    }> = [
      { maxFailedAttempts: 2, lockoutDurationMinutes: 15, expectedField: "maxFailedAttempts" },
      { maxFailedAttempts: 11, lockoutDurationMinutes: 15, expectedField: "maxFailedAttempts" },
      { maxFailedAttempts: 4.5, lockoutDurationMinutes: 15, expectedField: "maxFailedAttempts" },
      { maxFailedAttempts: Number.NaN, lockoutDurationMinutes: 15, expectedField: "maxFailedAttempts" },
      { maxFailedAttempts: "5", lockoutDurationMinutes: 15, expectedField: "maxFailedAttempts" },
      { maxFailedAttempts: 5, lockoutDurationMinutes: 4, expectedField: "lockoutDurationMinutes" },
      { maxFailedAttempts: 5, lockoutDurationMinutes: 61, expectedField: "lockoutDurationMinutes" },
      { maxFailedAttempts: 5, lockoutDurationMinutes: 15.2, expectedField: "lockoutDurationMinutes" },
      {
        maxFailedAttempts: 5,
        lockoutDurationMinutes: Number.POSITIVE_INFINITY,
        expectedField: "lockoutDurationMinutes",
      },
      { maxFailedAttempts: 5, lockoutDurationMinutes: null, expectedField: "lockoutDurationMinutes" },
    ];

    for (const testCase of invalidCases) {
      await expectConfigurationError(
        () =>
          updateSecurityPolicy.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: testCase.maxFailedAttempts as number,
            lockoutDurationMinutes: testCase.lockoutDurationMinutes as number,
            reason: "Intento con parámetros fuera de contrato",
          }),
        "INVALID_SECURITY_POLICY",
        { field: testCase.expectedField },
      );
    }

    // Ausencia de lecturas o escrituras indebidas cuando los parámetros son inválidos (C-08).
    expect(policyStore.readCount).toBe(readsAfterLogin);
    expect(policyStore.commitCount).toBe(0);
    expect(policyStore.committedAuditEvents).toEqual([]);

    // Límites mínimos inclusivos (3, 5).
    const minResult = await updateSecurityPolicy.execute({
      sessionId: adminSessionId,
      maxFailedAttempts: LOCKOUT_POLICY_LIMITS.maxFailedAttempts.min,
      lockoutDurationMinutes: LOCKOUT_POLICY_LIMITS.lockoutDurationMinutes.min,
      reason: "Prueba en frontera mínima inclusiva",
    });
    expect(minResult).toEqual({
      policy: { maxFailedAttempts: 3, lockoutDurationMinutes: 5 },
      changed: true,
    });

    // Límites máximos inclusivos (10, 60).
    const maxResult = await updateSecurityPolicy.execute({
      sessionId: adminSessionId,
      maxFailedAttempts: LOCKOUT_POLICY_LIMITS.maxFailedAttempts.max,
      lockoutDurationMinutes: LOCKOUT_POLICY_LIMITS.lockoutDurationMinutes.max,
      reason: "Prueba en frontera máxima inclusiva",
    });
    expect(maxResult).toEqual({
      policy: { maxFailedAttempts: 10, lockoutDurationMinutes: 60 },
      changed: true,
    });
  });

  it("verifica las 4 combinaciones de modificación de parámetros, comando sin redundancias (C-01) y auditoría exacta", async () => {
    let clockCalls = 0;
    const baseClock = new FixedClock(T0);
    const countingClock: Clock = {
      now: () => {
        clockCalls += 1;
        return baseClock.now();
      },
    };

    const harness = createIntegratedHarness();
    const updateWithCountingClock = new UpdateSecurityPolicy({
      authorizationService: harness.authorize,
      securityPolicyReader: harness.policyStore,
      securityPolicyWriter: harness.policyStore,
      clock: countingClock,
    });
    const adminSessionId = await harness.seedAndLogin({
      id: "admin-4-combos",
      loginIdentifier: "admin_combos",
      role: "SYSTEM_ADMIN",
    });

    const initialSnapshot = await harness.policyStore.readCurrent();

    // Combinación 1/4: Ningún parámetro cambia (5, 15 -> 5, 15) => no-op, sin motivo, sin reloj, sin escritura.
    for (const omittedReason of [undefined, null, "", "   "]) {
      const noopResult = await updateWithCountingClock.execute({
        sessionId: adminSessionId,
        maxFailedAttempts: 5,
        lockoutDurationMinutes: 15,
        reason: omittedReason,
      });
      expect(noopResult).toEqual({
        policy: { maxFailedAttempts: 5, lockoutDurationMinutes: 15 },
        changed: false,
      });
      expect("revision" in noopResult).toBe(false);
      expect("revision" in noopResult.policy).toBe(false);
    }
    expect(clockCalls).toBe(0);
    expect(harness.policyStore.commitCount).toBe(0);
    expect((await harness.policyStore.readCurrent()).revision).toBe(initialSnapshot.revision);
    expect(harness.policyStore.committedAuditEvents).toEqual([]);

    // Combinación 2/4: Solo cambia `maxFailedAttempts` (5, 15 -> 3, 15).
    const t1 = new Date(T0.getTime() + 1 * MINUTE_MS);
    baseClock.setNow(t1);
    const onlyAttemptsResult = await updateWithCountingClock.execute({
      sessionId: adminSessionId,
      maxFailedAttempts: 3,
      lockoutDurationMinutes: 15,
      reason: "  Reducir umbral de intentos fallidos  ",
    });
    expect(onlyAttemptsResult).toEqual({
      policy: { maxFailedAttempts: 3, lockoutDurationMinutes: 15 },
      changed: true,
    });

    // Combinación 3/4: Solo cambia `lockoutDurationMinutes` (3, 15 -> 3, 30).
    const t2 = new Date(T0.getTime() + 2 * MINUTE_MS);
    baseClock.setNow(t2);
    const onlyDurationResult = await updateWithCountingClock.execute({
      sessionId: adminSessionId,
      maxFailedAttempts: 3,
      lockoutDurationMinutes: 30,
      reason: "Ampliar ventana de bloqueo temporal",
    });
    expect(onlyDurationResult).toEqual({
      policy: { maxFailedAttempts: 3, lockoutDurationMinutes: 30 },
      changed: true,
    });

    // Combinación 4/4: Cambian ambos parámetros conjuntamente (3, 30 -> 7, 45).
    const t3 = new Date(T0.getTime() + 3 * MINUTE_MS);
    baseClock.setNow(t3);
    const bothChangedResult = await updateWithCountingClock.execute({
      sessionId: adminSessionId,
      maxFailedAttempts: 7,
      lockoutDurationMinutes: 45,
      reason: "Calibración conjunta tras revisión operativa",
    });
    expect(bothChangedResult).toEqual({
      policy: { maxFailedAttempts: 7, lockoutDurationMinutes: 45 },
      changed: true,
    });

    expect(clockCalls).toBe(3);
    expect(harness.policyStore.commitCount).toBe(3);

    // Verificación C-01: comando único sin duplicación de actor, motivo o valores anteriores/nuevos.
    for (const command of harness.policyStore.lastCommands) {
      expect(Object.keys(command).sort()).toEqual(["audit", "expectedCurrent", "nextPolicy"]);
      expect(Object.keys(command.audit).sort()).toEqual([
        "actorId",
        "actorRole",
        "occurredAt",
        "reason",
      ]);
    }

    // Verificación D4 / CA-05: eventos exactos SECURITY_POLICY_CHANGED y ausencia de secretos.
    const auditEvents = harness.policyStore.committedAuditEvents;
    expect(auditEvents).toEqual([
      {
        occurredAt: t1,
        actorId: "admin-4-combos",
        actorRole: "SYSTEM_ADMIN",
        category: "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
        module: "configuration",
        action: "SECURITY_POLICY_CHANGED",
        targetId: SECURITY_POLICY_TARGET_ID,
        previousValue: { maxFailedAttempts: 5, lockoutDurationMinutes: 15 },
        newValue: { maxFailedAttempts: 3, lockoutDurationMinutes: 15 },
        reason: "Reducir umbral de intentos fallidos",
      },
      {
        occurredAt: t2,
        actorId: "admin-4-combos",
        actorRole: "SYSTEM_ADMIN",
        category: "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
        module: "configuration",
        action: "SECURITY_POLICY_CHANGED",
        targetId: SECURITY_POLICY_TARGET_ID,
        previousValue: { maxFailedAttempts: 3, lockoutDurationMinutes: 15 },
        newValue: { maxFailedAttempts: 3, lockoutDurationMinutes: 30 },
        reason: "Ampliar ventana de bloqueo temporal",
      },
      {
        occurredAt: t3,
        actorId: "admin-4-combos",
        actorRole: "SYSTEM_ADMIN",
        category: "TECHNICAL_GOVERNANCE_AND_MASTER_DATA",
        module: "configuration",
        action: "SECURITY_POLICY_CHANGED",
        targetId: SECURITY_POLICY_TARGET_ID,
        previousValue: { maxFailedAttempts: 3, lockoutDurationMinutes: 30 },
        newValue: { maxFailedAttempts: 7, lockoutDurationMinutes: 45 },
        reason: "Calibración conjunta tras revisión operativa",
      },
    ]);

    const serializedAudit = JSON.stringify(auditEvents);
    expect(serializedAudit).not.toContain(adminSessionId);
    expect(serializedAudit).not.toContain("Clave#");
  });

  it("exige justificación válida cuando cambia al menos un parámetro y rechaza motivos vacíos o en blanco sin invocar reloj ni escritura (D2, C-08)", async () => {
    let clockCalls = 0;
    const harness = createIntegratedHarness();
    const updateWithSpyClock = new UpdateSecurityPolicy({
      authorizationService: harness.authorize,
      securityPolicyReader: harness.policyStore,
      securityPolicyWriter: harness.policyStore,
      clock: {
        now: () => {
          clockCalls += 1;
          return T0;
        },
      },
    });
    const adminSessionId = await harness.seedAndLogin({
      id: "admin-reason",
      loginIdentifier: "admin_reason",
      role: "SYSTEM_ADMIN",
    });
    const snapshotBefore = await harness.policyStore.readCurrent();

    const changeVariants = [
      { maxFailedAttempts: 4, lockoutDurationMinutes: 15 }, // solo intentos
      { maxFailedAttempts: 5, lockoutDurationMinutes: 25 }, // solo duración
      { maxFailedAttempts: 4, lockoutDurationMinutes: 25 }, // ambos
    ];
    const invalidReasons: unknown[] = [undefined, null, "", "   ", "\t\n  ", 123];

    for (const variant of changeVariants) {
      for (const invalidReason of invalidReasons) {
        await expectConfigurationError(
          () =>
            updateWithSpyClock.execute({
              sessionId: adminSessionId,
              maxFailedAttempts: variant.maxFailedAttempts,
              lockoutDurationMinutes: variant.lockoutDurationMinutes,
              reason: invalidReason as string,
            }),
          "INVALID_INPUT",
          { field: "reason" },
        );
      }
    }

    expect(clockCalls).toBe(0);
    expect(harness.policyStore.commitCount).toBe(0);
    expect(await harness.policyStore.readCurrent()).toEqual(snapshotBefore);
    expect(harness.policyStore.committedAuditEvents).toEqual([]);
  });
});

describe("E3.6 — Concurrencia optimista, problema ABA, lecturas corruptas y manejo seguro de excepciones (C-04, C-05, C-07, C-08)", () => {
  it("detecta conflictos concurrentes y el problema ABA desde UpdateSecurityPolicy sin sobrescribir el estado reciente ni reintentar (C-04, C-08)", async () => {
    const harness = createIntegratedHarness();
    const adminSessionId = await harness.seedAndLogin({
      id: "admin-aba",
      loginIdentifier: "admin_aba",
      role: "SYSTEM_ADMIN",
    });

    // Intercalamos un ciclo completo A -> B -> A después de la lectura de UpdateSecurityPolicy
    // y antes de `commitChange()` para demostrar detección real de ABA en la capa de aplicación.
    let interleavedTriggered = false;
    const interleavingReader: ConfigurationSecurityPolicyReader = {
      readCurrent: async () => {
        const snapshotA1 = await harness.policyStore.readCurrent();
        if (!interleavedTriggered) {
          interleavedTriggered = true;
          await harness.updateSecurityPolicy.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: 3,
            lockoutDurationMinutes: 45,
            reason: "Cambio intermedio A -> B",
          });
          await harness.updateSecurityPolicy.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: 5,
            lockoutDurationMinutes: 15,
            reason: "Retorno B -> A con nueva revisión",
          });
        }
        return snapshotA1;
      },
    };

    const staleUpdater = new UpdateSecurityPolicy({
      authorizationService: harness.authorize,
      securityPolicyReader: interleavingReader,
      securityPolicyWriter: harness.policyStore,
      clock: harness.clock,
    });

    const conflictErr = await expectConfigurationError(
      () =>
        staleUpdater.execute({
          sessionId: adminSessionId,
          maxFailedAttempts: 9,
          lockoutDurationMinutes: 55,
          reason: "Intento con revisión A1 obsoleta tras ABA",
        }),
      "CONFLICT",
    );
    expect(conflictErr.outcome).toBeUndefined();

    // Se conserva intacto el estado vigente más reciente (5, 15 en la tercera revisión) y sus 2 eventos.
    const latestPolicy = await harness.getSecurityPolicy.execute({ sessionId: adminSessionId });
    expect(latestPolicy).toEqual({ maxFailedAttempts: 5, lockoutDurationMinutes: 15 });
    expect(harness.policyStore.committedAuditEvents).toHaveLength(2);
    expect(harness.policyStore.committedAuditEvents.map((e) => e.reason)).toEqual([
      "Cambio intermedio A -> B",
      "Retorno B -> A con nueva revisión",
    ]);
  });

  it("rechaza lecturas fallidas o corruptas sin recuperar silenciosamente valores predeterminados (D6, C-07, C-08)", async () => {
    const { getSecurityPolicy, updateSecurityPolicy, seedAndLogin, policyStore } =
      createIntegratedHarness({
        maxFailedAttempts: 8,
        lockoutDurationMinutes: 40,
      });
    const adminSessionId = await seedAndLogin({
      id: "admin-corrupt",
      loginIdentifier: "admin_corrupt",
      role: "SYSTEM_ADMIN",
    });

    const sensitiveInfraMessage =
      "FATAL postgres://svc_config:SuperSecretDbPass!@10.0.0.12:5432/mes_prod timeout";
    policyStore.failNextReadWith(new Error(sensitiveInfraMessage));

    const readFailure = await expectConfigurationError(
      () => getSecurityPolicy.execute({ sessionId: adminSessionId }),
      "DEPENDENCY_FAILURE",
      { outcome: "CONFIRMED_FAILURE" },
    );
    expect(readFailure.message).not.toContain("SuperSecretDbPass!");
    expect(readFailure.message).not.toContain("postgres://");
    expect(readFailure.message).not.toContain(adminSessionId);

    // Lecturas corruptas: snapshot nulo, revisión vacía y parámetros fuera de contrato.
    const corruptSnapshots: unknown[] = [
      null,
      { policy: { maxFailedAttempts: 8, lockoutDurationMinutes: 40 }, revision: "   " },
      { policy: { maxFailedAttempts: 99, lockoutDurationMinutes: 40 }, revision: "sp-rev-1" },
      { policy: { maxFailedAttempts: 8, lockoutDurationMinutes: 0 }, revision: "sp-rev-1" },
    ];

    for (const corrupt of corruptSnapshots) {
      policyStore.returnCorruptSnapshotOnNextRead(corrupt);
      await expectConfigurationError(
        () => getSecurityPolicy.execute({ sessionId: adminSessionId }),
        "DEPENDENCY_FAILURE",
        { outcome: "CONFIRMED_FAILURE" },
      );

      policyStore.returnCorruptSnapshotOnNextRead(corrupt);
      await expectConfigurationError(
        () =>
          updateSecurityPolicy.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: 4,
            lockoutDurationMinutes: 20,
            reason: "No debe escribir sobre lectura corrupta",
          }),
        "DEPENDENCY_FAILURE",
        { outcome: "CONFIRMED_FAILURE" },
      );
    }

    expect(policyStore.commitCount).toBe(0);
    expect(await getSecurityPolicy.execute({ sessionId: adminSessionId })).toEqual({
      maxFailedAttempts: 8,
      lockoutDurationMinutes: 40,
    });
  });

  it("mapea de forma segura fallos inesperados de autorización, reloj y persistencia distinguiendo fallos confirmados e indeterminados (C-05, C-07, C-08)", async () => {
    const harness = createIntegratedHarness();
    const adminSessionId = await harness.seedAndLogin({
      id: "admin-safe-errors",
      loginIdentifier: "admin_safe",
      role: "SYSTEM_ADMIN",
    });

    // 1. Fallo inesperado o respuesta malformada de AuthorizationService (sin filtrar secretos ni sessionId).
    const brokenAuthService: AuthorizationService = {
      authorize: async ({ sessionId }) => {
        throw new Error(`Redis auth failure for token=${sessionId} secret= MasterKey#99`);
      },
    };
    const getWithBrokenAuth = new GetSecurityPolicy({
      authorizationService: brokenAuthService,
      securityPolicyReader: harness.policyStore,
    });
    const updateWithBrokenAuth = new UpdateSecurityPolicy({
      authorizationService: brokenAuthService,
      securityPolicyReader: harness.policyStore,
      securityPolicyWriter: harness.policyStore,
      clock: harness.clock,
    });

    for (const err of [
      await expectConfigurationError(
        () => getWithBrokenAuth.execute({ sessionId: adminSessionId }),
        "DEPENDENCY_FAILURE",
        { outcome: "CONFIRMED_FAILURE" },
      ),
      await expectConfigurationError(
        () =>
          updateWithBrokenAuth.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: 4,
            lockoutDurationMinutes: 20,
            reason: "Motivo válido",
          }),
        "DEPENDENCY_FAILURE",
        { outcome: "CONFIRMED_FAILURE" },
      ),
    ]) {
      expect(err.message).not.toContain(adminSessionId);
      expect(err.message).not.toContain("MasterKey#99");
    }

    const malformedActorAuth: AuthorizationService = {
      authorize: async () => ({ actorId: "", actorRole: "INVALID" as RoleCode }),
    };
    await expectConfigurationError(
      () =>
        new GetSecurityPolicy({
          authorizationService: malformedActorAuth,
          securityPolicyReader: harness.policyStore,
        }).execute({ sessionId: adminSessionId }),
      "DEPENDENCY_FAILURE",
      { outcome: "CONFIRMED_FAILURE" },
    );

    // 2. Fallo de reloj (excepción o Date inválido NaN): no invoca commitChange.
    for (const invalidClock of [
      {
        now: (): Date => {
          throw new Error("NTP source unreachable internal-host.local");
        },
      },
      {
        now: (): Date => new Date(Number.NaN),
      },
    ]) {
      const updateWithBadClock = new UpdateSecurityPolicy({
        authorizationService: harness.authorize,
        securityPolicyReader: harness.policyStore,
        securityPolicyWriter: harness.policyStore,
        clock: invalidClock,
      });
      const clockErr = await expectConfigurationError(
        () =>
          updateWithBadClock.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: 4,
            lockoutDurationMinutes: 20,
            reason: "Ajuste con reloj defectuoso",
          }),
        "DEPENDENCY_FAILURE",
        { outcome: "CONFIRMED_FAILURE" },
      );
      expect(clockErr.message).not.toContain("internal-host.local");
    }
    expect(harness.policyStore.commitCount).toBe(0);

    // 3. Fallos confirmados de escritura de política, auditoría y pre-commit conservan revisión e historial.
    const snapshotBeforeWriteFailures = await harness.policyStore.readCurrent();
    for (const triggerConfirmedFailure of [
      () => harness.policyStore.failNextPolicyWrite(),
      () => harness.policyStore.failNextAuditWrite(),
      () => harness.policyStore.failNextCommitConfirmed(),
    ]) {
      triggerConfirmedFailure();
      await expectConfigurationError(
        () =>
          harness.updateSecurityPolicy.execute({
            sessionId: adminSessionId,
            maxFailedAttempts: 4,
            lockoutDurationMinutes: 25,
            reason: "Intento con fallo confirmado",
          }),
        "DEPENDENCY_FAILURE",
        { outcome: "CONFIRMED_FAILURE" },
      );
      expect(await harness.policyStore.readCurrent()).toEqual(snapshotBeforeWriteFailures);
      expect(harness.policyStore.committedAuditEvents).toEqual([]);
    }

    // 4. Resultados transaccionales indeterminados: no afirma éxito ni afirma rollback (C-07).
    harness.policyStore.failNextCommitIndeterminate();
    const indeterminateErr = await expectConfigurationError(
      () =>
        harness.updateSecurityPolicy.execute({
          sessionId: adminSessionId,
          maxFailedAttempts: 4,
          lockoutDurationMinutes: 25,
          reason: "Intento con corte en confirmación",
        }),
      "DEPENDENCY_FAILURE",
      { outcome: "INDETERMINATE" },
    );
    expect(indeterminateErr.message.toLowerCase()).toContain("indeterminado");
    expect(indeterminateErr.message.toLowerCase()).not.toContain("sin cambios");
    expect(indeterminateErr.message.toLowerCase()).not.toContain("rollback");

    harness.policyStore.failNextCommitUnexpected(
      new Error("Socket closed during COMMIT conn=postgres://admin:SecretPwd@db/mes"),
    );
    const unexpectedCommitErr = await expectConfigurationError(
      () =>
        harness.updateSecurityPolicy.execute({
          sessionId: adminSessionId,
          maxFailedAttempts: 4,
          lockoutDurationMinutes: 25,
          reason: "Intento con excepción cruda de red",
        }),
      "DEPENDENCY_FAILURE",
      { outcome: "INDETERMINATE" },
    );
    expect(unexpectedCommitErr.message).not.toContain("SecretPwd");
    expect(unexpectedCommitErr.message).not.toContain("postgres://");

    const corruptReturnWriter: SecurityPolicyWriter = {
      commitChange: async () =>
        ({ policy: { maxFailedAttempts: 4, lockoutDurationMinutes: 25 }, revision: "" }) as never,
    };
    await expectConfigurationError(
      () =>
        new UpdateSecurityPolicy({
          authorizationService: harness.authorize,
          securityPolicyReader: harness.policyStore,
          securityPolicyWriter: corruptReturnWriter,
          clock: harness.clock,
        }).execute({
          sessionId: adminSessionId,
          maxFailedAttempts: 4,
          lockoutDurationMinutes: 25,
          reason: "Respuesta corrupta del escritor",
        }),
      "DEPENDENCY_FAILURE",
      { outcome: "INDETERMINATE" },
    );
  });

  it("protege la inmutabilidad profunda de DTOs, resultados, políticas iniciales, reloj y adaptador hacia Identity (C-02)", async () => {
    const mutableSeed = { maxFailedAttempts: 6, lockoutDurationMinutes: 20 };
    const sharedClockDate = new Date("2026-12-17T21:00:00.000Z");
    const expectedTimestampMs = sharedClockDate.getTime();

    const policyStore = new InMemorySecurityPolicyStore(mutableSeed);
    mutableSeed.maxFailedAttempts = 3;
    mutableSeed.lockoutDurationMinutes = 60;

    const harness = createIntegratedHarness();
    const adminSessionId = await harness.seedAndLogin({
      id: "admin-immut",
      loginIdentifier: "admin_immut",
      role: "SYSTEM_ADMIN",
    });

    const getPolicy = new GetSecurityPolicy({
      authorizationService: harness.authorize,
      securityPolicyReader: policyStore,
    });
    const updatePolicy = new UpdateSecurityPolicy({
      authorizationService: harness.authorize,
      securityPolicyReader: policyStore,
      securityPolicyWriter: policyStore,
      clock: { now: () => sharedClockDate },
    });
    const readerAdapter = new ConfigurationSecurityPolicyReaderAdapter(policyStore);

    // La mutación posterior del objeto semilla no afectó el estado inicial almacenado.
    const initialDto = await getPolicy.execute({ sessionId: adminSessionId });
    expect(initialDto).toEqual({ maxFailedAttempts: 6, lockoutDurationMinutes: 20 });
    expect(Object.isFrozen(initialDto)).toBe(true);

    const mutableInput = {
      sessionId: adminSessionId,
      maxFailedAttempts: 4,
      lockoutDurationMinutes: 35,
      reason: "Aislamiento defensivo completo",
    };
    const updateResult = await updatePolicy.execute(mutableInput);

    // Mutar el input y la instancia Date compartida del reloj tras ejecutar no altera nada.
    mutableInput.maxFailedAttempts = 10;
    mutableInput.reason = "Alterado después";
    sharedClockDate.setTime(0);

    expect(Object.isFrozen(updateResult)).toBe(true);
    expect(Object.isFrozen(updateResult.policy)).toBe(true);
    expect(updateResult.policy).not.toBe(updateResult.policy);

    const event = policyStore.committedAuditEvents[0]!;
    event.occurredAt.setTime(0);
    expect(event.occurredAt.getTime()).toBe(expectedTimestampMs);
    expect(event.reason).toBe("Aislamiento defensivo completo");

    const adapterPolicyA = await readerAdapter.getLockoutPolicy();
    const adapterPolicyB = await readerAdapter.getLockoutPolicy();
    expect(Object.isFrozen(adapterPolicyA)).toBe(true);
    expect(adapterPolicyA).toEqual({ maxFailedAttempts: 4, lockoutDurationMinutes: 35 });
    expect(adapterPolicyA).not.toBe(adapterPolicyB);
    expect("revision" in adapterPolicyA).toBe(false);
  });
});

describe("E3.6 — Colaboración funcional con Identity (Authorize + Login), P-05 y aislamiento C-06 (CA-04, C-03, C-06, C-08)", () => {
  it("aplica la política actualizada en Login para nuevos bloqueos y reducción de umbral P-05 sin alterar bloqueos vigentes, estados ni sesiones abiertas", async () => {
    const {
      login,
      authorize,
      updateSecurityPolicy,
      userRepository,
      lockoutStateRepository,
      credentialService,
      sessionService,
      identityAuditWriter,
      clock,
      seedAndLogin,
    } = createIntegratedHarness();

    const adminSessionId = await seedAndLogin({
      id: "admin-collab",
      loginIdentifier: "admin_collab",
      role: "SYSTEM_ADMIN",
    });

    // Usuario A: ya bloqueado por 15 minutos antes del cambio de política.
    const originalLockedUntil = new Date(T0.getTime() + 15 * MINUTE_MS);
    userRepository.seed(
      makeUser({
        id: "user-locked",
        loginIdentifier: "op_bloqueado",
        email: "bloqueado@planta.example",
        role: "PLANT_OPERATOR",
        status: "ACTIVE",
      }),
    );
    credentialService.setPassword("user-locked", "ClaveOpA#1");
    lockoutStateRepository.seed(
      "user-locked",
      createLockoutState({ failedAttempts: 5, lockedUntil: originalLockedUntil }),
    );

    // Usuario B: acumula 3 fallos bajo umbral 5 (aún no bloqueado) y mantiene una sesión abierta en otro puesto.
    const userBExistingSession = await seedAndLogin({
      id: "user-accumulated",
      loginIdentifier: "op_acumulado",
      role: "WEIGHBRIDGE_OPERATOR",
      password: "ClaveOpB#1",
    });
    for (let i = 1; i <= 3; i += 1) {
      await expectIdentityError(
        () => login.execute({ loginIdentifier: "op_acumulado", password: `Erronea#${i}` }),
        "INVALID_CREDENTIALS",
      );
    }
    expect((await lockoutStateRepository.findByUserId("user-accumulated"))?.lockedUntil).toBeNull();

    // Usuario C: cuenta INACTIVE que debe permanecer INACTIVE tras actualizar la configuración.
    userRepository.seed(
      makeUser({
        id: "user-inactive",
        loginIdentifier: "op_inactivo",
        email: "op_inactivo@planta.example",
        role: "METALLURGIST",
        status: "INACTIVE",
      }),
    );

    const savedUsersBeforeUpdate = [...userRepository.savedUserIds];

    // SYSTEM_ADMIN reduce el umbral a 3 intentos y aumenta la duración a 40 minutos.
    const updateTime = new Date(T0.getTime() + 2 * MINUTE_MS);
    clock.setNow(updateTime);
    const updated = await updateSecurityPolicy.execute({
      sessionId: adminSessionId,
      maxFailedAttempts: 3,
      lockoutDurationMinutes: 40,
      reason: "Reducción de umbral a 3 intentos y bloqueo de 40 minutos",
    });
    expect(updated).toEqual({
      policy: { maxFailedAttempts: 3, lockoutDurationMinutes: 40 },
      changed: true,
    });

    // Sin barrido masivo ni alteración de cuentas o sesiones existentes al guardar la configuración.
    expect(userRepository.savedUserIds).toEqual(savedUsersBeforeUpdate);
    expect((await userRepository.findById("user-inactive"))?.status).toBe("INACTIVE");
    expect((await lockoutStateRepository.findByUserId("user-accumulated"))?.lockedUntil).toBeNull();
    expect(
      await authorize.execute({
        sessionId: userBExistingSession,
        permission: "session.logout",
      }),
    ).toEqual({ actorId: "user-accumulated", actorRole: "WEIGHBRIDGE_OPERATOR" });

    // Usuario A conserva su bloqueo original (15 min desde T0, no se extiende a 40 min) y expira en T0 + 15 min.
    clock.setNow(new Date(originalLockedUntil.getTime() - 1));
    await expectIdentityError(
      () => login.execute({ loginIdentifier: "op_bloqueado", password: "ClaveOpA#1" }),
      "INVALID_CREDENTIALS",
    );
    expect((await lockoutStateRepository.findByUserId("user-locked"))?.lockedUntil?.getTime()).toBe(
      originalLockedUntil.getTime(),
    );

    clock.setNow(originalLockedUntil);
    const unlockedByExpiry = await login.execute({
      loginIdentifier: "op_bloqueado",
      password: "ClaveOpA#1",
    });
    expect(unlockedByExpiry.actor.actorId).toBe("user-locked");

    // Usuario B: en su siguiente intento (incluso con contraseña correcta), se evalúa el nuevo umbral (3 >= 3)
    // antes de verificar credenciales y se bloquea por la nueva duración vigente (40 min) conforme a P-05 §6.3.
    const verifiedCallsBeforeUserBAttempt = credentialService.verifiedUserIds.length;
    const attemptTime = new Date(T0.getTime() + 16 * MINUTE_MS);
    clock.setNow(attemptTime);

    await expectIdentityError(
      () => login.execute({ loginIdentifier: "op_acumulado", password: "ClaveOpB#1" }),
      "INVALID_CREDENTIALS",
    );
    expect(credentialService.verifiedUserIds).toHaveLength(verifiedCallsBeforeUserBAttempt);

    const expectedNewLockedUntil = new Date(attemptTime.getTime() + 40 * MINUTE_MS);
    const userBLockState = await lockoutStateRepository.findByUserId("user-accumulated");
    expect(userBLockState?.failedAttempts).toBe(3);
    expect(userBLockState?.lockedUntil?.getTime()).toBe(expectedNewLockedUntil.getTime());

    // La sesión previa de Usuario B sigue abierta (P-05 §6.6).
    expect(sessionService.activeSessionsFor("user-accumulated")).toEqual([userBExistingSession]);
    expect(
      identityAuditWriter.events.some(
        (event) =>
          event.action === "ACCOUNT_LOCKED" && event.targetId === "user-accumulated",
      ),
    ).toBe(true);
  });

  it("aísla errores de Configuration en Login con comportamiento fail-closed y mecanismos propios de Identity (C-06, D6)", async () => {
    const {
      login,
      policyStore,
      policyReaderAdapter,
      userRepository,
      lockoutStateRepository,
      credentialService,
      sessionService,
      identityAuditWriter,
      clock,
    } = createIntegratedHarness();

    userRepository.seed(
      makeUser({
        id: "user-1",
        loginIdentifier: "operador_1",
        email: "op1@planta.example",
        role: "PLANT_OPERATOR",
      }),
    );
    credentialService.setPassword("user-1", "ClaveCorrecta#1");

    // 1. El adaptador de Configuration traduce errores internos de Configuration a SecurityPolicyUnavailableError.
    policyStore.failNextReadWith(
      new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        "Detalle interno de Configuration postgres://secret",
        undefined,
        "CONFIRMED_FAILURE",
      ),
    );
    await expect(policyReaderAdapter.getLockoutPolicy()).rejects.toBeInstanceOf(
      SecurityPolicyUnavailableError,
    );

    // 2. Cuando falla la lectura de política durante Login, Login rechaza fail-closed con IdentityApplicationError(DEPENDENCY_FAILURE).
    policyStore.failNextReadWith(
      new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        "Fallo interno de Configuration",
        undefined,
        "CONFIRMED_FAILURE",
      ),
    );
    const loginErrOnStoreFailure = await expectIdentityError(
      () => login.execute({ loginIdentifier: "operador_1", password: "ClaveCorrecta#1" }),
      "DEPENDENCY_FAILURE",
    );
    expect(loginErrOnStoreFailure).not.toBeInstanceOf(ConfigurationApplicationError);
    expect(loginErrOnStoreFailure.message).not.toContain("Configuration");
    expect(credentialService.verifiedUserIds).toEqual([]);
    expect(sessionService.activeSessionsFor("user-1")).toEqual([]);

    // 3. También aísla snapshots corruptos en el almacén sin caer en DEFAULT_LOCKOUT_POLICY_CONFIG.
    policyStore.returnCorruptSnapshotOnNextRead({
      policy: { maxFailedAttempts: 1, lockoutDurationMinutes: 1 },
      revision: "rev-corrupta",
    });
    await expectIdentityError(
      () => login.execute({ loginIdentifier: "operador_1", password: "ClaveCorrecta#1" }),
      "DEPENDENCY_FAILURE",
    );

    // 4. Incluso si un lector defectuoso devolviera datos inválidos o lanzara ConfigurationApplicationError directo,
    // Login nunca propaga errores de Configuration ni valores fuera de contrato.
    const foreignThrowingReader: SecurityPolicyReader = {
      getLockoutPolicy: async () => {
        throw new ConfigurationApplicationError("DEPENDENCY_FAILURE", "Error foráneo directo");
      },
    };
    const loginWithForeignError = new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader: foreignThrowingReader,
      credentialService,
      sessionService,
      auditWriter: identityAuditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    const isolatedForeignErr = await expectIdentityError(
      () =>
        loginWithForeignError.execute({
          loginIdentifier: "operador_1",
          password: "ClaveCorrecta#1",
        }),
      "DEPENDENCY_FAILURE",
    );
    expect(isolatedForeignErr).not.toBeInstanceOf(ConfigurationApplicationError);

    const corruptDirectReader: SecurityPolicyReader = {
      getLockoutPolicy: async () =>
        ({ maxFailedAttempts: 0, lockoutDurationMinutes: 999 }) as LockoutPolicyConfig,
    };
    const loginWithCorruptPolicy = new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader: corruptDirectReader,
      credentialService,
      sessionService,
      auditWriter: identityAuditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expectIdentityError(
      () =>
        loginWithCorruptPolicy.execute({
          loginIdentifier: "operador_1",
          password: "ClaveCorrecta#1",
        }),
      "DEPENDENCY_FAILURE",
    );
    expect(sessionService.activeSessionsFor("user-1")).toEqual([]);
  });

  it("respeta estrictamente las fronteras arquitectónicas entre Identity y Configuration sin ciclos ni acoplamiento inverso (C-03, CA-07)", () => {
    const repoRoot = process.cwd();
    const identityDir = path.join(repoRoot, "src", "modules", "identity");
    const configDir = path.join(repoRoot, "src", "modules", "configuration");
    const configPortsDir = path.join(configDir, "ports");

    // 1. Identity no importa nada de Configuration (ausencia de dependencia circular).
    for (const file of listTypeScriptFiles(identityDir)) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/modules\/configuration/);
    }

    // 2. Los puertos de Configuration no importan DTOs, errores ni casos de uso de `configuration/application`.
    for (const file of listTypeScriptFiles(configPortsDir)) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/application\//);
    }

    // 3. Configuration solo consume contratos públicos autorizados de Identity (nunca `identity/application` ni `identity/adapters`).
    for (const file of listTypeScriptFiles(configDir)) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/modules\/identity\/application/);
      expect(source).not.toMatch(/modules\/identity\/adapters/);
    }
  });
});
