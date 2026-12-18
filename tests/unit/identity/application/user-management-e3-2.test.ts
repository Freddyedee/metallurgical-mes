/**
 * Pruebas de aplicación con dobles en memoria para E3.2:
 * UpdateUser, ChangeUserRole y DeactivateUser.
 *
 * Trazabilidad: RF-001 / CU-001, RF-002 (RBAC servidor), RF-007 (corte mínimo);
 * DA-002, DA-005, DA-006, DA-007, DA-008; P-04 aprobada en E3.2;
 * reglas I-01, I-02, I-03, I-04, I-06, I-07, I-08, I-12, I-16.
 * T-ID (nivel A): T-ID-02, T-ID-06, T-ID-07, T-ID-08, T-ID-09, T-ID-11,
 * T-ID-13, T-ID-14, T-ID-16, T-ID-17, T-ID-18, T-ID-34, T-ID-39.
 */
import { describe, expect, it } from "vitest";

import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { ChangeUserRole } from "@/modules/identity/application/use-cases/change-user-role";
import { DeactivateUser } from "@/modules/identity/application/use-cases/deactivate-user";
import { UpdateUser, type UpdateUserInput } from "@/modules/identity/application/use-cases/update-user";
import { ROLE_CODES, type RoleCode } from "@/modules/identity/domain/role";
import { User, type CreateUserProps, type UserStatus } from "@/modules/identity/domain/user";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import type { UserRepository } from "@/modules/identity/ports/outbound/repositories/user-repository";
import type { SessionService } from "@/modules/identity/ports/outbound/session-service";
import { FixedClock } from "../fakes/fixed-clock";
import { InMemoryAuditWriter } from "../fakes/in-memory-audit-writer";
import { InMemorySessionService } from "../fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../fakes/in-memory-user-repository";
import { PassThroughTransactionRunner } from "../fakes/pass-through-transaction-runner";

const T0 = new Date("2026-12-16T13:00:00.000Z");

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
    role: "WEIGHBRIDGE_OPERATOR",
    status,
    ...props,
  });
}

