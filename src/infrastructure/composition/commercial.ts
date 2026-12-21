/**
 * Composition Root hoja del módulo Commercial (S4 / P4).
 *
 * No importa `composition/balance.ts` para preservar un grafo estrictamente acíclico.
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { SeededCommercialQueryService } from "@/modules/commercial/adapters/outbound/seeded-commercial-query-service";
import type { CommercialQueryService } from "@/modules/commercial/ports/inbound/commercial-query-service";

let cachedCommercialQueryService: CommercialQueryService | undefined;

export function getCommercialQueryService(): CommercialQueryService {
  resolveAdapterMode({
    moduleName: "commercial",
    defaultMode: "seeded",
    supportsPrisma: false,
    supportsSeeded: true,
  });

  if (!cachedCommercialQueryService) {
    cachedCommercialQueryService = Object.freeze(new SeededCommercialQueryService());
  }

  return cachedCommercialQueryService;
}
