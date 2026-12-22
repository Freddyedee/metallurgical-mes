/**
 * Composition Root del módulo Identity (E6-D36..D42).
 *
 * Inyección explícita por constructores sin contenedor DI ni estado mutable
 * de solicitud. Reutiliza el cliente Prisma compartido y el runner transaccional
 * con AsyncLocalStorage de E5.
 */
import { getAuditWriter } from "@/infrastructure/composition/audit";
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { ConfigurationSecurityPolicyReaderAdapter } from "@/modules/configuration/adapters/outbound/configuration-security-policy-reader-adapter";
import { PrismaSecurityPolicyReader } from "@/modules/configuration/adapters/outbound/prisma-security-policy-reader";
import { IdentityAuditWriterAdapter } from "@/modules/identity/adapters/outbound/identity-audit-writer-adapter";
import { PrismaLockoutStateRepository } from "@/modules/identity/adapters/outbound/prisma-lockout-state-repository";
import { PrismaSessionService } from "@/modules/identity/adapters/outbound/prisma-session-service";
import { PrismaUserRepository } from "@/modules/identity/adapters/outbound/prisma-user-repository";
import { ScryptPrismaCredentialService } from "@/modules/identity/adapters/outbound/scrypt-prisma-credential-service";
import { SystemClock } from "@/modules/identity/adapters/outbound/system-clock";
import { Authorize } from "@/modules/identity/application/use-cases/authorize";
import { ChangeUserRole } from "@/modules/identity/application/use-cases/change-user-role";
import { CreateUser } from "@/modules/identity/application/use-cases/create-user";
import { DeactivateUser } from "@/modules/identity/application/use-cases/deactivate-user";
import { GetOwnProfile } from "@/modules/identity/application/use-cases/get-own-profile";
import { GetUser } from "@/modules/identity/application/use-cases/get-user";
import { ListUsers } from "@/modules/identity/application/use-cases/list-users";
import { Login } from "@/modules/identity/application/use-cases/login";
import { Logout } from "@/modules/identity/application/use-cases/logout";
import { RevokeUserSessions } from "@/modules/identity/application/use-cases/revoke-user-sessions";
import { UnlockUser } from "@/modules/identity/application/use-cases/unlock-user";
import { UpdateUser } from "@/modules/identity/application/use-cases/update-user";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import type { UserRepository } from "@/modules/identity/ports/outbound/repositories/user-repository";
import type { SessionService } from "@/modules/identity/ports/outbound/session-service";

export interface IdentityComposition {
  readonly sessionService: SessionService;
  readonly userRepository: UserRepository;
  readonly authorizationService: AuthorizationService;
  readonly login: Login;
  readonly logout: Logout;
  readonly authorize: Authorize;
  readonly getOwnProfile: GetOwnProfile;
  readonly createUser: CreateUser;
  readonly getUser: GetUser;
  readonly listUsers: ListUsers;
  readonly updateUser: UpdateUser;
  readonly changeUserRole: ChangeUserRole;
  readonly deactivateUser: DeactivateUser;
  readonly unlockUser: UnlockUser;
  readonly revokeUserSessions: RevokeUserSessions;
}

let cachedIdentityComposition: IdentityComposition | undefined;

export function getIdentityComposition(): IdentityComposition {
  if (cachedIdentityComposition) {
    return cachedIdentityComposition;
  }

  const prisma = getSharedPrismaClient();
  const clock = new SystemClock();
  const transactionRunner = new PrismaTransactionRunner(prisma);
  const auditWriter = new IdentityAuditWriterAdapter(getAuditWriter());

  const userRepository = new PrismaUserRepository(prisma);
  const lockoutStateRepository = new PrismaLockoutStateRepository(prisma);
  const sessionService = new PrismaSessionService(prisma, clock);
  const credentialService = new ScryptPrismaCredentialService(prisma);
  const securityPolicyReader = new ConfigurationSecurityPolicyReaderAdapter(
    new PrismaSecurityPolicyReader(prisma),
  );

  const authorize = new Authorize({
    sessionService,
    userRepository,
    auditWriter,
    clock,
  });

  cachedIdentityComposition = Object.freeze({
    sessionService,
    userRepository,
    authorizationService: authorize,
    authorize,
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
    logout: new Logout({
      sessionService,
      userRepository,
      auditWriter,
      clock,
    }),
    getOwnProfile: new GetOwnProfile({
      sessionService,
      userRepository,
    }),
    createUser: new CreateUser({
      userRepository,
      credentialService,
      auditWriter,
      clock,
      transactionRunner,
    }),
    getUser: new GetUser({
      userRepository,
      auditWriter,
      clock,
    }),
    listUsers: new ListUsers({
      userRepository,
      auditWriter,
      clock,
    }),
    updateUser: new UpdateUser({
      userRepository,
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
  });

  return cachedIdentityComposition;
}

export function getAuthorizationService(): AuthorizationService {
  return getIdentityComposition().authorizationService;
}
