/**
 * Composition Root hoja del módulo Integration (Bloque 6 / RF-039).
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { LoggingCriticalEventPublisher } from "@/modules/integration/adapters/outbound/logging-critical-event-publisher";
import type { CriticalEventPublisher } from "@/modules/integration/ports/inbound/critical-event-publisher";

let cachedCriticalEventPublisher: CriticalEventPublisher | undefined;

export function getCriticalEventPublisher(): CriticalEventPublisher {
  resolveAdapterMode({
    moduleName: "integration",
    defaultMode: "seeded",
    supportsPrisma: false,
    supportsSeeded: true,
  });

  if (!cachedCriticalEventPublisher) {
    cachedCriticalEventPublisher = Object.freeze(new LoggingCriticalEventPublisher());
  }

  return cachedCriticalEventPublisher;
}
