/**
 * Pruebas de aplicación con dobles en memoria para E3.5:
 * Authorize (y puerto público AuthorizationService), Logout y RevokeUserSessions.
 *
 * Trazabilidad: RF-001 / CU-001 (I-08), RF-002 / CU-002 (I-12, I-13),
 * corte mínimo RF-007 (ACCESS_DENIED; P-10 diferido sin LOGOUT_SUCCEEDED ni
 * USER_SESSIONS_REVOKED); P-05 §6.6 y P-06 aprobados en E2-A;
 * DA-002, DA-005, DA-006, DA-007, DA-008;
 * T-ID (nivel A): T-ID-11, T-ID-12, T-ID-17, T-ID-18, T-ID-22, T-ID-29,
 * T-ID-30, T-ID-37, T-ID-39.
 */
import { describe, expect, it } from "vitest";

import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { Authorize, type AuthorizeInput } from "@/modules/identity/application/use-cases/authorize";
import { ChangeUserRole } from "@/modules/identity/application/use-cases/change-user-role";
import { DeactivateUser } from "@/modules/identity/application/use-cases/deactivate-user";
import { Login } from "@/modules/identity/application/use-cases/login";
import { Logout, type LogoutInput } from "@/modules/identity/application/use-cases/logout";
import {
  RevokeUserSessions,
  type RevokeUserSessionsInput,
} from "@/modules/identity/application/use-cases/revoke-user-sessions";
import { PERMISSIONS, type Permission } from "@/modules/identity/domain/permissions";
import { ROLE_CODES } from "@/modules/identity/domain/role";
import { User, type CreateUserProps, type UserStatus } from "@/modules/identity/domain/user";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import type { UserRepository } from "@/modules/identity/ports/outbound/repositories/user-repository";
import type { SessionService } from "@/modules/identity/ports/outbound/session-service";
import { FixedClock } from "../fakes/fixed-clock";
import { InMemoryAuditWriter } from "../fakes/in-memory-audit-writer";
import { InMemoryCredentialService } from "../fakes/in-memory-credential-service";
import { InMemoryLockoutStateRepository } from "../fakes/in-memory-lockout-state-repository";
import { InMemorySecurityPolicyReader } from "../fakes/in-memory-security-policy-reader";
import { InMemorySessionService } from "../fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../fakes/in-memory-user-repository";
import { PassThroughTransactionRunner } from "../fakes/pass-through-transaction-runner";

const T0 = new Date("2026-12-16T20:00:00.000Z");

const ADMIN_ACTOR: AuthenticatedActorContext = {
  actorId: "admin-001",
  actorRole: "SYSTEM_ADMIN",
  actorStatus: "ACTIVE",
};

const NON_ADMIN_ROLES = ROLE_CODES.filter((role) => role !== "SYSTEM_ADMIN");
// WP-0.3: antes `PERMISSIONS` sin `session.logout` (válido solo con el catálogo de 11).
// Se acota a los 10 permisos administrativos de M 0.1 (identity.* y security.*).
const ADMIN_ONLY_PERMISSIONS = PERMISSIONS.filter(
  (permission) => permission.startsWith("identity.") || permission.startsWith("security."),
);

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

  const authorize = new Authorize({ sessionService, userRepository, auditWriter, clock });
  const authorizationService: AuthorizationService = authorize;

  return {
    userRepository,
    lockoutStateRepository,
    securityPolicyReader,
    credentialService,
    sessionService,
    auditWriter,
    clock,
    transactionRunner,
    authorize,
    authorizationService,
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
    logout: new Logout({ sessionService, userRepository, auditWriter, clock }),
    revokeUserSessions: new RevokeUserSessions({ userRepository, sessionService, auditWriter, clock, transactionRunner }),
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
  throw new Error("Se esperaba que el caso de uso lanzara IdentityApplicationError");
}

