/**
 * Adaptador de logging estructurado de `CriticalEventPublisher` (Bloque 6 / RF-039).
 *
 * Contrato estricto: `publish` NUNCA lanza excepciones ni revierte la transacción
 * del llamador. Todo fallo de serialización o logging queda contenido en `try/catch`.
 * El adaptador real (outbox transaccional en esquema `integration` + n8n) corresponde
 * al hito de integración.
 */
import type {
  CriticalEvent,
  CriticalEventPublisher,
} from "@/modules/integration/ports/inbound/critical-event-publisher";

export type CriticalEventLogger = (serializedEntry: string) => void;

export class LoggingCriticalEventPublisher implements CriticalEventPublisher {
  private readonly logger: CriticalEventLogger;

  constructor(logger: CriticalEventLogger = (entry) => console.info(entry)) {
    this.logger = logger;
  }

  async publish(event: CriticalEvent): Promise<void> {
    try {
      const occurredAtIso =
        event.occurredAt instanceof Date && !Number.isNaN(event.occurredAt.getTime())
          ? event.occurredAt.toISOString()
          : new Date().toISOString();

      const serialized = JSON.stringify({
        level: "info",
        channel: "critical_event",
        eventId: event.eventId,
        type: event.type,
        sourceModule: event.sourceModule,
        occurredAt: occurredAtIso,
        payload: event.payload,
      });

      this.logger(serialized);
    } catch {
      // RF-039: la publicación de eventos críticos nunca puede abortar al llamador.
    }
  }
}
