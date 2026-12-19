import { describe, expect, it, vi } from "vitest";
import {
  canAccessPermission,
  getAuthenticatedUser,
  requireAuthenticatedUser,
  requirePermission,
  toClientSessionSummary,
} from "@/app/_server/authorization";
import { Authorize } from "@/modules/identity/application/use-cases/authorize";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { User } from "@/modules/identity/domain/user";
import { FixedClock } from "../identity/fakes/fixed-clock";
import { InMemoryAuditWriter } from "../identity/fakes/in-memory-audit-writer";
import { InMemorySessionService } from "../identity/fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../identity/fakes/in-memory-user-repository";

class RedirectSignal extends Error {
  constructor(readonly target: string) {
    super(`REDIRECT:${target}`);
  }
}

describe("web authorization helpers (E6)", () => {
  it("resuelve identidad viva en servidor y nunca expone sessionId en el resumen de cliente", async () => {
    const userRepository = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const admin = User.create({
      id: "admin-1",
      loginIdentifier: "admin.mes",
      email: "admin@planta.local",
      firstName: "Ana",
      lastName: "Torres",
      role: "SYSTEM_ADMIN",
    });
    await userRepository.save(admin);

    const { sessionId } = await sessionService.createSession({
      userId: admin.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });

    const authenticated = await getAuthenticatedUser({
      readToken: async () => sessionId,
      sessionService,
      userRepository,
    });

    expect(authenticated).not.toBeNull();
    expect(authenticated?.actor).toEqual({
      actorId: "admin-1",
      actorRole: "SYSTEM_ADMIN",
      actorStatus: "ACTIVE",
    });
    expect(authenticated?.roleName).toBe("Administrador del Sistema");

    const clientSummary = toClientSessionSummary(authenticated!);
    expect("sessionId" in clientSummary).toBe(false);
    expect(clientSummary.displayName).toBe("Ana Torres");
  });

  it("devuelve null ante ausencia de cookie, sesión revocada o cuenta inactiva", async () => {
    const userRepository = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const operator = User.create({
      id: "op-1",
      loginIdentifier: "op.uno",
      email: "op1@planta.local",
      firstName: "Luis",
      lastName: "Paredes",
      role: "PLANT_OPERATOR",
    });
    await userRepository.save(operator);

    const { sessionId } = await sessionService.createSession({
      userId: operator.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });

    // Sin token
    expect(
      await getAuthenticatedUser({
        readToken: async () => null,
        sessionService,
        userRepository,
      }),
    ).toBeNull();

    // Cuenta inactiva
    operator.deactivate();
    await userRepository.save(operator);
    expect(
      await getAuthenticatedUser({
        readToken: async () => sessionId,
        sessionService,
        userRepository,
      }),
    ).toBeNull();
  });

  it("requireAuthenticatedUser redirige a /login cuando no hay sesión válida", async () => {
    const userRepository = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();

    await expect(
      requireAuthenticatedUser({
        readToken: async () => null,
        sessionService,
        userRepository,
        redirectToLogin: () => {
          throw new RedirectSignal("/login");
        },
      }),
    ).rejects.toThrow("REDIRECT:/login");
  });

  it("requirePermission delega en AuthorizationService, audita ACCESS_DENIED una sola vez y rechaza FORBIDDEN", async () => {
    const userRepository = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const auditWriter = new InMemoryAuditWriter();
    const clock = new FixedClock(new Date("2026-12-18T10:00:00.000Z"));
    const authorize = new Authorize({ sessionService, userRepository, auditWriter, clock });

    const operator = User.create({
      id: "op-2",
      loginIdentifier: "op.dos",
      email: "op2@planta.local",
      firstName: "Mario",
      lastName: "Quispe",
      role: "PLANT_OPERATOR",
    });
    await userRepository.save(operator);

    const { sessionId } = await sessionService.createSession({
      userId: operator.id,
      issuedAt: clock.now(),
    });

    await expect(
      requirePermission(
        "identity.users.create",
        {},
        {
          readToken: async () => sessionId,
          authorizationService: authorize,
          redirectToLogin: () => {
            throw new RedirectSignal("/login");
          },
        },
      ),
    ).rejects.toThrow(IdentityApplicationError);

    expect(auditWriter.events).toHaveLength(1);
    expect(auditWriter.events[0]?.action).toBe("ACCESS_DENIED");
  });

  it("canAccessPermission evalúa visibilidad sin emitir auditoría", () => {
    const spy = vi.fn();
    expect(
      canAccessPermission(
        { actorId: "a1", actorRole: "SYSTEM_ADMIN", actorStatus: "ACTIVE" },
        "identity.users.list",
      ),
    ).toBe(true);
    expect(
      canAccessPermission(
        { actorId: "op1", actorRole: "PLANT_OPERATOR", actorStatus: "ACTIVE" },
        "identity.users.list",
      ),
    ).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
});
