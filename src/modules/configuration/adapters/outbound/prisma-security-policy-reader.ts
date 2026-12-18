import type { PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import {
  SECURITY_POLICY_TARGET_ID,
  createSecurityPolicySnapshot,
  type ConfigurationSecurityPolicyReader,
  type SecurityPolicySnapshot,
} from "@/modules/configuration/ports/outbound/configuration-security-policy-reader";

/**
 * Adaptador PostgreSQL/Prisma de `ConfigurationSecurityPolicyReader` (RF-006, E3.6, E5).
 */
export class PrismaSecurityPolicyReader implements ConfigurationSecurityPolicyReader {
  constructor(private readonly prisma: PrismaClient) {}

  async readCurrent(): Promise<SecurityPolicySnapshot> {
    const db = getActivePrismaClient(this.prisma);
    const record = await db.securityPolicy.findUnique({
      where: { id: SECURITY_POLICY_TARGET_ID },
      select: {
        maxFailedAttempts: true,
        lockoutDurationMinutes: true,
        revision: true,
      },
    });

    if (!record) {
      throw new Error("La política de seguridad inicial no existe en configuration.security_policy");
    }

    return createSecurityPolicySnapshot({
      policy: {
        maxFailedAttempts: record.maxFailedAttempts,
        lockoutDurationMinutes: record.lockoutDurationMinutes,
      },
      revision: String(record.revision),
    });
  }
}
