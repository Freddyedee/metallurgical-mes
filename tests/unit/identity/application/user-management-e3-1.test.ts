/**
 * Pruebas de aplicación con dobles en memoria para E3.1:
 * CreateUser, GetUser y ListUsers.
 *
 * Trazabilidad: RF-001 / CU-001, RF-002 (RBAC servidor), RF-007 (corte mínimo);
 * DA-002, DA-005, DA-006, DA-007, DA-008; reglas I-01, I-02, I-03, I-04, I-12, I-16.
 * T-ID (nivel A): T-ID-01, T-ID-02, T-ID-03, T-ID-04, T-ID-11, T-ID-30, T-ID-34 (alta), T-ID-44.
 */
import { describe, expect, it } from "vitest";

import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { CreateUser, type CreateUserInput } from "@/modules/identity/application/use-cases/create-user";
import { GetUser } from "@/modules/identity/application/use-cases/get-user";
import { ListUsers } from "@/modules/identity/application/use-cases/list-users";
import { ROLE_CODES, type RoleCode } from "@/modules/identity/domain/role";
import { User } from "@/modules/identity/domain/user";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import type { UserRepository } from "@/modules/identity/ports/outbound/repositories/user-repository";
import { FixedClock } from "../fakes/fixed-clock";
import { InMemoryAuditWriter } from "../fakes/in-memory-audit-writer";
import { InMemoryCredentialService } from "../fakes/in-memory-credential-service";
import { InMemoryUserRepository } from "../fakes/in-memory-user-repository";
import { PassThroughTransactionRunner } from "../fakes/pass-through-transaction-runner";

const T0 = new Date("2026-12-16T12:00:00.000Z");

const ADMIN_ACTOR: AuthenticatedActorContext = {
  actorId: "admin-001",
  actorRole: "SYSTEM_ADMIN",
  actorStatus: "ACTIVE",
};

const NON_ADMIN_ROLES = ROLE_CODES.filter((role) => role !== "SYSTEM_ADMIN");

function createHarness() {
  const userRepository = new InMemoryUserRepository();
  const credentialService = new InMemoryCredentialService();
  const auditWriter = new InMemoryAuditWriter();
  const clock = new FixedClock(T0);
  const transactionRunner = new PassThroughTransactionRunner();

  return {
    userRepository,
    credentialService,
    auditWriter,
    clock,
    transactionRunner,
    createUser: new CreateUser({ userRepository, credentialService, auditWriter, clock, transactionRunner }),
    getUser: new GetUser({ userRepository, auditWriter, clock }),
    listUsers: new ListUsers({ userRepository, auditWriter, clock }),
  };
}

