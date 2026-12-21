/**
 * Composition Root del módulo Configuration (E6-D36..D42).
 *
 * Grafo estrictamente acíclico: `configuration` consume `AuthorizationService`
 * de `identity` sin crear dependencias circulares.
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { getAuditWriter } from "@/infrastructure/composition/audit";
import { getAuthorizationService } from "@/infrastructure/composition/identity";
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { PrismaOperationalConfigReader } from "@/modules/configuration/adapters/outbound/prisma-operational-config-reader";
import { PrismaSecurityPolicyReader } from "@/modules/configuration/adapters/outbound/prisma-security-policy-reader";
import { PrismaSecurityPolicyWriter } from "@/modules/configuration/adapters/outbound/prisma-security-policy-writer";
import { GetSecurityPolicy } from "@/modules/configuration/application/use-cases/get-security-policy";
import { UpdateSecurityPolicy } from "@/modules/configuration/application/use-cases/update-security-policy";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import { SystemClock } from "@/modules/identity/adapters/outbound/system-clock";

export interface ConfigurationComposition {
  readonly getSecurityPolicy: GetSecurityPolicy;
  readonly updateSecurityPolicy: UpdateSecurityPolicy;
}

let cachedConfigurationComposition: ConfigurationComposition | undefined;
let cachedOperationalConfigReader: OperationalConfigReader | undefined;

export function getOperationalConfigReader(): OperationalConfigReader {
  resolveAdapterMode({
    moduleName: "configuration",
    defaultMode: "prisma",
    supportsPrisma: true,
    supportsSeeded: false,
  });

  if (!cachedOperationalConfigReader) {
    cachedOperationalConfigReader = Object.freeze(
      new PrismaOperationalConfigReader(getSharedPrismaClient()),
    );
  }

  return cachedOperationalConfigReader;
}

export function getConfigurationComposition(): ConfigurationComposition {
  if (cachedConfigurationComposition) {
    return cachedConfigurationComposition;
  }

  const prisma = getSharedPrismaClient();
  const authorizationService = getAuthorizationService();
  const securityPolicyReader = new PrismaSecurityPolicyReader(prisma);
  const auditWriter = getAuditWriter();
  const transactionRunner = new PrismaTransactionRunner(prisma);
  const securityPolicyWriter = new PrismaSecurityPolicyWriter(prisma, auditWriter, transactionRunner);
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
