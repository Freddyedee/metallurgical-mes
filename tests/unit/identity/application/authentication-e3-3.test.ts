/**
 * Pruebas de aplicación con dobles en memoria para E3.3:
 * Login con adaptadores de prueba (sin LockoutPolicy ni Logout todavía).
 *
 * Trazabilidad: RF-002 / CU-002, RF-007 (corte mínimo LOGIN_FAILED);
 * DA-005, DA-006, DA-007, DA-008; reglas I-09, I-11, I-12, I-16;
 * T-ID (nivel A): T-ID-17 (integración sesión), T-ID-18 (integración sesión),
 * T-ID-19, T-ID-20, T-ID-37, T-ID-39.
 */
import { describe, expect, it } from "vitest";

import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { ChangeUserRole } from "@/modules/identity/application/use-cases/change-user-role";
import { DeactivateUser } from "@/modules/identity/application/use-cases/deactivate-user";
import { ListUsers } from "@/modules/identity/application/use-cases/list-users";
import { Login, type LoginInput } from "@/modules/identity/application/use-cases/login";
import { ROLE_CODES } from "@/modules/identity/domain/role";
import { User, type CreateUserProps, type UserStatus } from "@/modules/identity/domain/user";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import type { CredentialService } from "@/modules/identity/ports/outbound/credential-service";
import type { SessionService } from "@/modules/identity/ports/outbound/session-service";
import { FixedClock } from "../fakes/fixed-clock";
import { InMemoryAuditWriter } from "../fakes/in-memory-audit-writer";
import { InMemoryCredentialService } from "../fakes/in-memory-credential-service";
import { InMemoryLockoutStateRepository } from "../fakes/in-memory-lockout-state-repository";
import { InMemorySecurityPolicyReader } from "../fakes/in-memory-security-policy-reader";
import { InMemorySessionService } from "../fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../fakes/in-memory-user-repository";
import { PassThroughTransactionRunner } from "../fakes/pass-through-transaction-runner";

const T0 = new Date("2026-12-16T14:00:00.000Z");

function makeUser(overrides: Partial<CreateUserProps> & { status?: UserStatus } = {}): User {
  const { status = "ACTIVE", ...props } = overrides;
  return User.reconstitute({
    id: "user-001",
    loginIdentifier: "jperez",
    email: "jperez@planta.example",
    firstName: "Juan",
    lastName: "Pérez",
    role: "WEIGHBRIDGE_OPERATOR",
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
    listUsers: new ListUsers({ userRepository, auditWriter, clock }),
    changeUserRole: new ChangeUserRole({ userRepository, sessionService, auditWriter, clock, transactionRunner }),
    deactivateUser: new DeactivateUser({ userRepository, sessionService, auditWriter, clock, transactionRunner }),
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
  throw new Error("Se esperaba que Login lanzara IdentityApplicationError");
}

describe("E3.3 — Login exitoso (RF-002 / CU-002, T-ID-19)", () => {
  it("autentica los ocho roles oficiales, emite sesión y construye contexto confiable sin LOGIN_SUCCEEDED", async () => {
    const { login, userRepository, credentialService, sessionService, auditWriter, clock } = createHarness();

    for (const [index, role] of ROLE_CODES.entries()) {
      const userId = `user-${index + 1}`;
      const loginIdentifier = `operador_${index + 1}`;
      const plainPassword = ` ClaveSegura#${index + 1} `;

      userRepository.seed(
        makeUser({
          id: userId,
          loginIdentifier,
          email: `${loginIdentifier}@planta.example`,
          role,
        }),
      );
      credentialService.setPassword(userId, plainPassword);

      const instant = new Date(T0.getTime() + index * 1000);
      clock.setNow(instant);

      const result = await login.execute({
        loginIdentifier: `  ${loginIdentifier.toUpperCase()} `,
        password: plainPassword,
      });

      expect(result.sessionId).toBe(`sess-issued-${index + 1}`);
      expect(result.issuedAt.getTime()).toBe(instant.getTime());
      expect(result.actor).toEqual({
        actorId: userId,
        actorRole: role,
        actorStatus: "ACTIVE",
      });
      expect(sessionService.activeSessionsFor(userId)).toEqual([result.sessionId]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.actor)).toBe(true);

      // La referencia Date devuelta por issuedAt no permite mutar el resultado.
      result.issuedAt.setTime(0);
      expect(result.issuedAt.getTime()).toBe(instant.getTime());
    }

    expect(auditWriter.events).toHaveLength(0);
  });

  it("no recorta espacios de password al verificar la credencial", async () => {
    const { login, userRepository, credentialService } = createHarness();
    userRepository.seed(makeUser());
    credentialService.setPassword("user-001", "clave-exacta");

    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: " clave-exacta " }),
      "INVALID_CREDENTIALS",
    );
  });
});

