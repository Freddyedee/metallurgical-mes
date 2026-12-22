/**
 * Composition Root hoja del módulo Reception (S1 / P4).
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { SeededReceptionQueryService } from "@/modules/reception/adapters/outbound/seeded-reception-query-service";
import type { ReceptionQueryService } from "@/modules/reception/ports/inbound/reception-query-service";

let cachedReceptionQueryService: ReceptionQueryService | undefined;

export function getReceptionQueryService(): ReceptionQueryService {
  resolveAdapterMode({
    moduleName: "reception",
    defaultMode: "seeded",
    supportsPrisma: false,
    supportsSeeded: true,
  });

  if (!cachedReceptionQueryService) {
    cachedReceptionQueryService = Object.freeze(new SeededReceptionQueryService());
  }

  return cachedReceptionQueryService;
}
