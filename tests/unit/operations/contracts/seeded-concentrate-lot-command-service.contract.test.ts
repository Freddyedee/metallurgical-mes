import { SeededConcentrateLotCommandService } from "@/modules/operations/adapters/outbound/seeded-concentrate-lot-command-service";
import { SeededOperationsQueryService } from "@/modules/operations/adapters/outbound/seeded-operations-query-service";
import { SeededOperationsStore } from "@/modules/operations/adapters/outbound/seeded-operations-store";
import { InMemoryAuditWriter } from "../../audit/fakes/in-memory-audit-writer";
import { runConcentrateLotCommandServiceContractSuite } from "./concentrate-lot-command-service.contract";

runConcentrateLotCommandServiceContractSuite("SeededConcentrateLotCommandService", () => {
  const store = new SeededOperationsStore();
  const auditWriter = new InMemoryAuditWriter();
  const fixedNow = () => new Date("2026-12-21T12:00:00.000Z");

  return {
    commandService: new SeededConcentrateLotCommandService(store, auditWriter, fixedNow),
    queryService: new SeededOperationsQueryService(store),
    getAuditEvents: () => auditWriter.events,
  };
});