describe("E3.3 — Rechazos uniformes, auditoría LOGIN_FAILED y privacidad (T-ID-20, T-ID-37)", () => {
  it("devuelve código y mensaje idénticos para usuario inexistente, contraseña incorrecta y cuenta INACTIVE", async () => {
    const { login, userRepository, credentialService, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "user-active", loginIdentifier: "activo", email: "a@planta.example" }));
    userRepository.seed(
      makeUser({
        id: "user-inactive",
        loginIdentifier: "inactivo",
        email: "i@planta.example",
        status: "INACTIVE",
      }),
    );
    credentialService.setPassword("user-active", "ClaveCorrecta1");
    credentialService.setPassword("user-inactive", "ClaveCorrecta2");

    const unknownUserError = await expectApplicationError(
      () => login.execute({ loginIdentifier: "no_existe", password: "SecretoNoRegistrable1" }),
      "INVALID_CREDENTIALS",
    );
    const wrongPasswordError = await expectApplicationError(
      () => login.execute({ loginIdentifier: "activo", password: "SecretoNoRegistrable2" }),
      "INVALID_CREDENTIALS",
    );
    const inactiveUserError = await expectApplicationError(
      () => login.execute({ loginIdentifier: "inactivo", password: "ClaveCorrecta2" }),
      "INVALID_CREDENTIALS",
    );

    expect(unknownUserError.field).toBeUndefined();
    expect(wrongPasswordError.field).toBeUndefined();
    expect(inactiveUserError.field).toBeUndefined();
    expect(wrongPasswordError.message).toBe(unknownUserError.message);
    expect(inactiveUserError.message).toBe(unknownUserError.message);

    // No se verifica contraseña de cuentas inexistentes ni INACTIVE, y no se emiten sesiones.
    expect(credentialService.verifiedUserIds).toEqual(["user-active"]);
    expect(sessionService.activeSessionsFor("user-active")).toEqual([]);
    expect(sessionService.activeSessionsFor("user-inactive")).toEqual([]);

    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "LOGIN_FAILED",
        targetId: null,
        previousValue: null,
        newValue: { reason: "USER_NOT_FOUND" },
      },
      {
        occurredAt: T0,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "LOGIN_FAILED",
        targetId: "user-active",
        previousValue: null,
        newValue: { reason: "INVALID_CREDENTIALS" },
      },
      {
        occurredAt: T0,
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "LOGIN_FAILED",
        targetId: "user-inactive",
        previousValue: null,
        newValue: { reason: "ACCOUNT_INACTIVE" },
      },
    ]);

    const serializedAudit = JSON.stringify(auditWriter.events);
    expect(serializedAudit).not.toContain("SecretoNoRegistrable1");
    expect(serializedAudit).not.toContain("SecretoNoRegistrable2");
    expect(serializedAudit).not.toContain("ClaveCorrecta2");
    expect(serializedAudit).not.toContain("no_existe");
  });

  it("rechaza entradas vacías o malformadas con INVALID_INPUT sin consultar credenciales ni auditar LOGIN_FAILED", async () => {
    const { login, credentialService, auditWriter } = createHarness();

    await expectApplicationError(
      () => login.execute(null as unknown as LoginInput),
      "INVALID_INPUT",
      "input",
    );
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "   ", password: "abc" }),
      "INVALID_INPUT",
      "loginIdentifier",
    );
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "" }),
      "INVALID_INPUT",
      "password",
    );

    expect(credentialService.verifiedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });
});

