import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import {
  SECURITY_POLICY_TARGET_ID,
  createSecurityPolicySnapshot,
  type SecurityPolicySnapshot,
} from "@/modules/configuration/ports/outbound/configuration-security-policy-reader";
import {
  SecurityPolicyConflictError,
  SecurityPolicyPersistenceError,
  createSecurityPolicyChangedAuditEvent,
  normalizeCommitSecurityPolicyChangeCommand,
  type CommitSecurityPolicyChangeCommand,
  type SecurityPolicyWriter,
} from "@/modules/configuration/ports/outbound/security-policy-writer";

function parseRevision(revision: string): number | null {
  if (!/^\d+$/.test(revision)) {
    return null;
  }
  const parsed = Number(revision);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null;
}

/**
 * Adaptador PostgreSQL/Prisma de `SecurityPolicyWriter` (RF-006, RF-007, E3.6, E5).
 *
 * Confirma en una única transacción ACID:
 * 1. `UPDATE configuration.security_policy SET ..., revision = revision + 1 WHERE id = ... AND revision = expectedRevision`
 *    (control optimista de concurrencia inmune al problema ABA).
 * 2. `INSERT INTO audit.audit_log` con el evento `SECURITY_POLICY_CHANGED`.
 *
 * Cualquier fallo en la escritura de política o auditoría provoca `ROLLBACK` completo.
 */
export class PrismaSecurityPolicyWriter implements SecurityPolicyWriter {
  constructor(private readonly prisma: PrismaClient) {}

  async commitChange(command: CommitSecurityPolicyChangeCommand): Promise<SecurityPolicySnapshot> {
    // Normaliza y valida política, revisión y metadatos antes de abrir transacción.
    const normalized = normalizeCommitSecurityPolicyChangeCommand(command);
    const expectedRevision = parseRevision(normalized.expectedCurrent.revision);

    if (expectedRevision === null) {
      throw new SecurityPolicyConflictError(
        "La revisión esperada de la política de seguridad no coincide con el estado vigente",
      );
    }

    const auditEvent = createSecurityPolicyChangedAuditEvent({
      previousPolicy: normalized.expectedCurrent.policy,
      nextPolicy: normalized.nextPolicy,
      audit: normalized.audit,
    });

    try {
      return await this.prisma.$transaction(async (tx) => {
        const updateResult = await tx.securityPolicy.updateMany({
          where: {
            id: SECURITY_POLICY_TARGET_ID,
            revision: expectedRevision,
          },
          data: {
            maxFailedAttempts: normalized.nextPolicy.maxFailedAttempts,
            lockoutDurationMinutes: normalized.nextPolicy.lockoutDurationMinutes,
            revision: expectedRevision + 1,
          },
        });

        if (updateResult.count === 0) {
          throw new SecurityPolicyConflictError();
        }

        await tx.auditLog.create({
          data: {
            id: randomUUID(),
            occurredAt: auditEvent.occurredAt,
            actorId: auditEvent.actorId,
            actorRole: auditEvent.actorRole,
            category: auditEvent.category,
            module: auditEvent.module,
            action: auditEvent.action,
            targetId: auditEvent.targetId,
            previousValue: {
              maxFailedAttempts: auditEvent.previousValue.maxFailedAttempts,
              lockoutDurationMinutes: auditEvent.previousValue.lockoutDurationMinutes,
            },
            newValue: {
              maxFailedAttempts: auditEvent.newValue.maxFailedAttempts,
              lockoutDurationMinutes: auditEvent.newValue.lockoutDurationMinutes,
            },
            reason: auditEvent.reason,
          },
        });

        return createSecurityPolicySnapshot({
          policy: {
            maxFailedAttempts: normalized.nextPolicy.maxFailedAttempts,
            lockoutDurationMinutes: normalized.nextPolicy.lockoutDurationMinutes,
          },
          revision: String(expectedRevision + 1),
        });
      });
    } catch (error) {
      if (error instanceof SecurityPolicyConflictError) {
        throw error;
      }
      throw new SecurityPolicyPersistenceError(
        "CONFIRMED_FAILURE",
        "No fue posible confirmar la actualización de la política de seguridad",
      );
    }
  }
}
