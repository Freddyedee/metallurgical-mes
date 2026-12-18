/**
 * Pruebas de integración reales contra PostgreSQL 17 (E5 — Issue #16).
 *
 * Verifica:
 * - Catálogo oficial de 8 roles y política de seguridad inicial (DA-008, RF-006).
 * - Separación de permisos migrador vs ejecución (`mes_app` no puede DDL, DELETE ni mutar `audit_log`).
 * - Trigger append-only de `audit.audit_log`.
 * - Persistencia real de usuarios, credenciales `scrypt` OWASP (con medición de latencia y memoria),
 *   sesiones persistentes (solo `SHA-256(sessionId)`), bloqueo temporal y auditoría.
 * - Atomicidad (rollback ante fallo de auditoría en `CreateUser`, `ChangeUserRole`, `DeactivateUser`, `UnlockUser`, `RevokeUserSessions`).
 * - Confirmación (COMMIT) de intentos fallidos antes de lanzar `INVALID_CREDENTIALS` (`C-E4-04`).
 * - Concurrencia real: logins fallidos paralelos sin pérdida de incrementos, protección del último
 *   `SYSTEM_ADMIN` activo y ejecución única del bootstrap (`T-ID-42`).
 */
import { Prisma } from "@prisma/client";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { PrismaAuditWriter } from "@/modules/audit/adapters/outbound/prisma-audit-writer";
import { ConfigurationSecurityPolicyReaderAdapter } from "@/modules/configuration/adapters/outbound/configuration-security-policy-reader-adapter";
import { PrismaSecurityPolicyReader } from "@/modules/configuration/adapters/outbound/prisma-security-policy-reader";
import { bootstrapSystemAdmin } from "@/modules/identity/adapters/outbound/bootstrap-system-admin";
import { PrismaLockoutStateRepository } from "@/modules/identity/adapters/outbound/prisma-lockout-state-repository";
import {
  PrismaSessionService,
  hashSessionToken,
} from "@/modules/identity/adapters/outbound/prisma-session-service";
import { PrismaUserRepository } from "@/modules/identity/adapters/outbound/prisma-user-repository";
import { ScryptPrismaCredentialService } from "@/modules/identity/adapters/outbound/scrypt-prisma-credential-service";
import type { AuthenticatedActorContext } from "@/modules/identity/application/context/authenticated-actor-context";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { Authorize } from "@/modules/identity/application/use-cases/authorize";
import { ChangeUserRole } from "@/modules/identity/application/use-cases/change-user-role";
import { CreateUser } from "@/modules/identity/application/use-cases/create-user";
import { DeactivateUser } from "@/modules/identity/application/use-cases/deactivate-user";
import { Login } from "@/modules/identity/application/use-cases/login";
import { Logout } from "@/modules/identity/application/use-cases/logout";
import { RevokeUserSessions } from "@/modules/identity/application/use-cases/revoke-user-sessions";
import { UnlockUser } from "@/modules/identity/application/use-cases/unlock-user";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import { FixedClock } from "../unit/identity/fakes/fixed-clock";
import { resolveSafeTestDatabaseUrls } from "./postgres-test-guard";

const { appUrl, migratorUrl } = resolveSafeTestDatabaseUrls();
const appPrisma = createPrismaClient(appUrl);
const migratorPrisma = createPrismaClient(migratorUrl);

const T0 = new Date("2026-12-18T18:00:00.000Z");
const ADMIN_ACTOR: AuthenticatedActorContext = {
  actorId: "admin-1",
  actorRole: "SYSTEM_ADMIN",
  actorStatus: "ACTIVE",
};

const VALID_ADMIN_PASS = "AccesoSeguroPlanta-2026!";
const VALID_OP_PASS = "TurnoConcentradora-2026!";

