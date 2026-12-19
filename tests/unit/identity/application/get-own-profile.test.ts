import { describe, expect, it } from "vitest";
import { GetOwnProfile } from "@/modules/identity/application/use-cases/get-own-profile";
import { IdentityApplicationError } from "@/modules/identity/application/errors/identity-application-error";
import { User } from "@/modules/identity/domain/user";
import { InMemorySessionService } from "../fakes/in-memory-session-service";
import { InMemoryUserRepository } from "../fakes/in-memory-user-repository";

function createActiveOperator(overrides?: Partial<{ id: string; loginIdentifier: string; email: string }>) {
  return User.create({
    id: overrides?.id ?? "user-op-1",
    loginIdentifier: overrides?.loginIdentifier ?? "operador.turno1",
    email: overrides?.email ?? "operador.turno1@planta.local",
    firstName: "Carlos",
    lastName: "Mendoza",
    role: "PLANT_OPERATOR",
  });
}

describe("GetOwnProfile (E6)", () => {
  it("devuelve el perfil de solo lectura de la cuenta autenticada con denominación oficial de rol", async () => {
    const userRepo = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const operator = createActiveOperator();
    await userRepo.save(operator);

    const { sessionId } = await sessionService.createSession({
      userId: operator.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });

    const useCase = new GetOwnProfile({ sessionService, userRepository: userRepo });
    const profile = await useCase.execute({ sessionId });

    expect(profile).toEqual({
      firstName: "Carlos",
      lastName: "Mendoza",
      loginIdentifier: "operador.turno1",
      email: "operador.turno1@planta.local",
      roleCode: "PLANT_OPERATOR",
      roleName: "Operador de Planta",
      status: "ACTIVE",
    });
    expect(Object.isFrozen(profile)).toBe(true);
  });

  it("limita estrictamente la salida a los campos permitidos de OwnProfileDto", async () => {
    const userRepo = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const admin = User.create({
      id: "user-admin-1",
      loginIdentifier: "admin.mes",
      email: "admin.mes@planta.local",
      firstName: "Elena",
      lastName: "Rojas",
      role: "SYSTEM_ADMIN",
    });
    await userRepo.save(admin);

    const { sessionId } = await sessionService.createSession({
      userId: admin.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });

    const useCase = new GetOwnProfile({ sessionService, userRepository: userRepo });
    const profile = await useCase.execute({ sessionId });

    expect(Object.keys(profile).sort()).toEqual([
      "email",
      "firstName",
      "lastName",
      "loginIdentifier",
      "roleCode",
      "roleName",
      "status",
    ]);
    expect("id" in profile).toBe(false);
    expect("sessionId" in profile).toBe(false);
    expect("passwordHash" in profile).toBe(false);
  });

  it.each([
    { label: "sessionId vacío", sessionId: "" },
    { label: "sessionId solo espacios", sessionId: "   " },
    { label: "sessionId inexistente", sessionId: "non-existent-session-token" },
  ])("rechaza con UNAUTHENTICATED ante $label", async ({ sessionId }) => {
    const userRepo = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const useCase = new GetOwnProfile({ sessionService, userRepository: userRepo });

    await expect(useCase.execute({ sessionId })).rejects.toMatchObject({
      name: "IdentityApplicationError",
      code: "UNAUTHENTICATED",
    });
  });

  it("rechaza con UNAUTHENTICATED cuando la sesión fue revocada o expiró", async () => {
    const userRepo = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const operator = createActiveOperator();
    await userRepo.save(operator);

    const { sessionId } = await sessionService.createSession({
      userId: operator.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });
    await sessionService.revokeSession(sessionId);

    const useCase = new GetOwnProfile({ sessionService, userRepository: userRepo });

    await expect(useCase.execute({ sessionId })).rejects.toThrow(IdentityApplicationError);
    await expect(useCase.execute({ sessionId })).rejects.toMatchObject({
      code: "UNAUTHENTICATED",
    });
  });

  it("rechaza con UNAUTHENTICATED si la cuenta está INACTIVE", async () => {
    const userRepo = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const operator = createActiveOperator();
    operator.deactivate();
    await userRepo.save(operator);

    const { sessionId } = await sessionService.createSession({
      userId: operator.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });

    const useCase = new GetOwnProfile({ sessionService, userRepository: userRepo });

    await expect(useCase.execute({ sessionId })).rejects.toMatchObject({
      code: "UNAUTHENTICATED",
    });
  });

  it("ignora cualquier intento de especificar otro usuario y solo consulta la identidad de la sesión", async () => {
    const userRepo = new InMemoryUserRepository();
    const sessionService = new InMemorySessionService();
    const op1 = createActiveOperator({ id: "user-1", loginIdentifier: "op1", email: "op1@planta.local" });
    const op2 = createActiveOperator({ id: "user-2", loginIdentifier: "op2", email: "op2@planta.local" });
    await userRepo.save(op1);
    await userRepo.save(op2);

    const { sessionId } = await sessionService.createSession({
      userId: op1.id,
      issuedAt: new Date("2026-12-18T10:00:00.000Z"),
    });

    const useCase = new GetOwnProfile({ sessionService, userRepository: userRepo });
    // Incluso si se inyecta una propiedad extra en runtime, solo se usa la sesión verificada.
    const profile = await useCase.execute({
      sessionId,
      ...({ userId: op2.id } as Record<string, unknown>),
    });

    expect(profile.loginIdentifier).toBe("op1");
    expect(profile.email).toBe("op1@planta.local");
  });

  it("propaga fallos de dependencia sin devolver éxito", async () => {
    const failingSessionService = {
      createSession: async () => {
        throw new Error("DB unavailable");
      },
      resolveSession: async () => {
        throw new Error("DB connection lost");
      },
      revokeSession: async () => {},
      revokeAllForUser: async () => {},
    };
    const userRepo = new InMemoryUserRepository();
    const useCase = new GetOwnProfile({
      sessionService: failingSessionService,
      userRepository: userRepo,
    });

    await expect(useCase.execute({ sessionId: "valid-looking-token" })).rejects.toThrow(
      "DB connection lost",
    );
  });
});
