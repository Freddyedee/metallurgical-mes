import type { AuditEvent, AuditWriter } from "@/modules/audit/ports/inbound/audit-writer";
import type { JsonObject, JsonValue } from "@/shared/json/json-value";

function deepFreezeJsonValue<T extends JsonValue>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    const cloned = value.map((item) => deepFreezeJsonValue(item));
    return Object.freeze(cloned) as unknown as T;
  }

  const source = value as JsonObject;
  const cloned: Record<string, JsonValue> = {};
  for (const key of Object.keys(source)) {
    cloned[key] = deepFreezeJsonValue(source[key]);
  }
  return Object.freeze(cloned) as T;
}

function cloneJsonField(value: JsonValue | null | undefined): JsonValue | null {
  if (value === undefined || value === null) {
    return null;
  }
  return deepFreezeJsonValue(structuredClone(value));
}

export class InMemoryAuditWriter implements AuditWriter {
  private readonly items: AuditEvent[] = [];

  async write(event: AuditEvent): Promise<void> {
    const occurredAtMs = event.occurredAt.getTime();
    const previousValue = cloneJsonField(event.previousValue);
    const newValue = cloneJsonField(event.newValue);

    this.items.push(
      Object.freeze({
        occurredAt: new Date(occurredAtMs),
        actorId: event.actorId,
        actorRole: event.actorRole,
        category: event.category,
        module: event.module,
        action: event.action,
        targetId: event.targetId,
        previousValue,
        newValue,
        reason: event.reason ?? null,
        authorizationRef: event.authorizationRef ?? null,
      }),
    );
  }

  get events(): readonly AuditEvent[] {
    return Object.freeze(
      this.items.map((event) =>
        Object.freeze({
          ...event,
          occurredAt: new Date(event.occurredAt.getTime()),
        }),
      ),
    );
  }

  clear(): void {
    this.items.length = 0;
  }
}