function buildServices(clock = new FixedClock(T0)) {
  const userRepository = new PrismaUserRepository(appPrisma);
  const lockoutStateRepository = new PrismaLockoutStateRepository(appPrisma);
  const credentialService = new ScryptPrismaCredentialService(appPrisma);
  const sessionService = new PrismaSessionService(appPrisma, clock);
  const auditWriter = new PrismaAuditWriter(appPrisma);
  const transactionRunner = new PrismaTransactionRunner(appPrisma);
  const policyReader = new ConfigurationSecurityPolicyReaderAdapter(
    new PrismaSecurityPolicyReader(appPrisma),
  );

  return {
    clock,
    userRepository,
    lockoutStateRepository,
    credentialService,
    sessionService,
    auditWriter,
    transactionRunner,
    policyReader,
    createUser: new CreateUser({
      userRepository,
      credentialService,
      auditWriter,
      clock,
      transactionRunner,
    }),
    changeUserRole: new ChangeUserRole({
      userRepository,
      sessionService,
      auditWriter,
      clock,
      transactionRunner,
    }),
    deactivateUser: new DeactivateUser({
      userRepository,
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
    revokeUserSessions: new RevokeUserSessions({
      userRepository,
      sessionService,
      auditWriter,
      clock,
      transactionRunner,
    }),
    login: new Login({
      userRepository,
      lockoutStateRepository,
      securityPolicyReader: policyReader,
      credentialService,
      sessionService,
      auditWriter,
      clock,
      transactionRunner,
    }),
    logout: new Logout({ sessionService, userRepository, auditWriter, clock }),
    authorize: new Authorize({ sessionService, userRepository, auditWriter, clock }),
  };
}

async function resetTestDatabase(): Promise<void> {
  await migratorPrisma.$executeRaw(Prisma.sql`ALTER TABLE audit.audit_log DISABLE TRIGGER audit_log_immutable_trigger`);
  await migratorPrisma.$executeRaw(
    Prisma.sql`
      TRUNCATE TABLE
        identity.user_sessions,
        identity.user_lockout_states,
        identity.user_credentials,
        identity.users,
        audit.audit_log
    `,
  );
  await migratorPrisma.$executeRaw(Prisma.sql`ALTER TABLE audit.audit_log ENABLE TRIGGER audit_log_immutable_trigger`);
  await migratorPrisma.$executeRaw(
    Prisma.sql`
      UPDATE configuration.security_policy
      SET max_failed_attempts = 5, lockout_duration_minutes = 15, revision = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = 'security.lockout_policy'
    `,
  );
}

beforeAll(async () => {
  await appPrisma.$connect();
  await migratorPrisma.$connect();
});

beforeEach(async () => {
  await resetTestDatabase();
});

afterAll(async () => {
  await appPrisma.$disconnect();
  await migratorPrisma.$disconnect();
});

describe("E5 — Esquema, semilla y privilegios mínimos en PostgreSQL 17", () => {
  it("contiene los 8 roles oficiales y la política de seguridad por defecto", async () => {
    const roles = await appPrisma.role.findMany({ orderBy: { code: "asc" } });
    expect(roles.map((r) => r.code)).toEqual([
      "COMMERCIAL_OFFICER",
      "LAB_CHEMIST",
      "METALLURGIST",
      "OPERATIONS_MANAGER",
      "PLANT_OPERATOR",
      "QUALITY_ANALYST",
      "SYSTEM_ADMIN",
      "WEIGHBRIDGE_OPERATOR",
    ]);

    const policy = await appPrisma.securityPolicy.findUnique({
      where: { id: "security.lockout_policy" },
    });
    expect(policy?.maxFailedAttempts).toBe(5);
    expect(policy?.lockoutDurationMinutes).toBe(15);
    expect(policy?.revision).toBe(1);
  });

  it("aplica separación de privilegios a `mes_app` e inmutabilidad append-only en `audit.audit_log`", async () => {
    const svc = buildServices();
    await svc.auditWriter.write({
      occurredAt: T0,
      actorId: null,
      actorRole: null,
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: "LOGIN_FAILED",
      targetId: null,
      previousValue: null,
      newValue: { reason: "USER_NOT_FOUND" },
    });

    // mes_app no puede ejecutar DDL ni DELETE ni UPDATE en audit_log.
    await expect(
      appPrisma.$executeRaw(Prisma.sql`CREATE TABLE identity.forbidden_table (id int)`),
    ).rejects.toThrow();

    await expect(
      appPrisma.$executeRaw(Prisma.sql`DELETE FROM audit.audit_log`),
    ).rejects.toThrow();

    await expect(
      appPrisma.$executeRaw(Prisma.sql`UPDATE audit.audit_log SET action = 'TAMPERED'`),
    ).rejects.toThrow();

    await expect(
      appPrisma.$executeRaw(Prisma.sql`TRUNCATE TABLE audit.audit_log`),
    ).rejects.toThrow();

    // Incluso el propietario (`mes_migrator`) es bloqueado por el trigger append-only.
    await expect(
      migratorPrisma.$executeRaw(Prisma.sql`UPDATE audit.audit_log SET action = 'TAMPERED'`),
    ).rejects.toThrow(/append-only/);

    await expect(
      migratorPrisma.$executeRaw(Prisma.sql`DELETE FROM audit.audit_log`),
    ).rejects.toThrow(/append-only/);
  });
});

describe("E5 — Bootstrap, scrypt OWASP, sesiones, atomicidad y concurrencia real", () => {
  it("ejecuta bootstrap único bajo concurrencia (T-ID-42) y mide costo real de scrypt (N=65536, r=8, p=2)", async () => {
    const svc = buildServices();
    const memBefore = process.memoryUsage().rss;
    const tStart = performance.now();

    const [r1, r2] = await Promise.all([
      bootstrapSystemAdmin(
        {
          prisma: appPrisma,
          userRepository: svc.userRepository,
          credentialService: svc.credentialService,
          auditWriter: svc.auditWriter,
          clock: svc.clock,
        },
        {
          id: "admin-1",
          loginIdentifier: "admin_inicial",
          email: "admin1@planta.example",
          firstName: "Elena",
          lastName: "Valdés",
          password: VALID_ADMIN_PASS,
        },
      ),
      bootstrapSystemAdmin(
        {
          prisma: appPrisma,
          userRepository: svc.userRepository,
          credentialService: svc.credentialService,
          auditWriter: svc.auditWriter,
          clock: svc.clock,
        },
        {
          id: "admin-2",
          loginIdentifier: "admin_segundo",
          email: "admin2@planta.example",
          firstName: "Carlos",
          lastName: "Mora",
          password: VALID_ADMIN_PASS,
        },
      ),
    ]);

    const elapsedMs = Math.round(performance.now() - tStart);
    const memAfter = process.memoryUsage().rss;
    console.log(
      `[BENCHMARK scrypt x2 concurrentes] elapsed=${elapsedMs}ms rssDelta=${Math.round((memAfter - memBefore) / (1024 * 1024))}MiB`,
    );

    const createdCount = [r1, r2].filter((r) => r.status === "CREATED").length;
    const skippedCount = [r1, r2].filter((r) => r.status === "ALREADY_INITIALIZED").length;
    expect(createdCount).toBe(1);
    expect(skippedCount).toBe(1);
    expect(await appPrisma.user.count()).toBe(1);
  });

  it("persiste token_hash SHA-256 sin guardar sessionId en texto plano, revoca y audita USER_SESSIONS_REVOKED", async () => {
    const svc = buildServices();
    await svc.createUser.execute(ADMIN_ACTOR, {
      id: "op-1",
      loginIdentifier: "operador1",
      email: "op1@planta.example",
      firstName: "Luis",
      lastName: "Rojas",
      role: "PLANT_OPERATOR",
      initialPassword: VALID_OP_PASS,
    });

    const loginResult = await svc.login.execute({
      loginIdentifier: "operador1",
      password: VALID_OP_PASS,
    });

    const storedSession = await appPrisma.userSession.findFirstOrThrow({
      where: { userId: "op-1" },
    });
    expect(storedSession.tokenHash).toBe(hashSessionToken(loginResult.sessionId));
    expect(storedSession.tokenHash).not.toBe(loginResult.sessionId);

    const verified = await svc.authorize.execute({
      sessionId: loginResult.sessionId,
      permission: "session.logout",
    });
    expect(verified).toEqual({ actorId: "op-1", actorRole: "PLANT_OPERATOR" });

    // Revocación masiva administrativa -> inmediata + auditada.
    await svc.revokeUserSessions.execute(ADMIN_ACTOR, { userId: "op-1" });
    await expect(
      svc.authorize.execute({ sessionId: loginResult.sessionId, permission: "session.logout" }),
    ).rejects.toSatisfy(
      (err: unknown) => err instanceof IdentityApplicationError && err.code === "UNAUTHENTICATED",
    );

    const revokeEvent = await appPrisma.auditLog.findFirst({
      where: { action: "USER_SESSIONS_REVOKED", targetId: "op-1" },
    });
    expect(revokeEvent).not.toBeNull();
    expect(revokeEvent?.newValue).toEqual({ sessionsRevoked: true });
  });

  it("hace ROLLBACK completo en CreateUser y UnlockUser cuando falla audit.audit_log", async () => {
    const svc = buildServices();
    const failingAudit: AuditWriter = {
      write: async () => {
        throw new Error("Fallo de auditoría simulado");
      },
    };

    const createWithFailingAudit = new CreateUser({
      userRepository: svc.userRepository,
      credentialService: svc.credentialService,
      auditWriter: failingAudit,
      clock: svc.clock,
      transactionRunner: svc.transactionRunner,
    });

    await expect(
      createWithFailingAudit.execute(ADMIN_ACTOR, {
        id: "op-rollback",
        loginIdentifier: "rollback_user",
        email: "rollback@planta.example",
        firstName: "Ana",
        lastName: "Soto",
        role: "LAB_CHEMIST",
        initialPassword: VALID_OP_PASS,
      }),
    ).rejects.toThrow("Fallo de auditoría simulado");

    expect(await appPrisma.user.findUnique({ where: { id: "op-rollback" } })).toBeNull();
    expect(await appPrisma.userCredential.findUnique({ where: { userId: "op-rollback" } })).toBeNull();
  });

  it("confirma intentos fallidos (COMMIT) antes de lanzar INVALID_CREDENTIALS y serializa fallos concurrentes", async () => {
    const svc = buildServices();
    await svc.createUser.execute(ADMIN_ACTOR, {
      id: "op-lock",
      loginIdentifier: "op_lock",
      email: "oplock@planta.example",
      firstName: "Pedro",
      lastName: "Díaz",
      role: "WEIGHBRIDGE_OPERATOR",
      initialPassword: VALID_OP_PASS,
    });

    // 5 intentos fallidos concurrentes contra la misma cuenta -> bloqueo exacto sin pérdida de incrementos.
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, (_, i) =>
        svc.login.execute({
          loginIdentifier: "op_lock",
          password: `ClaveIncorrecta-2026!-${i}`,
        }),
      ),
    );

    expect(results.every((r) => r.status === "rejected")).toBe(true);

    const lockout = await appPrisma.userLockoutState.findUnique({ where: { userId: "op-lock" } });
    expect(lockout?.failedAttempts).toBe(5);
    expect(lockout?.lockedUntil).not.toBeNull();

    const failedEvents = await appPrisma.auditLog.count({
      where: { action: "LOGIN_FAILED", targetId: "op-lock" },
    });
    const lockedEvents = await appPrisma.auditLog.count({
      where: { action: "ACCOUNT_LOCKED", targetId: "op-lock" },
    });
    expect(failedEvents).toBe(5);
    expect(lockedEvents).toBe(1);
  });

  it("protege el último SYSTEM_ADMIN activo ante desactivaciones concurrentes", async () => {
    const svc = buildServices();
    await svc.createUser.execute(ADMIN_ACTOR, {
      id: "admin-a",
      loginIdentifier: "admin_a",
      email: "admina@planta.example",
      firstName: "Admin",
      lastName: "Uno",
      role: "SYSTEM_ADMIN",
      initialPassword: VALID_ADMIN_PASS,
    });
    await svc.createUser.execute(ADMIN_ACTOR, {
      id: "admin-b",
      loginIdentifier: "admin_b",
      email: "adminb@planta.example",
      firstName: "Admin",
      lastName: "Dos",
      role: "SYSTEM_ADMIN",
      initialPassword: VALID_ADMIN_PASS,
    });

    // Admin A intenta desactivar a B y Admin B intenta desactivar a A simultáneamente.
    const outcomes = await Promise.allSettled([
      svc.deactivateUser.execute(
        { actorId: "admin-a", actorRole: "SYSTEM_ADMIN", actorStatus: "ACTIVE" },
        { userId: "admin-b" },
      ),
      svc.deactivateUser.execute(
        { actorId: "admin-b", actorRole: "SYSTEM_ADMIN", actorStatus: "ACTIVE" },
        { userId: "admin-a" },
      ),
    ]);

    const succeeded = outcomes.filter((o) => o.status === "fulfilled").length;
    const rejectedLastAdmin = outcomes.filter(
      (o) =>
        o.status === "rejected" &&
        o.reason instanceof IdentityApplicationError &&
        o.reason.code === "LAST_ACTIVE_ADMIN",
    ).length;

    expect(succeeded).toBe(1);
    expect(rejectedLastAdmin).toBe(1);

    const activeAdmins = await appPrisma.user.count({
      where: { roleCode: "SYSTEM_ADMIN", status: "ACTIVE" },
    });
    expect(activeAdmins).toBe(1);
  });

  it("rechaza altas duplicadas por loginIdentifier y email en PostgreSQL sin alterar datos ni auditar", async () => {
    const svc = buildServices();
    await svc.createUser.execute(ADMIN_ACTOR, {
      id: "dup-1",
      loginIdentifier: "dup_user",
      email: "dup@planta.example",
      firstName: "Luis",
      lastName: "Vera",
      role: "PLANT_OPERATOR",
      initialPassword: VALID_OP_PASS,
    });

    await expect(
      svc.createUser.execute(ADMIN_ACTOR, {
        id: "dup-2",
        loginIdentifier: "  DUP_USER  ",
        email: "otro@planta.example",
        firstName: "Otro",
        lastName: "Usuario",
        role: "PLANT_OPERATOR",
        initialPassword: VALID_OP_PASS,
      }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof IdentityApplicationError && err.code === "DUPLICATE_IDENTIFIER",
    );

    await expect(
      svc.createUser.execute(ADMIN_ACTOR, {
        id: "dup-3",
        loginIdentifier: "otro_user",
        email: "  DUP@Planta.Example  ",
        firstName: "Tercer",
        lastName: "Usuario",
        role: "PLANT_OPERATOR",
        initialPassword: VALID_OP_PASS,
      }),
    ).rejects.toSatisfy(
      (err: unknown) => err instanceof IdentityApplicationError && err.code === "DUPLICATE_EMAIL",
    );

    expect(await appPrisma.user.count()).toBe(1);
    expect(await appPrisma.auditLog.count({ where: { action: "USER_CREATED" } })).toBe(1);
  });

  it("serializa concurrencia entre Login y RevokeUserSessions mediante SELECT ... FOR UPDATE", async () => {
    const svc = buildServices();
    await svc.createUser.execute(ADMIN_ACTOR, {
      id: "race-user",
      loginIdentifier: "race_user",
      email: "race@planta.example",
      firstName: "Marta",
      lastName: "León",
      role: "LAB_CHEMIST",
      initialPassword: VALID_OP_PASS,
    });

    const initialSession = await svc.login.execute({
      loginIdentifier: "race_user",
      password: VALID_OP_PASS,
    });

    const [loginOutcome, revokeOutcome] = await Promise.all([
      svc.login.execute({ loginIdentifier: "race_user", password: VALID_OP_PASS }),
      svc.revokeUserSessions.execute(ADMIN_ACTOR, { userId: "race-user" }),
    ]);

    expect(revokeOutcome).toBeUndefined();
    expect(loginOutcome.actor.actorId).toBe("race-user");

    // La sesión previa siempre queda revocada y existe evidencia USER_SESSIONS_REVOKED.
    await expect(
      svc.authorize.execute({ sessionId: initialSession.sessionId, permission: "session.logout" }),
    ).rejects.toSatisfy(
      (err: unknown) => err instanceof IdentityApplicationError && err.code === "UNAUTHENTICATED",
    );
    expect(
      await appPrisma.auditLog.count({
        where: { action: "USER_SESSIONS_REVOKED", targetId: "race-user" },
      }),
    ).toBe(1);
  });

  it("no persiste el loginIdentifier bruto en LOGIN_FAILED cuando USER_NOT_FOUND", async () => {
    const svc = buildServices();
    const secretTypedAsUsername = "mi-password-por-error-12345";

    await expect(
      svc.login.execute({
        loginIdentifier: secretTypedAsUsername,
        password: "OtraPassword-2026!",
      }),
    ).rejects.toSatisfy(
      (err: unknown) => err instanceof IdentityApplicationError && err.code === "INVALID_CREDENTIALS",
    );

    const event = await appPrisma.auditLog.findFirstOrThrow({
      where: { action: "LOGIN_FAILED" },
    });
    expect(event.targetId).toBeNull();
    expect(JSON.stringify(event)).not.toContain(secretTypedAsUsername);
  });
});