function createHarness() {
  const userRepository = new InMemoryUserRepository();
  const sessionService = new InMemorySessionService();
  const auditWriter = new InMemoryAuditWriter();
  const clock = new FixedClock(T0);
  const transactionRunner = new PassThroughTransactionRunner();

  return {
    userRepository,
    sessionService,
    auditWriter,
    clock,
    transactionRunner,
    updateUser: new UpdateUser({ userRepository, auditWriter, clock, transactionRunner }),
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

describe("E3.2 — UpdateUser (RF-001 / CU-001, P-04)", () => {
  it("actualiza nombres y correo con normalización, preserva atributos protegidos y audita USER_UPDATED (T-ID-07, T-ID-08, T-ID-34)", async () => {
    const { updateUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser());

    const payloadWithExtraFields = {
      userId: "user-001",
      firstName: "  Juan Carlos ",
      lastName: " Pérez Gómez ",
      email: "  JC.PEREZ@Planta.Example ",
      id: "otro-id",
      loginIdentifier: "hacked",
      role: "SYSTEM_ADMIN",
      status: "INACTIVE",
    } as UpdateUserInput;

    const updated = await updateUser.execute(ADMIN_ACTOR, payloadWithExtraFields);

    expect(updated).toEqual({
      id: "user-001",
      loginIdentifier: "jperez",
      email: "jc.perez@planta.example",
      firstName: "Juan Carlos",
      lastName: "Pérez Gómez",
      role: "WEIGHBRIDGE_OPERATOR",
      status: "ACTIVE",
    });
    expect(Object.isFrozen(updated)).toBe(true);
    expect(userRepository.savedUserIds).toEqual(["user-001"]);
    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: "admin-001",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_UPDATED",
        targetId: "user-001",
        previousValue: {
          firstName: "Juan",
          lastName: "Pérez",
          email: "jperez@planta.example",
        },
        newValue: {
          firstName: "Juan Carlos",
          lastName: "Pérez Gómez",
          email: "jc.perez@planta.example",
        },
      },
    ]);
  });

  it("permite actualizar nombres conservando el propio correo sin conflicto de unicidad", async () => {
    const { updateUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser());

    const updated = await updateUser.execute(ADMIN_ACTOR, {
      userId: "user-001",
      firstName: "Juan Alberto",
      lastName: "Pérez",
      email: "  JPEREZ@PLANTA.EXAMPLE ",
    });

    expect(updated.firstName).toBe("Juan Alberto");
    expect(updated.email).toBe("jperez@planta.example");
    expect(auditWriter.events).toHaveLength(1);
  });

  it("rechaza correo duplicado de otro usuario sin persistir ni auditar", async () => {
    const { updateUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "user-001", email: "jperez@planta.example" }));
    userRepository.seed(makeUser({ id: "user-002", loginIdentifier: "mrojas", email: "mrojas@planta.example" }));

    await expectApplicationError(
      () =>
        updateUser.execute(ADMIN_ACTOR, {
          userId: "user-001",
          firstName: "Juan",
          lastName: "Pérez",
          email: "  MROJAS@PLANTA.EXAMPLE ",
        }),
      "DUPLICATE_EMAIL",
      "email",
    );

    expect((await userRepository.findById("user-001"))?.email).toBe("jperez@planta.example");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("rechaza datos de perfil inválidos y cuenta inexistente sin persistir ni auditar", async () => {
    const { updateUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser());

    await expectApplicationError(
      () =>
        updateUser.execute(ADMIN_ACTOR, {
          userId: "user-001",
          firstName: "Juan",
          lastName: "Pérez",
          email: "correo-invalido",
        }),
      "INVALID_INPUT",
      "email",
    );
    await expectApplicationError(
      () =>
        updateUser.execute(ADMIN_ACTOR, {
          userId: "inexistente",
          firstName: "Juan",
          lastName: "Pérez",
          email: "nuevo@planta.example",
        }),
      "USER_NOT_FOUND",
      "userId",
    );

    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("trata la actualización sin cambios efectivos como no-op sin escritura ni auditoría (P-04 C)", async () => {
    const { updateUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser());

    const result = await updateUser.execute(ADMIN_ACTOR, {
      userId: "user-001",
      firstName: "  Juan ",
      lastName: " Pérez  ",
      email: " JPEREZ@PLANTA.EXAMPLE ",
    });

    expect(result.email).toBe("jperez@planta.example");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });
});

describe("E3.2 — ChangeUserRole (RF-001 / CU-001, P-04)", () => {
  it("sustituye el rol conservando identidad, revoca sesiones del destino y audita rol histórico (T-ID-06, T-ID-17, T-ID-34)", async () => {
    const { changeUserRole, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-1");
    sessionService.seedSession("user-001", "sess-2");
    sessionService.seedSession("admin-001", "sess-admin");

    const updated = await changeUserRole.execute(ADMIN_ACTOR, {
      userId: "user-001",
      newRole: "PLANT_OPERATOR",
    });

    expect(updated).toEqual({
      id: "user-001",
      loginIdentifier: "jperez",
      email: "jperez@planta.example",
      firstName: "Juan",
      lastName: "Pérez",
      role: "PLANT_OPERATOR",
      status: "ACTIVE",
    });
    expect(userRepository.savedUserIds).toEqual(["user-001"]);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
    expect(sessionService.activeSessionsFor("admin-001")).toEqual(["sess-admin"]);
    expect(sessionService.revokedUserIds).toEqual(["user-001"]);
    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: "admin-001",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_ROLE_CHANGED",
        targetId: "user-001",
        previousValue: { role: "WEIGHBRIDGE_OPERATOR" },
        newValue: { role: "PLANT_OPERATOR" },
      },
    ]);
  });

  it("rechaza rol inválido o múltiple y cuenta inexistente sin mutar ni revocar sesiones (T-ID-02)", async () => {
    const { changeUserRole, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-1");

    await expectApplicationError(
      () => changeUserRole.execute(ADMIN_ACTOR, { userId: "user-001", newRole: "SUPER_ADMIN" as RoleCode }),
      "INVALID_ROLE",
      "role",
    );
    await expectApplicationError(
      () =>
        changeUserRole.execute(ADMIN_ACTOR, {
          userId: "user-001",
          newRole: ["PLANT_OPERATOR", "METALLURGIST"] as unknown as RoleCode,
        }),
      "INVALID_ROLE",
      "role",
    );
    await expectApplicationError(
      () => changeUserRole.execute(ADMIN_ACTOR, { userId: "inexistente", newRole: "PLANT_OPERATOR" }),
      "USER_NOT_FOUND",
      "userId",
    );

    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(sessionService.activeSessionsFor("user-001")).toEqual(["sess-1"]);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("trata la asignación del mismo rol como no-op sin persistencia, revocación ni auditoría (P-04 C)", async () => {
    const { changeUserRole, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-1");

    const result = await changeUserRole.execute(ADMIN_ACTOR, {
      userId: "user-001",
      newRole: "WEIGHBRIDGE_OPERATOR",
    });

    expect(result.role).toBe("WEIGHBRIDGE_OPERATOR");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(sessionService.activeSessionsFor("user-001")).toEqual(["sess-1"]);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("impide cambiar el rol del último SYSTEM_ADMIN activo aun si existen administradores INACTIVE (P-04 A, T-ID-16)", async () => {
    const { changeUserRole, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "admin-001", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(
      makeUser({
        id: "admin-inactivo",
        loginIdentifier: "admin2",
        email: "a2@planta.example",
        role: "SYSTEM_ADMIN",
        status: "INACTIVE",
      }),
    );
    sessionService.seedSession("admin-001", "sess-admin");

    await expectApplicationError(
      () => changeUserRole.execute(ADMIN_ACTOR, { userId: "admin-001", newRole: "OPERATIONS_MANAGER" }),
      "LAST_ACTIVE_ADMIN",
    );

    expect((await userRepository.findById("admin-001"))?.role).toBe("SYSTEM_ADMIN");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("permite el auto-cambio de rol cuando permanece otro SYSTEM_ADMIN activo y revoca sus sesiones (P-04 B)", async () => {
    const { changeUserRole, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "admin-001", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "admin-002", loginIdentifier: "admin2", email: "a2@planta.example", role: "SYSTEM_ADMIN" }));
    sessionService.seedSession("admin-001", "sess-1");
    sessionService.seedSession("admin-002", "sess-2");

    const updated = await changeUserRole.execute(ADMIN_ACTOR, {
      userId: "admin-001",
      newRole: "METALLURGIST",
    });

    expect(updated.role).toBe("METALLURGIST");
    expect(sessionService.activeSessionsFor("admin-001")).toEqual([]);
    expect(sessionService.activeSessionsFor("admin-002")).toEqual(["sess-2"]);
    expect(auditWriter.events[0]).toMatchObject({
      action: "USER_ROLE_CHANGED",
      actorId: "admin-001",
      actorRole: "SYSTEM_ADMIN",
      targetId: "admin-001",
      previousValue: { role: "SYSTEM_ADMIN" },
      newValue: { role: "METALLURGIST" },
    });
  });

  it("permite cambiar el rol de un SYSTEM_ADMIN ya INACTIVE cuando queda otro SYSTEM_ADMIN activo", async () => {
    const { changeUserRole, userRepository } = createHarness();
    userRepository.seed(makeUser({ id: "admin-001", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(
      makeUser({
        id: "admin-inactivo",
        loginIdentifier: "admin2",
        email: "a2@planta.example",
        role: "SYSTEM_ADMIN",
        status: "INACTIVE",
      }),
    );

    const updated = await changeUserRole.execute(ADMIN_ACTOR, {
      userId: "admin-inactivo",
      newRole: "QUALITY_ANALYST",
    });

    expect(updated.role).toBe("QUALITY_ANALYST");
    expect(updated.status).toBe("INACTIVE");
  });
});

describe("E3.2 — DeactivateUser (RF-001 / CU-001, P-04)", () => {
  it("desactiva la cuenta conservando identidad, revoca sus sesiones y audita USER_DEACTIVATED (T-ID-09, T-ID-18, T-ID-34)", async () => {
    const { deactivateUser, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-user");
    sessionService.seedSession("admin-001", "sess-admin");

    const deactivated = await deactivateUser.execute(ADMIN_ACTOR, { userId: "user-001" });

    expect(deactivated).toEqual({
      id: "user-001",
      loginIdentifier: "jperez",
      email: "jperez@planta.example",
      firstName: "Juan",
      lastName: "Pérez",
      role: "WEIGHBRIDGE_OPERATOR",
      status: "INACTIVE",
    });
    expect(userRepository.savedUserIds).toEqual(["user-001"]);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
    expect(sessionService.activeSessionsFor("admin-001")).toEqual(["sess-admin"]);
    expect(auditWriter.events).toEqual([
      {
        occurredAt: T0,
        actorId: "admin-001",
        actorRole: "SYSTEM_ADMIN",
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_DEACTIVATED",
        targetId: "user-001",
        previousValue: { status: "ACTIVE" },
        newValue: { status: "INACTIVE" },
      },
    ]);
  });

  it("prohíbe la autodesactivación aun existiendo otro SYSTEM_ADMIN activo (I-07, T-ID-13)", async () => {
    const { deactivateUser, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ id: "admin-001", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "admin-002", loginIdentifier: "admin2", email: "a2@planta.example", role: "SYSTEM_ADMIN" }));
    sessionService.seedSession("admin-001", "sess-1");

    await expectApplicationError(
      () => deactivateUser.execute(ADMIN_ACTOR, { userId: "admin-001" }),
      "SELF_DEACTIVATION",
      "userId",
    );

    expect((await userRepository.findById("admin-001"))?.status).toBe("ACTIVE");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("impide desactivar la última cuenta SYSTEM_ADMIN activa aun si existen administradores INACTIVE (P-04 A, T-ID-14)", async () => {
    const { deactivateUser, userRepository, sessionService, auditWriter } = createHarness();
    const otherAdminActor: AuthenticatedActorContext = {
      actorId: "admin-000",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "ACTIVE",
    };
    userRepository.seed(makeUser({ id: "admin-001", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(
      makeUser({
        id: "admin-inactivo",
        loginIdentifier: "admin2",
        email: "a2@planta.example",
        role: "SYSTEM_ADMIN",
        status: "INACTIVE",
      }),
    );

    await expectApplicationError(
      () => deactivateUser.execute(otherAdminActor, { userId: "admin-001" }),
      "LAST_ACTIVE_ADMIN",
    );

    expect((await userRepository.findById("admin-001"))?.status).toBe("ACTIVE");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("permite desactivar a otro SYSTEM_ADMIN activo cuando permanece al menos uno activo", async () => {
    const { deactivateUser, userRepository, sessionService } = createHarness();
    userRepository.seed(makeUser({ id: "admin-001", loginIdentifier: "admin1", email: "a1@planta.example", role: "SYSTEM_ADMIN" }));
    userRepository.seed(makeUser({ id: "admin-002", loginIdentifier: "admin2", email: "a2@planta.example", role: "SYSTEM_ADMIN" }));
    sessionService.seedSession("admin-002", "sess-2");

    const result = await deactivateUser.execute(ADMIN_ACTOR, { userId: "admin-002" });

    expect(result.status).toBe("INACTIVE");
    expect(sessionService.activeSessionsFor("admin-002")).toEqual([]);
  });

  it("trata la desactivación de una cuenta ya INACTIVE como no-op sin escritura, revocación ni auditoría (P-04 C)", async () => {
    const { deactivateUser, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser({ status: "INACTIVE" }));
    sessionService.seedSession("user-001", "sess-residual");

    const result = await deactivateUser.execute(ADMIN_ACTOR, { userId: "user-001" });

    expect(result.status).toBe("INACTIVE");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("lanza USER_NOT_FOUND cuando la cuenta destino no existe", async () => {
    const { deactivateUser, auditWriter } = createHarness();

    await expectApplicationError(
      () => deactivateUser.execute(ADMIN_ACTOR, { userId: "inexistente" }),
      "USER_NOT_FOUND",
      "userId",
    );
    expect(auditWriter.events).toHaveLength(0);
  });
});

describe("E3.2 — Seguridad RBAC y fallos de dependencias (T-ID-11, T-ID-39)", () => {
  it.each(NON_ADMIN_ROLES)("deniega UpdateUser, ChangeUserRole y DeactivateUser al rol %s sin mutación ni revocación", async (role) => {
    const { updateUser, changeUserRole, deactivateUser, userRepository, sessionService, auditWriter } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-1");

    const nonAdminActor: AuthenticatedActorContext = {
      actorId: `actor-${role}`,
      actorRole: role,
      actorStatus: "ACTIVE",
    };

    await expectApplicationError(
      () =>
        updateUser.execute(nonAdminActor, {
          userId: "user-001",
          firstName: "Otro",
          lastName: "Nombre",
          email: "otro@planta.example",
        }),
      "FORBIDDEN",
    );
    await expectApplicationError(
      () => changeUserRole.execute(nonAdminActor, { userId: "user-001", newRole: "METALLURGIST" }),
      "FORBIDDEN",
    );
    await expectApplicationError(
      () => deactivateUser.execute(nonAdminActor, { userId: "user-001" }),
      "FORBIDDEN",
    );

    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(sessionService.revokedUserIds).toHaveLength(0);
    expect(sessionService.activeSessionsFor("user-001")).toEqual(["sess-1"]);
    expect(auditWriter.events.map((event) => [event.action, event.actorRole, event.targetId, event.newValue])).toEqual([
      ["ACCESS_DENIED", role, "user-001", { permission: "identity.users.update" }],
      ["ACCESS_DENIED", role, "user-001", { permission: "identity.users.changeRole" }],
      ["ACCESS_DENIED", role, "user-001", { permission: "identity.users.deactivate" }],
    ]);
  });

  it("deniega a SYSTEM_ADMIN INACTIVE y rechaza contexto no autenticado", async () => {
    const { updateUser, changeUserRole, deactivateUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(makeUser());

    const inactiveAdmin: AuthenticatedActorContext = {
      actorId: "admin-inactivo",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "INACTIVE",
    };

    await expectApplicationError(
      () =>
        updateUser.execute(inactiveAdmin, {
          userId: "user-001",
          firstName: "A",
          lastName: "B",
          email: "a@b.cl",
        }),
      "FORBIDDEN",
    );
    await expectApplicationError(
      () => changeUserRole.execute(null as unknown as AuthenticatedActorContext, { userId: "user-001", newRole: "METALLURGIST" }),
      "UNAUTHENTICATED",
    );
    await expectApplicationError(
      () => deactivateUser.execute(inactiveAdmin, { userId: "user-001" }),
      "FORBIDDEN",
    );

    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(2);
  });

  it("si SessionService.revokeAllForUser() falla, propaga el error y no guarda ningún cambio (T-ID-39)", async () => {
    const { userRepository, auditWriter, clock } = createHarness();
    userRepository.seed(makeUser());
    const sessionFailure = new Error("Servicio de sesiones no disponible");
    const failingSessionService: SessionService = {
      createSession: async () => {
        throw sessionFailure;
      },
      resolveSession: async () => {
        throw sessionFailure;
      },
      revokeSession: async () => {
        throw sessionFailure;
      },
      revokeAllForUser: async () => {
        throw sessionFailure;
      },
    };

    const changeUserRole = new ChangeUserRole({
      userRepository,
      sessionService: failingSessionService,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });
    const deactivateUser = new DeactivateUser({
      userRepository,
      sessionService: failingSessionService,
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });

    await expect(
      changeUserRole.execute(ADMIN_ACTOR, { userId: "user-001", newRole: "PLANT_OPERATOR" }),
    ).rejects.toBe(sessionFailure);
    await expect(
      deactivateUser.execute(ADMIN_ACTOR, { userId: "user-001" }),
    ).rejects.toBe(sessionFailure);

    const stored = await userRepository.findById("user-001");
    expect(stored?.role).toBe("WEIGHBRIDGE_OPERATOR");
    expect(stored?.status).toBe("ACTIVE");
    expect(userRepository.savedUserIds).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("si UserRepository.save() falla después de revocar sesiones, no devuelve éxito ni audita (T-ID-39)", async () => {
    const { userRepository, sessionService, auditWriter, clock } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-1");

    const persistenceFailure = new Error("Error de almacenamiento al guardar");
    const failingSaveRepo: UserRepository = {
      findById: (id) => userRepository.findById(id),
      findByIdForUpdate: (id) => userRepository.findByIdForUpdate(id),
      findByLoginIdentifier: (loginIdentifier) => userRepository.findByLoginIdentifier(loginIdentifier),
      findByEmail: (email) => userRepository.findByEmail(email),
      listAll: () => userRepository.listAll(),
      countActiveByRole: (role) => userRepository.countActiveByRole(role),
      countActiveByRoleForUpdate: (role) => userRepository.countActiveByRoleForUpdate(role),
      save: async () => {
        throw persistenceFailure;
      },
    };

    const tx = new PassThroughTransactionRunner();
    const changeUserRole = new ChangeUserRole({ userRepository: failingSaveRepo, sessionService, auditWriter, clock, transactionRunner: tx });
    const deactivateUser = new DeactivateUser({ userRepository: failingSaveRepo, sessionService, auditWriter, clock, transactionRunner: tx });

    await expect(
      changeUserRole.execute(ADMIN_ACTOR, { userId: "user-001", newRole: "PLANT_OPERATOR" }),
    ).rejects.toBe(persistenceFailure);
    expect(sessionService.revokedUserIds).toEqual(["user-001"]);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
    expect((await userRepository.findById("user-001"))?.role).toBe("WEIGHBRIDGE_OPERATOR");
    expect(auditWriter.events).toHaveLength(0);

    sessionService.seedSession("user-001", "sess-2");
    await expect(
      deactivateUser.execute(ADMIN_ACTOR, { userId: "user-001" }),
    ).rejects.toBe(persistenceFailure);
    expect(sessionService.revokedUserIds).toEqual(["user-001", "user-001"]);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
    expect((await userRepository.findById("user-001"))?.status).toBe("ACTIVE");
    expect(auditWriter.events).toHaveLength(0);
  });

  it("si AuditWriter.write() falla tras revocar sesiones y persistir, propaga el error sin devolver éxito falso ni asumir rollback (T-ID-39)", async () => {
    const { userRepository, sessionService, clock } = createHarness();
    userRepository.seed(makeUser());
    sessionService.seedSession("user-001", "sess-1");

    const auditFailure = new Error("Bitácora de auditoría no disponible");
    const failingAuditWriter: AuditWriter = {
      write: async () => {
        throw auditFailure;
      },
    };

    const tx = new PassThroughTransactionRunner();
    const updateUser = new UpdateUser({ userRepository, auditWriter: failingAuditWriter, clock, transactionRunner: tx });
    const changeUserRole = new ChangeUserRole({ userRepository, sessionService, auditWriter: failingAuditWriter, clock, transactionRunner: tx });
    const deactivateUser = new DeactivateUser({ userRepository, sessionService, auditWriter: failingAuditWriter, clock, transactionRunner: tx });

    await expect(
      updateUser.execute(ADMIN_ACTOR, {
        userId: "user-001",
        firstName: "Juan",
        lastName: "Gómez",
        email: "jperez@planta.example",
      }),
    ).rejects.toBe(auditFailure);
    expect((await userRepository.findById("user-001"))?.lastName).toBe("Gómez");
    expect(userRepository.savedUserIds).toEqual(["user-001"]);

    await expect(
      changeUserRole.execute(ADMIN_ACTOR, { userId: "user-001", newRole: "PLANT_OPERATOR" }),
    ).rejects.toBe(auditFailure);
    // Sin transacción en memoria (E4/E5), la revocación y save() ya ocurrieron, pero no se devuelve éxito.
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
    expect((await userRepository.findById("user-001"))?.role).toBe("PLANT_OPERATOR");
    expect(userRepository.savedUserIds).toEqual(["user-001", "user-001"]);

    sessionService.seedSession("user-001", "sess-2");
    await expect(
      deactivateUser.execute(ADMIN_ACTOR, { userId: "user-001" }),
    ).rejects.toBe(auditFailure);
    expect(sessionService.activeSessionsFor("user-001")).toEqual([]);
    expect((await userRepository.findById("user-001"))?.status).toBe("INACTIVE");
    expect(userRepository.savedUserIds).toEqual(["user-001", "user-001", "user-001"]);
  });
});