function validInput(overrides: Partial<CreateUserInput> = {}): CreateUserInput {
  return {
    id: "user-001",
    loginIdentifier: "jperez",
    email: "jperez@planta.example",
    firstName: "Juan",
    lastName: "Pérez",
    role: "WEIGHBRIDGE_OPERATOR",
    initialPassword: "ClaveSegura-2026!Planta",
    ...overrides,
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

describe("E3.1 — CreateUser (RF-001 / CU-001)", () => {
  it("crea, persiste y audita cuentas activas para los ocho roles oficiales (T-ID-01, T-ID-34)", async () => {
    const { createUser, getUser, listUsers, auditWriter, clock } = createHarness();

    for (const [index, role] of ROLE_CODES.entries()) {
      clock.setNow(new Date(T0.getTime() + index * 1000));
      const created = await createUser.execute(
        ADMIN_ACTOR,
        validInput({
          id: `user-${index + 1}`,
          loginIdentifier: `  User_${index + 1} `,
          email: ` User.${index + 1}@Planta.Example `,
          firstName: "  Ana ",
          lastName: " Rojas ",
          role,
        }),
      );

      expect(created).toEqual({
        id: `user-${index + 1}`,
        loginIdentifier: `user_${index + 1}`,
        email: `user.${index + 1}@planta.example`,
        firstName: "Ana",
        lastName: "Rojas",
        role,
        status: "ACTIVE",
      });
      expect(Object.isFrozen(created)).toBe(true);
      expect(await getUser.execute(ADMIN_ACTOR, { userId: created.id })).toEqual(created);
    }

    const listed = await listUsers.execute(ADMIN_ACTOR);
    expect(listed).toHaveLength(ROLE_CODES.length);
    expect(auditWriter.events).toHaveLength(ROLE_CODES.length);

    const firstEvent = auditWriter.events[0];
    expect(firstEvent).toEqual({
      occurredAt: T0,
      actorId: "admin-001",
      actorRole: "SYSTEM_ADMIN",
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "USER_CREATED",
      targetId: "user-1",
      previousValue: null,
      newValue: {
        id: "user-1",
        loginIdentifier: "user_1",
        email: "user.1@planta.example",
        firstName: "Ana",
        lastName: "Rojas",
        role: "SYSTEM_ADMIN",
        status: "ACTIVE",
      },
    });
  });

  it("rechaza identificador duplicado respetando normalización y sin emitir auditoría de creación (T-ID-03)", async () => {
    const { createUser, userRepository, auditWriter } = createHarness();
    await createUser.execute(ADMIN_ACTOR, validInput());

    await expectApplicationError(
      () =>
        createUser.execute(
          ADMIN_ACTOR,
          validInput({
            id: "user-002",
            loginIdentifier: "  JPEREZ ",
            email: "otro@planta.example",
          }),
        ),
      "DUPLICATE_IDENTIFIER",
      "loginIdentifier",
    );

    expect(await userRepository.listAll()).toHaveLength(1);
    expect(auditWriter.events).toHaveLength(1);
  });

  it("rechaza correo duplicado respetando normalización y sin alterar cuentas existentes (T-ID-04)", async () => {
    const { createUser, userRepository, auditWriter } = createHarness();
    await createUser.execute(ADMIN_ACTOR, validInput());

    await expectApplicationError(
      () =>
        createUser.execute(
          ADMIN_ACTOR,
          validInput({
            id: "user-002",
            loginIdentifier: "otro",
            email: "  JPEREZ@PLANTA.EXAMPLE ",
          }),
        ),
      "DUPLICATE_EMAIL",
      "email",
    );

    expect(await userRepository.listAll()).toHaveLength(1);
    expect(auditWriter.events).toHaveLength(1);
  });

  it("traduce DuplicateUserError lanzado por el repositorio ante colisión en save()", async () => {
    const { auditWriter, clock } = createHarness();
    const baseRepo = new InMemoryUserRepository();
    const collidingRepo: UserRepository = {
      findById: (id) => baseRepo.findById(id),
      findByLoginIdentifier: async () => null,
      findByEmail: async () => null,
      listAll: () => baseRepo.listAll(),
      countActiveByRole: (role) => baseRepo.countActiveByRole(role),
      findByIdForUpdate: (id) => baseRepo.findByIdForUpdate(id),
      countActiveByRoleForUpdate: (role) => baseRepo.countActiveByRoleForUpdate(role),
      save: async (user) => {
        await baseRepo.save(user);
      },
    };
    baseRepo.seed(User.create(validInput()));

    const createUser = new CreateUser({
      userRepository: collidingRepo,
      credentialService: new InMemoryCredentialService(),
      auditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });

    await expectApplicationError(
      () => createUser.execute(ADMIN_ACTOR, validInput({ id: "user-002", email: "otro@planta.example" })),
      "DUPLICATE_IDENTIFIER",
      "loginIdentifier",
    );
    expect(auditWriter.events).toHaveLength(0);
  });

  it.each(["SUPER_ADMIN", "system_admin", "", null, ["SYSTEM_ADMIN", "METALLURGIST"]])(
    "rechaza rol inválido o múltiple sin persistir ni auditar (%j) (T-ID-02)",
    async (role) => {
      const { createUser, userRepository, auditWriter } = createHarness();

      await expectApplicationError(
        () => createUser.execute(ADMIN_ACTOR, validInput({ role: role as RoleCode })),
        "INVALID_ROLE",
        "role",
      );

      expect(await userRepository.listAll()).toHaveLength(0);
      expect(auditWriter.events).toHaveLength(0);
    },
  );

  it("propaga errores de validación del dominio User como INVALID_INPUT", async () => {
    const { createUser, userRepository, auditWriter } = createHarness();

    await expectApplicationError(
      () => createUser.execute(ADMIN_ACTOR, validInput({ email: "correo-invalido" })),
      "INVALID_INPUT",
      "email",
    );

    expect(await userRepository.listAll()).toHaveLength(0);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("no devuelve éxito si UserRepository.save() funciona pero AuditWriter.write() falla", async () => {
    const { userRepository, clock } = createHarness();
    const auditFailure = new Error("Bitácora de auditoría no disponible");
    const failingAuditWriter: AuditWriter = {
      write: async () => {
        throw auditFailure;
      },
    };
    const createUser = new CreateUser({
      userRepository,
      credentialService: new InMemoryCredentialService(),
      auditWriter: failingAuditWriter,
      clock,
      transactionRunner: new PassThroughTransactionRunner(),
    });

    await expect(createUser.execute(ADMIN_ACTOR, validInput())).rejects.toBe(auditFailure);
    // Sin transacción real en memoria (E5), save() ya escribió el registro, pero CreateUser nunca devuelve éxito.
    expect(await userRepository.findById("user-001")).not.toBeNull();
  });
});

describe("E3.1 — GetUser y ListUsers independientes (RF-001 / CU-001, T-ID-44)", () => {
  it("GetUser devuelve una cuenta existente (ACTIVE o INACTIVE reconstruida) sin generar evento de auditoría", async () => {
    const { getUser, userRepository, auditWriter } = createHarness();
    userRepository.seed(
      User.reconstitute({
        id: "user-inactivo",
        loginIdentifier: "mrojas",
        email: "mrojas@planta.example",
        firstName: "María",
        lastName: "Rojas",
        role: "PLANT_OPERATOR",
        status: "INACTIVE",
      }),
    );

    const dto = await getUser.execute(ADMIN_ACTOR, { userId: "user-inactivo" });

    expect(dto).toEqual({
      id: "user-inactivo",
      loginIdentifier: "mrojas",
      email: "mrojas@planta.example",
      firstName: "María",
      lastName: "Rojas",
      role: "PLANT_OPERATOR",
      status: "INACTIVE",
    });
    expect(Object.isFrozen(dto)).toBe(true);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("GetUser lanza USER_NOT_FOUND cuando la cuenta no existe", async () => {
    const { getUser, auditWriter } = createHarness();

    await expectApplicationError(() => getUser.execute(ADMIN_ACTOR, { userId: "inexistente" }), "USER_NOT_FOUND", "userId");
    expect(auditWriter.events).toHaveLength(0);
  });

  it("GetUser valida que userId no sea vacío", async () => {
    const { getUser } = createHarness();

    await expectApplicationError(() => getUser.execute(ADMIN_ACTOR, { userId: "   " }), "INVALID_INPUT", "userId");
  });

  it("ListUsers opera de forma independiente a GetUser y no audita lecturas exitosas", async () => {
    const { listUsers, userRepository, auditWriter } = createHarness();

    const empty = await listUsers.execute(ADMIN_ACTOR);
    expect(empty).toEqual([]);
    expect(Object.isFrozen(empty)).toBe(true);

    userRepository.seed(User.create(validInput({ id: "u-1", loginIdentifier: "u1", email: "u1@planta.example" })));
    userRepository.seed(
      User.reconstitute({
        id: "u-2",
        loginIdentifier: "u2",
        email: "u2@planta.example",
        firstName: "Luis",
        lastName: "Gómez",
        role: "METALLURGIST",
        status: "INACTIVE",
      }),
    );

    const listed = await listUsers.execute(ADMIN_ACTOR);
    expect(listed).toHaveLength(2);
    expect(Object.isFrozen(listed)).toBe(true);
    expect(listed.every((item) => Object.isFrozen(item))).toBe(true);
    expect(auditWriter.events).toHaveLength(0);
  });

  it("ningún DTO ni evento de auditoría incluye propiedades de secretos o credenciales", async () => {
    const { createUser, getUser, listUsers, auditWriter } = createHarness();
    const expectedKeys = ["email", "firstName", "id", "lastName", "loginIdentifier", "role", "status"];

    const created: AdminUserDto = await createUser.execute(ADMIN_ACTOR, validInput());
    const fetched = await getUser.execute(ADMIN_ACTOR, { userId: created.id });
    const listed = await listUsers.execute(ADMIN_ACTOR);

    for (const dto of [created, fetched, listed[0]]) {
      expect(Object.keys(dto).sort()).toEqual(expectedKeys);
    }
    expect(Object.keys(auditWriter.events[0].newValue ?? {}).sort()).toEqual(expectedKeys);
  });
});

describe("E3.1 — Autorización RBAC y auditoría de denegación (T-ID-11, T-ID-30)", () => {
  it.each(NON_ADMIN_ROLES)("deniega CreateUser, GetUser y ListUsers al rol %s y registra ACCESS_DENIED", async (role) => {
    const { createUser, getUser, listUsers, userRepository, auditWriter } = createHarness();
    const target = User.create(validInput({ id: "target-1" }));
    userRepository.seed(target);

    const nonAdminActor: AuthenticatedActorContext = {
      actorId: `actor-${role}`,
      actorRole: role,
      actorStatus: "ACTIVE",
    };

    await expectApplicationError(
      () => createUser.execute(nonAdminActor, validInput({ id: "user-nuevo", loginIdentifier: "nuevo", email: "nuevo@planta.example" })),
      "FORBIDDEN",
    );
    await expectApplicationError(() => getUser.execute(nonAdminActor, { userId: "target-1" }), "FORBIDDEN");
    await expectApplicationError(() => listUsers.execute(nonAdminActor), "FORBIDDEN");

    expect(await userRepository.listAll()).toHaveLength(1);
    expect(auditWriter.events.map((event) => [event.action, event.actorRole, event.targetId, event.newValue])).toEqual([
      ["ACCESS_DENIED", role, null, { permission: "identity.users.create" }],
      ["ACCESS_DENIED", role, "target-1", { permission: "identity.users.read" }],
      ["ACCESS_DENIED", role, null, { permission: "identity.users.list" }],
    ]);
  });

  it("deniega a un SYSTEM_ADMIN con estado INACTIVE y registra ACCESS_DENIED", async () => {
    const { createUser, getUser, listUsers, auditWriter } = createHarness();
    const inactiveAdmin: AuthenticatedActorContext = {
      actorId: "admin-inactivo",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "INACTIVE",
    };

    await expectApplicationError(() => createUser.execute(inactiveAdmin, validInput()), "FORBIDDEN");
    await expectApplicationError(() => getUser.execute(inactiveAdmin, { userId: "x" }), "FORBIDDEN");
    await expectApplicationError(() => listUsers.execute(inactiveAdmin), "FORBIDDEN");

    expect(auditWriter.events).toHaveLength(3);
    expect(auditWriter.events.every((event) => event.action === "ACCESS_DENIED")).toBe(true);
  });

  it("deniega rol manipulado y evita fuga de existencia de usuario en GetUser (T-ID-30)", async () => {
    const { getUser, auditWriter } = createHarness();
    const tamperedActor = {
      actorId: "tampered-1",
      actorRole: "SUPER_ADMIN" as RoleCode,
      actorStatus: "ACTIVE" as const,
    };

    await expectApplicationError(() => getUser.execute(tamperedActor, { userId: "inexistente" }), "FORBIDDEN");
    expect(auditWriter.events[0]).toMatchObject({
      action: "ACCESS_DENIED",
      actorId: "tampered-1",
      actorRole: null,
      targetId: "inexistente",
      newValue: { permission: "identity.users.read" },
    });
  });

  it("rechaza contexto no autenticado sin registrar evento atribuido", async () => {
    const { createUser, getUser, listUsers, auditWriter } = createHarness();
    const invalidActor = { actorId: "   ", actorRole: "SYSTEM_ADMIN", actorStatus: "ACTIVE" } as AuthenticatedActorContext;

    await expectApplicationError(() => createUser.execute(invalidActor, validInput()), "UNAUTHENTICATED");
    await expectApplicationError(() => getUser.execute(null as unknown as AuthenticatedActorContext, { userId: "u1" }), "UNAUTHENTICATED");
    await expectApplicationError(() => listUsers.execute(undefined as unknown as AuthenticatedActorContext), "UNAUTHENTICATED");
    expect(auditWriter.events).toHaveLength(0);
  });
});
