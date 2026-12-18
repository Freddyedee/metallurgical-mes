import { randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type { AuditEvent, AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";

function toJsonValue(
  value: Readonly<Record<string, unknown>> | null,
): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput {
  if (value === null) {
    return Prisma.JsonNull;
  }
  return value as Prisma.InputJsonObject;
}

/**
 * Adaptador PostgreSQL/Prisma append-only de `AuditWriter` (RF-007, DA-003, DA-004, E4 D4).
 *
 * - Escribe en `audit.audit_log` utilizando la transacción activa cuando existe.
 * - Cuando no hay transacción activa (`ACCESS_DENIED`, `USER_NOT_FOUND`), escribe directamente.
 * - Semántica estricta fail-closed: propaga cualquier fallo de persistencia para provocar
 *   ROLLBACK en la transacción en curso e impedir mutaciones sin evidencia.
 */
export class PrismaAuditWriter implements AuditWriter {
  constructor(private readonly prisma: PrismaClient) {}

  async write(event: AuditEvent): Promise<void> {
    const db = getActivePrismaClient(this.prisma);

    await db.auditLog.create({
      data: {
        id: randomUUID(),
        occurredAt: new Date(event.occurredAt.getTime()),
        actorId: event.actorId,
        actorRole: event.actorRole,
        category: event.category,
        module: event.module,
        action: event.action,
        targetId: event.targetId,
        previousValue: toJsonValue(event.previousValue),
        newValue: toJsonValue(event.newValue),
      },
    });
  }
}
