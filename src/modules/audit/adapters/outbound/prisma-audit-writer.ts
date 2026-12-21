import { randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type { AuditEvent, AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import type { JsonValue } from "@/shared/json/json-value";

/**
 * Entrada aceptada por `PrismaAuditWriter.write`.
 *
 * Extiende de forma contravariante `previousValue`/`newValue` para aceptar tanto
 * `JsonValue` (puerto transversal) como `Readonly<Record<string, unknown>>`
 * (compatibilidad estructural con el puerto legado de `identity` en pruebas y helpers M 0.1).
 */
export type PrismaAuditEventInput = Omit<AuditEvent, "previousValue" | "newValue"> & {
  readonly previousValue?: JsonValue | Readonly<Record<string, unknown>> | null;
  readonly newValue?: JsonValue | Readonly<Record<string, unknown>> | null;
};

function toJsonValue(
  value: JsonValue | Readonly<Record<string, unknown>> | null | undefined,
): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput {
  if (value === null || value === undefined) {
    return Prisma.JsonNull;
  }
  return value as Prisma.InputJsonValue;
}

/**
 * Adaptador PostgreSQL/Prisma append-only del puerto transversal `AuditWriter`
 * (RF-007, DA-003, DA-004, WP-0.2).
 *
 * - Escribe en `audit.audit_log` utilizando la transacción activa cuando existe
 *   (`AsyncLocalStorage` gestionado por `PrismaTransactionRunner`).
 * - Cuando no hay transacción activa (`ACCESS_DENIED`, `USER_NOT_FOUND`), escribe directamente.
 * - Semántica estricta fail-closed: propaga cualquier fallo de persistencia para provocar
 *   ROLLBACK en la transacción en curso e impedir mutaciones sin evidencia.
 */
export class PrismaAuditWriter implements AuditWriter {
  constructor(private readonly prisma: PrismaClient) {}

  async write(event: PrismaAuditEventInput): Promise<void> {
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
        reason: event.reason ?? null,
        authorizationRef: event.authorizationRef ?? null,
      },
    });
  }
}
