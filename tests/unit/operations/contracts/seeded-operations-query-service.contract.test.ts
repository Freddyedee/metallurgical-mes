import { SeededOperationsQueryService } from "@/modules/operations/adapters/outbound/seeded-operations-query-service";
import { SeededOperationsStore } from "@/modules/operations/adapters/outbound/seeded-operations-store";
import { runOperationsQueryServiceContractSuite } from "./operations-query-service.contract";

runOperationsQueryServiceContractSuite("SeededOperationsQueryService — Caso A", () => ({
  service: new SeededOperationsQueryService(new SeededOperationsStore(), { scenarioCase: "A" }),
  expectedConcClosingTms: "40.0000",
}));

runOperationsQueryServiceContractSuite("SeededOperationsQueryService — Caso B", () => ({
  service: new SeededOperationsQueryService(new SeededOperationsStore(), { scenarioCase: "B" }),
  expectedConcClosingTms: "50.0000",
}));
