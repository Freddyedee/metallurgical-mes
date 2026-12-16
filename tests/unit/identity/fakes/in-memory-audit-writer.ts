import type { AuditEvent, AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";

export class InMemoryAuditWriter implements AuditWriter {
  private readonly items: AuditEvent[] = [];

  async write(event: AuditEvent): Promise<void> {
    this.items.push(
      Object.freeze({
        ...event,
        occurredAt: new Date(event.occurredAt.getTime()),
        previousValue: event.previousValue === null ? null : Object.freeze({ ...event.previousValue }),
        newValue: event.newValue === null ? null : Object.freeze({ ...event.newValue }),
      }),
    );
  }

  get events(): readonly AuditEvent[] {
    return Object.freeze([...this.items]);
  }
}
