/**
 * Adaptador fino de compatibilidad entre el puerto legado de auditoría de `identity`
 * y el puerto transversal `audit/ports/inbound/audit-writer.ts` (WP-0.2, V3).
 *
 * Preserva sin cambios los casos de uso y pruebas de M 0.1 mientras garantiza
 * que toda escritura pase por el puerto transversal de `audit`.
 */
import type { AuditWriter as TransversalAuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import { isJsonValue, type JsonValue } from "@/shared/json/json-value";
import type {
  AuditEvent as IdentityAuditEvent,
  AuditWriter as IdentityAuditWriter,
} from "../../ports/outbound/audit-writer";

function toJsonAuditValue(
  value: Readonly<Record<string, unknown>> | null,
  fieldName: "previousValue" | "newValue",
): JsonValue | null {
  if (value === null) {
    return null;
  }

  if (!isJsonValue(value)) {
    throw new TypeError(
      `El campo ${fieldName} del evento de auditoría de identity no es serializable como JSON`,
    );
  }

  return value;
}

export class IdentityAuditWriterAdapter implements IdentityAuditWriter {
  constructor(private readonly auditWriter: TransversalAuditWriter) {}

  async write(event: IdentityAuditEvent): Promise<void> {
    await this.auditWriter.write({
      occurredAt: new Date(event.occurredAt.getTime()),
      actorId: event.actorId,
      actorRole: event.actorRole,
      category: "SECURITY_AND_ACCESS",
      module: "identity",
      action: event.action,
      targetId: event.targetId,
      previousValue: toJsonAuditValue(event.previousValue, "previousValue"),
      newValue: toJsonAuditValue(event.newValue, "newValue"),
    });
  }
}