describe("E3.3 — Separación entre autorización del contexto y revocación de sesión (Decisión #9)", () => {
  it("el contexto construido por Login autoriza operaciones según rol en servidor (E3.1)", async () => {
    const { login, listUsers, userRepository, credentialService } = createHarness();
    userRepository.seed(makeUser({ id: "admin-1", loginIdentifier: "admin", email: "a@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "op-1", loginIdentifier: "oper", email: "o@planta.example", role: "PLANT_OPERATOR" }));
    credentialService.setPassword("admin-1", "pass-admin");
    credentialService.setPassword("op-1", "pass-op");

    const adminLogin = await login.execute({ loginIdentifier: "admin", password: "pass-admin" });
    const operatorLogin = await login.execute({ loginIdentifier: "oper", password: "pass-op" });

    const listed = await listUsers.execute(adminLogin.actor);
    expect(listed).toHaveLength(2);
    expect(listed.every((dto) => !("sessionId" in dto))).toBe(true);

    await expectApplicationError(() => listUsers.execute(operatorLogin.actor), "FORBIDDEN");
  });

  it("la sesión emitida por Login queda revocada tras ChangeUserRole o DeactivateUser (T-ID-17, T-ID-18)", async () => {
    const { login, changeUserRole, deactivateUser, userRepository, credentialService, sessionService } = createHarness();
    userRepository.seed(makeUser({ id: "admin-1", loginIdentifier: "admin", email: "a@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "u-1", loginIdentifier: "u1", email: "u1@planta.example", role: "LAB_CHEMIST" }));
    userRepository.seed(makeUser({ id: "u-2", loginIdentifier: "u2", email: "u2@planta.example", role: "METALLURGIST" }));
    credentialService.setPassword("admin-1", "pass-admin");
    credentialService.setPassword("u-1", "pass-u1");
    credentialService.setPassword("u-2", "pass-u2");

    const adminLogin = await login.execute({ loginIdentifier: "admin", password: "pass-admin" });
    const firstUserLogin = await login.execute({ loginIdentifier: "u1", password: "pass-u1" });
    const secondUserLogin = await login.execute({ loginIdentifier: "u2", password: "pass-u2" });

    expect(sessionService.activeSessionsFor("u-1")).toEqual([firstUserLogin.sessionId]);
    expect(sessionService.activeSessionsFor("u-2")).toEqual([secondUserLogin.sessionId]);

    await changeUserRole.execute(adminLogin.actor, { userId: "u-1", newRole: "QUALITY_ANALYST" });
    expect(sessionService.activeSessionsFor("u-1")).toEqual([]);
    expect(sessionService.activeSessionsFor("u-2")).toEqual([secondUserLogin.sessionId]);

    await deactivateUser.execute(adminLogin.actor, { userId: "u-2" });
    expect(sessionService.activeSessionsFor("u-2")).toEqual([]);
    expect(sessionService.activeSessionsFor("admin-1")).toEqual([adminLogin.sessionId]);
  });
});

describe("E3.3 — Fallos de dependencias sin éxito falso (T-ID-39)", () => {
  it("propaga fallos de CredentialService, SessionService y AuditWriter sin emitir sesión", async () => {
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
    credentialService.setPassword("user-001", "Clave1");

    const credentialFailure = new Error("Servicio de credenciales caído");
    const failingCredentials: CredentialService = {
      provisionPassword: async () => {
        throw credentialFailure;
      },
      verifyPassword: async () => {
        throw credentialFailure;
      },
    };
    const loginWithFailingCreds = new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService: failingCredentials,
      sessionService,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      loginWithFailingCreds.execute({ loginIdentifier: "jperez", password: "Clave1" }),
    ).rejects.toBe(credentialFailure);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);

    const sessionFailure = new Error("Servicio de sesiones caído");
    const failingSessions: SessionService = {
      createSession: async () => {
        throw sessionFailure;
      },
      resolveSession: async () => null,
      revokeSession: async () => {},
      revokeAllForUser: async () => {},
    };
    const loginWithFailingSession = new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService,
      sessionService: failingSessions,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      loginWithFailingSession.execute({ loginIdentifier: "jperez", password: "Clave1" }),
    ).rejects.toBe(sessionFailure);

    const auditFailure = new Error("Bitácora caída");
    const failingAudit: AuditWriter = {
      write: async () => {
        throw auditFailure;
      },
    };
    const loginWithFailingAudit = new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader,
      credentialService,
      sessionService,
      auditWriter: failingAudit,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(
      loginWithFailingAudit.execute({ loginIdentifier: "jperez", password: "incorrecta" }),
    ).rejects.toBe(auditFailure);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
  });
});
