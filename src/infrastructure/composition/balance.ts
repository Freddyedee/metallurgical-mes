/**
 * Composition Root hoja del módulo Balance (S3 / P4).
 *
 * No importa `composition/commercial.ts` para preservar un grafo estrictamente acíclico.
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { SeededBalanceStatusQueryService } from "@/modules/balance/adapters/outbound/seeded-balance-status-query-service";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";

let cachedBalanceStatusQueryService: BalanceStatusQueryService | undefined;

export function getBalanceStatusQueryService(): BalanceStatusQueryService {
  resolveAdapterMode({
    moduleName: "balance",
    defaultMode: "seeded",
    supportsPrisma: false,
    supportsSeeded: true,
  });

  if (!cachedBalanceStatusQueryService) {
    cachedBalanceStatusQueryService = Object.freeze(new SeededBalanceStatusQueryService());
  }

  return cachedBalanceStatusQueryService;
}
