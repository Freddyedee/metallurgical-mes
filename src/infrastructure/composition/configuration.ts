/**
 * Composition Root del módulo Configuration (E6-D36..D42).
 *
 * Grafo estrictamente acíclico: `configuration` consume `AuthorizationService`
 * de `identity` sin crear dependencias circulares.
 */
import { getAuthorizationService } from "@/infrastructure/composition/identity";
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaSecurityPolicyReader } from "@/modules/configuration/adapters/outbound/prisma-security-policy-reader";
import { PrismaSecurityPolicyWriter } from "@/modules/configuration/adapters/outbound/prisma-security-policy-writer";
import { GetSecurityPolicy } from "@/modules/configuration/application/use-cases/get-security-policy";
import { UpdateSecurityPolicy } from "@/modules/configuration/application/use-cases/update-security-policy";
import { SystemClock } from "@/modules/identity/adapters/outbound/system-clock";

export interface ConfigurationComposition {
  readonly getSecurityPolicy: GetSecurityPolicy;
  readonly updateSecurityPolicy: UpdateSecurityPolicy;
}

let cachedConfigurationComposition: ConfigurationComposition | undefined;

export function getConfigurationComposition(): ConfigurationComposition {
  if (cachedConfigurationComposition) {
    return cachedConfigurationComposition;
  }

  const prisma = getSharedPrismaClient();
  const authorizationService = getAuthorizationService();
  const securityPolicyReader = new PrismaSecurityPolicyReader(prisma);
  const securityPolicyWriter = new PrismaSecurityPolicyWriter(prisma);
  const clock = new SystemClock();

  cachedConfigurationComposition = Object.freeze({
    getSecurityPolicy: new GetSecurityPolicy({
      authorizationService,
      securityPolicyReader,
    }),
    updateSecurityPolicy: new UpdateSecurityPolicy({
      authorizationService,
      securityPolicyReader,
      securityPolicyWriter,
      clock,
    }),
  });

  return cachedConfigurationComposition;
}
