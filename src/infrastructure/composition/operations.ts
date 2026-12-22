/**
 * Composition Root hoja del módulo Operations (S2 / D-05, P4, P5).
 *
 * Comparte la misma instancia `SeededOperationsStore` entre
 * `getOperationsQueryService()` y `getConcentrateLotCommandService()` para que
 * certificaciones y despachos actualicen inmediatamente las consultas seeded.
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { getAuditWriter } from "@/infrastructure/composition/audit";
import { SeededConcentrateLotCommandService } from "@/modules/operations/adapters/outbound/seeded-concentrate-lot-command-service";
import { SeededOperationsQueryService } from "@/modules/operations/adapters/outbound/seeded-operations-query-service";
import { SeededOperationsStore } from "@/modules/operations/adapters/outbound/seeded-operations-store";
import type { ConcentrateLotCommandService } from "@/modules/operations/ports/inbound/concentrate-lot-command-service";
import type { OperationsQueryService } from "@/modules/operations/ports/inbound/operations-query-service";

let cachedOperationsStore: SeededOperationsStore | undefined;
let cachedOperationsQueryService: OperationsQueryService | undefined;
let cachedConcentrateLotCommandService: ConcentrateLotCommandService | undefined;

function getSharedOperationsStore(): SeededOperationsStore {
  if (!cachedOperationsStore) {
    cachedOperationsStore = new SeededOperationsStore();
  }
  return cachedOperationsStore;
}

export function getOperationsQueryService(): OperationsQueryService {
  resolveAdapterMode({
    moduleName: "operations",
    defaultMode: "seeded",
    supportsPrisma: false,
    supportsSeeded: true,
  });

  if (!cachedOperationsQueryService) {
    cachedOperationsQueryService = Object.freeze(
      new SeededOperationsQueryService(getSharedOperationsStore()),
    );
  }

  return cachedOperationsQueryService;
}

export function getConcentrateLotCommandService(): ConcentrateLotCommandService {
  resolveAdapterMode({
    moduleName: "operations",
    defaultMode: "seeded",
    supportsPrisma: false,
    supportsSeeded: true,
  });

  if (!cachedConcentrateLotCommandService) {
    cachedConcentrateLotCommandService = Object.freeze(
      new SeededConcentrateLotCommandService(getSharedOperationsStore(), getAuditWriter()),
    );
  }

  return cachedConcentrateLotCommandService;
}
