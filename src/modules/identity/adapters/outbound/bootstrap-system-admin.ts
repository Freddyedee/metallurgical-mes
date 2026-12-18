import { Prisma, type PrismaClient } from "@prisma/client";
import { runWithTransactionClient } from "@/infrastructure/database/prisma-transaction-context";
import { validateAndNormalizePassword } from "@/modules/identity/domain/password-policy";
import { User } from "@/modules/identity/domain/user";
import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";
import type { Clock } from "@/modules/identity/ports/outbound/clock";
import type { CredentialService } from "@/modules/identity/ports/outbound/credential-service";
import type { UserRepository } from "@/modules/identity/ports/outbound/repositories/user-repository";

export interface BootstrapSystemAdminInput {
  readonly id: string;
  readonly loginIdentifier: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly password: string;
}

export interface BootstrapSystemAdminDependencies {
  readonly prisma: PrismaClient;
  readonly userRepository: UserRepository;
  readonly credentialService: CredentialService;
  readonly auditWriter: AuditWriter;
  readonly clock: Clock;
}

export type BootstrapResult =
  | { readonly status: "CREATED"; readonly userId: string }
  | { readonly status: "ALREADY_INITIALIZED" };

/**
 * Bootstrap server-only de ejecución única para el primer `SYSTEM_ADMIN` (E4 D1 / D3, T-ID-42).
 *
 * Adquiere `LOCK TABLE identity.users IN SHARE ROW EXCLUSIVE MODE` dentro de
 * una transacción antes de verificar `countActiveByRole("SYSTEM_ADMIN") === 0`,
 * evitando carreras cuando dos procesos intentan inicializar al mismo tiempo.
 */
export async function bootstrapSystemAdmin(
  deps: BootstrapSystemAdminDependencies,
  input: BootstrapSystemAdminInput,
): Promise<BootstrapResult> {
  const user = User.create({
    id: input.id,
    loginIdentifier: input.loginIdentifier,
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    role: "SYSTEM_ADMIN",
  });

  const normalizedPassword = validateAndNormalizePassword(input.password, {
    loginIdentifier: user.loginIdentifier,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  });

  return deps.prisma.$transaction(async (tx) =>
    runWithTransactionClient(tx, async () => {
      await tx.$executeRaw(Prisma.sql`LOCK TABLE identity.users IN SHARE ROW EXCLUSIVE MODE`);

      const existingAdmins = await deps.userRepository.countActiveByRole("SYSTEM_ADMIN");
      if (existingAdmins > 0) {
        return { status: "ALREADY_INITIALIZED" } as const;
      }

      await deps.userRepository.save(user);
      await deps.credentialService.provisionPassword(user.id, normalizedPassword);
      await deps.auditWriter.write({
        occurredAt: deps.clock.now(),
        actorId: null,
        actorRole: null,
        category: "SECURITY_AND_ACCESS",
        module: "identity",
        action: "USER_CREATED",
        targetId: user.id,
        previousValue: null,
        newValue: Object.freeze({
          id: user.id,
          loginIdentifier: user.loginIdentifier,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          bootstrap: true,
        }),
      });

      return { status: "CREATED", userId: user.id } as const;
    }),
  );
}