describe("E3.5 — Authorize y puerto público AuthorizationService (T-ID-11, T-ID-12, T-ID-30)", () => {
  it("autoriza según los ocho roles oficiales vigentes en servidor y devuelve VerifiedActor sin sessionId", async () => {
    const { authorizationService, login, userRepository, credentialService, auditWriter } = createHarness();

    for (const [index, role] of ROLE_CODES.entries()) {
      const userId = `u-${role}`;
      const loginIdentifier = `usr_${index + 1}`;
      userRepository.seed(
        makeUser({
          id: userId,
          loginIdentifier,
          email: `${loginIdentifier}@planta.example`,
          role,
        }),
      );
      credentialService.setPassword(userId, `Clave#${index + 1}`);

      const { sessionId } = await login.execute({
        loginIdentifier,
        password: `Clave#${index + 1}`,
      });

      const verifiedForLogout = await authorizationService.authorize({
        sessionId,
        permission: "session.logout",
      });
      expect(verifiedForLogout).toEqual({ actorId: userId, actorRole: role });
      expect(Object.isFrozen(verifiedForLogout)).toBe(true);
      expect("sessionId" in verifiedForLogout).toBe(false);

      if (role === "SYSTEM_ADMIN") {
        for (const permission of ADMIN_ONLY_PERMISSIONS) {
          const verifiedAdmin = await authorizationService.authorize({ sessionId, permission });
          expect(verifiedAdmin).toEqual({ actorId: userId, actorRole: "SYSTEM_ADMIN" });
        }
      } else {
        for (const permission of ADMIN_ONLY_PERMISSIONS) {
          await expectApplicationError(
            () => authorizationService.authorize({ sessionId, permission, targetId: "ctx-target-1" }),
            "FORBIDDEN",
          );
        }
      }
    }

    expect(auditWriter.events).toHaveLength(NON_ADMIN_ROLES.length * ADMIN_ONLY_PERMISSIONS.length);
    expect(
      auditWriter.events.every(
        (event) =>
          event.action === "ACCESS_DENIED" &&
          event.targetId === "ctx-target-1" &&
          event.actorId !== null &&
          event.actorRole !== "SYSTEM_ADMIN",
      ),
    ).toBe(true);
  });

  it("deniega por defecto permisos desconocidos o fuera del catálogo e ignora roles manipulados en la entrada (T-ID-12, T-ID-30)", async () => {
    const { authorize, login, userRepository, credentialService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "admin-1", loginIdentifier: "admin", email: "a@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "op-1", loginIdentifier: "oper", email: "o@planta.example", role: "PLANT_OPERATOR" }));
    credentialService.setPassword("admin-1", "ClaveAdmin#1");
    credentialService.setPassword("op-1", "ClaveOper#1");

    const adminLogin = await login.execute({ loginIdentifier: "admin", password: "ClaveAdmin#1" });
    const operatorLogin = await login.execute({ loginIdentifier: "oper", password: "ClaveOper#1" });

    for (const unapprovedPermission of [
      "reception.weighing.register",
      "identity.users.activate",
      "identity.roles.read",
      "",
    ]) {
      await expectApplicationError(
        () =>
          authorize.execute({
            sessionId: adminLogin.sessionId,
            permission: unapprovedPermission as Permission,
          }),
        "FORBIDDEN",
      );
    }

    // Inyectar campos extra `actorRole: "SYSTEM_ADMIN"` en la entrada no altera la autoridad real del servidor.
    const manipulatedPayload = {
      sessionId: operatorLogin.sessionId,
      permission: "identity.users.create",
      actorRole: "SYSTEM_ADMIN",
      role: "SYSTEM_ADMIN",
      status: "ACTIVE",
    } as AuthorizeInput;

    await expectApplicationError(() => authorize.execute(manipulatedPayload), "FORBIDDEN");

    const lastDenied = auditWriter.events.at(-1);
    expect(lastDenied).toMatchObject({
      action: "ACCESS_DENIED",
      actorId: "op-1",
      actorRole: "PLANT_OPERATOR",
      newValue: { permission: "identity.users.create" },
    });
  });

  it("rechaza sesiones inexistentes, vacías o de cuentas no encontradas con UNAUTHENTICATED y deniega cuentas INACTIVE con FORBIDDEN", async () => {
    const { authorize, userRepository, sessionService, auditWriter } = createHarness();

    await expectApplicationError(
      () => authorize.execute(null as unknown as AuthorizeInput),
      "UNAUTHENTICATED",
    );
    await expectApplicationError(
      () => authorize.execute({ sessionId: "   ", permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
    await expectApplicationError(
      () => authorize.execute({ sessionId: "sess-inexistente", permission: "session.logout" }),
      "UNAUTHENTICATED",
    );

    // Sesión huérfana cuyo usuario no existe en UserRepository.
    sessionService.seedSession("usuario-borrado", "sess-huerfana");
    await expectApplicationError(
      () => authorize.execute({ sessionId: "sess-huerfana", permission: "session.logout" }),
      "UNAUTHENTICATED",
    );

    // El identificador de sesión es exacto: espacios laterales no resuelven una sesión válida.
    userRepository.seed(makeUser({ id: "u-activo" }));
    sessionService.seedSession("u-activo", "sess-exacta");
    await expectApplicationError(
      () => authorize.execute({ sessionId: " sess-exacta ", permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
    expect(auditWriter.events).toHaveLength(0);

    // Sesión residual sobre cuenta INACTIVE: deniega con FORBIDDEN y audita ACCESS_DENIED.
    userRepository.seed(
      makeUser({
        id: "u-inactivo",
        loginIdentifier: "inactivo",
        email: "inactivo@planta.example",
        role: "SYSTEM_ADMIN",
        status: "INACTIVE",
      }),
    );
    sessionService.seedSession("u-inactivo", "sess-residual-inactiva");

    await expectApplicationError(
      () => authorize.execute({ sessionId: "sess-residual-inactiva", permission: "identity.users.list" }),
      "FORBIDDEN",
    );
    expect(auditWriter.events).toHaveLength(1);
    expect(auditWriter.events[0]).toMatchObject({
      action: "ACCESS_DENIED",
      actorId: "u-inactivo",
      actorRole: "SYSTEM_ADMIN",
    });
  });
});

describe("E3.5 — Logout: cierre de sesión propia e imposibilidad de reutilización (T-ID-29)", () => {
  it("los ocho roles cierran su propia sesión sin evento P-10 e impiden reutilizar el sessionId", async () => {
    const { authorize, login, logout, userRepository, credentialService, auditWriter } = createHarness();

    for (const [index, role] of ROLE_CODES.entries()) {
      const userId = `u-logout-${role}`;
      const loginIdentifier = `logout_${index + 1}`;
      userRepository.seed(
        makeUser({
          id: userId,
          loginIdentifier,
          email: `${loginIdentifier}@planta.example`,
          role,
        }),
      );
      credentialService.setPassword(userId, `Pass#${index + 1}`);

      const { sessionId } = await login.execute({
        loginIdentifier,
        password: `Pass#${index + 1}`,
      });

      await logout.execute({ sessionId });

      // Reutilizar el sessionId en Authorize o en un segundo Logout falla con UNAUTHENTICATED.
      await expectApplicationError(
        () => authorize.execute({ sessionId, permission: "session.logout" }),
        "UNAUTHENTICATED",
      );
      await expectApplicationError(() => logout.execute({ sessionId }), "UNAUTHENTICATED");
    }

    expect(auditWriter.events).toEqual([]);
  });

  it("conserva otras sesiones paralelas del mismo usuario y sesiones de otros usuarios al cerrar una sesión", async () => {
    const { authorize, login, logout, userRepository, credentialService, sessionService } = createHarness();
    userRepository.seed(makeUser({ id: "u-1", loginIdentifier: "u1", email: "u1@planta.example" }));
    userRepository.seed(makeUser({ id: "u-2", loginIdentifier: "u2", email: "u2@planta.example" }));
    credentialService.setPassword("u-1", "ClaveU1#");
    credentialService.setPassword("u-2", "ClaveU2#");

    const firstDevice = await login.execute({ loginIdentifier: "u1", password: "ClaveU1#" });
    const secondDevice = await login.execute({ loginIdentifier: "u1", password: "ClaveU1#" });
    const otherUserSession = await login.execute({ loginIdentifier: "u2", password: "ClaveU2#" });

    await logout.execute({ sessionId: firstDevice.sessionId });

    expect(sessionService.activeSessionsFor("u-1")).toEqual([secondDevice.sessionId]);
    expect(sessionService.activeSessionsFor("u-2")).toEqual([otherUserSession.sessionId]);

    await expectApplicationError(
      () => authorize.execute({ sessionId: firstDevice.sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
    expect(
      await authorize.execute({ sessionId: secondDevice.sessionId, permission: "session.logout" }),
    ).toEqual({ actorId: "u-1", actorRole: "PLANT_OPERATOR" });
    expect(
      await authorize.execute({ sessionId: otherUserSession.sessionId, permission: "session.logout" }),
    ).toEqual({ actorId: "u-2", actorRole: "PLANT_OPERATOR" });
  });

  it("rechaza entradas inválidas o sesiones inexistentes en Logout con UNAUTHENTICATED y cuentas INACTIVE con FORBIDDEN", async () => {
    const { logout, userRepository, sessionService, auditWriter } = createHarness();

    await expectApplicationError(
      () => logout.execute(null as unknown as LogoutInput),
      "UNAUTHENTICATED",
    );
    await expectApplicationError(() => logout.execute({ sessionId: "" }), "UNAUTHENTICATED");
    await expectApplicationError(
      () => logout.execute({ sessionId: "sess-desconocida" }),
      "UNAUTHENTICATED",
    );
    expect(auditWriter.events).toHaveLength(0);

    userRepository.seed(makeUser({ id: "u-inactivo", status: "INACTIVE" }));
    sessionService.seedSession("u-inactivo", "sess-inactiva");

    await expectApplicationError(
      () => logout.execute({ sessionId: "sess-inactiva" }),
      "FORBIDDEN",
    );
    expect(auditWriter.events).toHaveLength(1);
    expect(auditWriter.events[0]?.action).toBe("ACCESS_DENIED");
  });
});

describe("E3.5 — RevokeUserSessions: revocación administrativa y prohibición de auto-revocación (P-06)", () => {
  it("SYSTEM_ADMIN revoca todas las sesiones abiertas de otro usuario sin afectar terceros ni emitir evento P-10", async () => {
    const { authorize, login, revokeUserSessions, userRepository, credentialService, sessionService, auditWriter } =
      createHarness();
    userRepository.seed(makeUser({ id: ADMIN_ACTOR.actorId, loginIdentifier: "admin", email: "a@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "u-target", loginIdentifier: "target", email: "t@planta.example", role: "METALLURGIST" }));
    userRepository.seed(makeUser({ id: "u-other", loginIdentifier: "other", email: "o@planta.example", role: "LAB_CHEMIST" }));
    credentialService.setPassword(ADMIN_ACTOR.actorId, "AdminPass#1");
    credentialService.setPassword("u-target", "TargetPass#1");
    credentialService.setPassword("u-other", "OtherPass#1");

    const adminSession = await login.execute({ loginIdentifier: "admin", password: "AdminPass#1" });
    const targetSessionA = await login.execute({ loginIdentifier: "target", password: "TargetPass#1" });
    const targetSessionB = await login.execute({ loginIdentifier: "target", password: "TargetPass#1" });
    const otherSession = await login.execute({ loginIdentifier: "other", password: "OtherPass#1" });

    expect(sessionService.activeSessionsFor("u-target")).toHaveLength(2);

    await revokeUserSessions.execute(adminSession.actor, { userId: "u-target" });

    expect(sessionService.activeSessionsFor("u-target")).toEqual([]);
    expect(sessionService.activeSessionsFor("u-other")).toEqual([otherSession.sessionId]);
    expect(sessionService.activeSessionsFor(ADMIN_ACTOR.actorId)).toEqual([adminSession.sessionId]);

    await expectApplicationError(
      () => authorize.execute({ sessionId: targetSessionA.sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
    await expectApplicationError(
      () => authorize.execute({ sessionId: targetSessionB.sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
    expect(
      await authorize.execute({ sessionId: otherSession.sessionId, permission: "session.logout" }),
    ).toEqual({ actorId: "u-other", actorRole: "LAB_CHEMIST" });

    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: ADMIN_ACTOR.actorId,
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_SESSIONS_REVOKED",
        targetId: "u-target",
        previousValue: null,
        newValue: { sessionsRevoked: true },
      },
    ]);
  });

  it("rechaza la auto-revocación con SELF_SESSION_REVOCATION sin registrar ACCESS_DENIED ni tocar las sesiones del administrador", async () => {
    const { authorize, login, revokeUserSessions, userRepository, credentialService, sessionService, auditWriter } =
      createHarness();
    userRepository.seed(
      makeUser({
        id: ADMIN_ACTOR.actorId,
        loginIdentifier: "admin",
        email: "admin@planta.example",
        role: "SYSTEM_ADMIN",
      }),
    );
    credentialService.setPassword(ADMIN_ACTOR.actorId, "AdminPass#1");

    const adminSession = await login.execute({ loginIdentifier: "admin", password: "AdminPass#1" });

    await expectApplicationError(
      () => revokeUserSessions.execute(adminSession.actor, { userId: ADMIN_ACTOR.actorId }),
      "SELF_SESSION_REVOCATION",
      "userId",
    );
    await expectApplicationError(
      () => revokeUserSessions.execute(adminSession.actor, { userId: `  ${ADMIN_ACTOR.actorId}  ` }),
      "SELF_SESSION_REVOCATION",
      "userId",
    );

    expect(auditWriter.events).toEqual([]);
    expect(sessionService.activeSessionsFor(ADMIN_ACTOR.actorId)).toEqual([adminSession.sessionId]);
    expect(sessionService.revokedUserIds).toEqual([]);

    expect(
      await authorize.execute({ sessionId: adminSession.sessionId, permission: "identity.users.list" }),
    ).toEqual({ actorId: ADMIN_ACTOR.actorId, actorRole: "SYSTEM_ADMIN" });
  });

  it("rechaza roles no autorizados, actores INACTIVE, entradas inválidas y usuario inexistente sin modificar sesiones", async () => {
    const { revokeUserSessions, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "u-target" }));
    sessionService.seedSession("u-target", "sess-target-1");

    await expectApplicationError(
      () => revokeUserSessions.execute(null as unknown as AuthenticatedActorContext, { userId: "u-target" }),
      "UNAUTHENTICATED",
    );

    for (const role of NON_ADMIN_ROLES) {
      const actor: AuthenticatedActorContext = {
        actorId: `actor-${role}`,
        actorRole: role,
        actorStatus: "ACTIVE",
      };
      await expectApplicationError(
        () => revokeUserSessions.execute(actor, { userId: "u-target" }),
        "FORBIDDEN",
      );
    }

    const inactiveAdmin: AuthenticatedActorContext = {
      actorId: "admin-inactivo",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "INACTIVE",
    };
    await expectApplicationError(
      () => revokeUserSessions.execute(inactiveAdmin, { userId: "u-target" }),
      "FORBIDDEN",
    );

    expect(auditWriter.events).toHaveLength(NON_ADMIN_ROLES.length + 1);
    expect(
      auditWriter.events.every(
        (event) =>
          event.action === "ACCESS_DENIED" &&
          event.targetId === "u-target" &&
          event.newValue?.permission === "identity.users.revokeSessions",
      ),
    ).toBe(true);

    await expectApplicationError(
      () => revokeUserSessions.execute(ADMIN_ACTOR, null as unknown as RevokeUserSessionsInput),
      "INVALID_INPUT",
      "userId",
    );
    await expectApplicationError(
      () => revokeUserSessions.execute(ADMIN_ACTOR, { userId: "   " }),
      "INVALID_INPUT",
      "userId",
    );
    await expectApplicationError(
      () => revokeUserSessions.execute(ADMIN_ACTOR, { userId: "no-existe" }),
      "USER_NOT_FOUND",
      "userId",
    );

    expect(sessionService.activeSessionsFor("u-target")).toEqual(["sess-target-1"]);
    expect(sessionService.revokedUserIds).toEqual([]);
  });
});

describe("E3.5 — Integración de ciclo de vida: ChangeUserRole, DeactivateUser y bloqueo temporal (T-ID-17, T-ID-18, T-ID-22)", () => {
  it("invalida en Authorize las sesiones previas tras ChangeUserRole o DeactivateUser", async () => {
    const {
      authorize,
      login,
      changeUserRole,
      deactivateUser,
      userRepository,
      credentialService,
    } = createHarness();
    userRepository.seed(makeUser({ id: "admin-1", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "admin-2", loginIdentifier: "admin2", email: "a2@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "u-1", loginIdentifier: "worker", email: "w@planta.example", role: "SYSTEM_ADMIN" }));
    credentialService.setPassword("admin-1", "PassAdmin1#");
    credentialService.setPassword("admin-2", "PassAdmin2#");
    credentialService.setPassword("u-1", "PassWorker#");

    const adminLogin = await login.execute({ loginIdentifier: "admin1", password: "PassAdmin1#" });
    const workerSessionBefore = await login.execute({ loginIdentifier: "worker", password: "PassWorker#" });

    expect(
      await authorize.execute({ sessionId: workerSessionBefore.sessionId, permission: "identity.users.list" }),
    ).toEqual({ actorId: "u-1", actorRole: "SYSTEM_ADMIN" });

    // Cambio de rol de SYSTEM_ADMIN a PLANT_OPERATOR: la sesión anterior queda inválida en servidor.
    await changeUserRole.execute(adminLogin.actor, { userId: "u-1", newRole: "PLANT_OPERATOR" });
    await expectApplicationError(
      () => authorize.execute({ sessionId: workerSessionBefore.sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );

    // Nueva sesión tras el cambio refleja la nueva autoridad (solo session.logout, no identity.users.list).
    const workerSessionAfterRoleChange = await login.execute({ loginIdentifier: "worker", password: "PassWorker#" });
    await expectApplicationError(
      () => authorize.execute({ sessionId: workerSessionAfterRoleChange.sessionId, permission: "identity.users.list" }),
      "FORBIDDEN",
    );
    expect(
      await authorize.execute({ sessionId: workerSessionAfterRoleChange.sessionId, permission: "session.logout" }),
    ).toEqual({ actorId: "u-1", actorRole: "PLANT_OPERATOR" });

    // Desactivación de la cuenta: la sesión abierta queda inmediatamente inválida en servidor.
    await deactivateUser.execute(adminLogin.actor, { userId: "u-1" });
    await expectApplicationError(
      () => authorize.execute({ sessionId: workerSessionAfterRoleChange.sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
  });

  it("mantiene vigentes las sesiones ya abiertas cuando ocurre un bloqueo temporal hasta que SYSTEM_ADMIN las revoque (P-05 §6.6)", async () => {
    const { authorize, login, revokeUserSessions, userRepository, credentialService } = createHarness();
    userRepository.seed(makeUser({ id: ADMIN_ACTOR.actorId, loginIdentifier: "admin", email: "a@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "u-1", loginIdentifier: "jperez", email: "j@planta.example", role: "METALLURGIST" }));
    credentialService.setPassword("u-1", "ClaveValida#1");

    const existingSession = await login.execute({ loginIdentifier: "jperez", password: "ClaveValida#1" });

    // 5 intentos fallidos desde otro cliente provocan ACCOUNT_LOCKED e impiden nuevos logins.
    for (let i = 1; i <= 5; i += 1) {
      await expectApplicationError(
        () => login.execute({ loginIdentifier: "jperez", password: `Erronea#${i}` }),
        "INVALID_CREDENTIALS",
      );
    }
    await expectApplicationError(
      () => login.execute({ loginIdentifier: "jperez", password: "ClaveValida#1" }),
      "INVALID_CREDENTIALS",
    );

    // La sesión previamente abierta sigue siendo válida en Authorize.
    expect(
      await authorize.execute({ sessionId: existingSession.sessionId, permission: "session.logout" }),
    ).toEqual({ actorId: "u-1", actorRole: "METALLURGIST" });

    // Cuando SYSTEM_ADMIN ejecuta RevokeUserSessions, esa sesión abierta queda invalidada.
    await revokeUserSessions.execute(ADMIN_ACTOR, { userId: "u-1" });
    await expectApplicationError(
      () => authorize.execute({ sessionId: existingSession.sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
  });
});

describe("E3.5 — Propagación de errores de dependencias y ausencia de secretos (T-ID-37, T-ID-39)", () => {
  it("propaga fallos de SessionService, UserRepository y AuditWriter sin conceder autorización ni devolver éxito falso", async () => {
    const { userRepository, sessionService, auditWriter, clock } = createHarness();
    userRepository.seed(makeUser({ id: "u-1", role: "PLANT_OPERATOR" }));
    sessionService.seedSession("u-1", "sess-1");

    const sessionError = new Error("SessionService caído");
    const failingSessionService: SessionService = {
      createSession: async () => {
        throw sessionError;
      },
      resolveSession: async () => {
        throw sessionError;
      },
      revokeSession: async () => {
        throw sessionError;
      },
      revokeAllForUser: async () => {
        throw sessionError;
      },
    };

    const authorizeWithFailingSession = new Authorize({
      sessionService: failingSessionService,
      userRepository,
      auditWriter,
      clock,
    });
    await expect(
      authorizeWithFailingSession.execute({ sessionId: "sess-1", permission: "session.logout" }),
    ).rejects.toBe(sessionError);

    const logoutWithFailingRevoke = new Logout({
      sessionService: {
        createSession: async () => ({ sessionId: "x" }),
        resolveSession: async (id) => sessionService.resolveSession(id),
        revokeSession: async () => {
          throw sessionError;
        },
        revokeAllForUser: async () => {},
      },
      userRepository,
      auditWriter,
      clock,
    });
    await expect(logoutWithFailingRevoke.execute({ sessionId: "sess-1" })).rejects.toBe(sessionError);

    const revokeWithFailingSession = new RevokeUserSessions({
      userRepository,
      sessionService: failingSessionService,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    await expect(revokeWithFailingSession.execute(ADMIN_ACTOR, { userId: "u-1" })).rejects.toBe(sessionError);

    const repoError = new Error("UserRepository caído");
    const failingUserRepo: UserRepository = {
      findById: async () => {
        throw repoError;
      },
      findByIdForUpdate: async () => {
        throw repoError;
      },
      findByLoginIdentifier: async () => {
        throw repoError;
      },
      findByEmail: async () => {
        throw repoError;
      },
      listAll: async () => {
        throw repoError;
      },
      countActiveByRole: async () => {
        throw repoError;
      },
      countActiveByRoleForUpdate: async () => {
        throw repoError;
      },
      save: async () => {
        throw repoError;
      },
    };
    const authorizeWithFailingRepo = new Authorize({
      sessionService,
      userRepository: failingUserRepo,
      auditWriter,
      clock,
    });
    await expect(
      authorizeWithFailingRepo.execute({ sessionId: "sess-1", permission: "session.logout" }),
    ).rejects.toBe(repoError);

    const auditError = new Error("AuditWriter caído");
    const failingAudit: AuditWriter = {
      write: async () => {
        throw auditError;
      },
    };
    const authorizeWithFailingAudit = new Authorize({
      sessionService,
      userRepository,
      auditWriter: failingAudit,
      clock,
    });
    await expect(
      authorizeWithFailingAudit.execute({ sessionId: "sess-1", permission: "identity.users.create" }),
    ).rejects.toBe(auditError);
  });

  it("no expone sessionId en errores lanzados ni en registros de auditoría ACCESS_DENIED", async () => {
    const { authorize, login, logout, userRepository, credentialService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "op-1", loginIdentifier: "oper", email: "o@planta.example", role: "PLANT_OPERATOR" }));
    credentialService.setPassword("op-1", "ClaveSecreta#1");

    const { sessionId } = await login.execute({ loginIdentifier: "oper", password: "ClaveSecreta#1" });

    const forbiddenError = await expectApplicationError(
      () => authorize.execute({ sessionId, permission: "identity.users.create" }),
      "FORBIDDEN",
    );
    expect(forbiddenError.message).not.toContain(sessionId);

    await logout.execute({ sessionId });

    const unauthError = await expectApplicationError(
      () => authorize.execute({ sessionId, permission: "session.logout" }),
      "UNAUTHENTICATED",
    );
    expect(unauthError.message).not.toContain(sessionId);

    const serializedAudit = JSON.stringify(auditWriter.events);
    expect(serializedAudit).not.toContain(sessionId);
    expect(serializedAudit).not.toContain("ClaveSecreta#1");
  });
});
