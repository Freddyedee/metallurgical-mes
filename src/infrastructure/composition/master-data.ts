/**
 * Composition Root hoja del módulo Master Data (M 0.2 / RF-003–RF-005).
 */
import { resolveAdapterMode } from "@/infrastructure/composition/adapter-mode";
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaMasterDataQueryService } from "@/modules/master-data/adapters/outbound/prisma-master-data-query-service";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";

let cachedMasterDataQueryService: MasterDataQueryService | undefined;

export function getMasterDataQueryService(): MasterDataQueryService {
  resolveAdapterMode({
    moduleName: "master-data",
    defaultMode: "prisma",
    supportsPrisma: true,
    supportsSeeded: false,
  });

  if (!cachedMasterDataQueryService) {
    cachedMasterDataQueryService = Object.freeze(
      new PrismaMasterDataQueryService(getSharedPrismaClient()),
    );
  }

  return cachedMasterDataQueryService;
}
