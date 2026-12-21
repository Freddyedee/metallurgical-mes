import { SeededReceptionQueryService } from "@/modules/reception/adapters/outbound/seeded-reception-query-service";
import { runReceptionQueryServiceContractSuite } from "./reception-query-service.contract";

runReceptionQueryServiceContractSuite("SeededReceptionQueryService — Caso A", () => ({
  service: new SeededReceptionQueryService({ scenarioCase: "A" }),
  expectedHeadGradeCuPct: "1.5150",
}));

runReceptionQueryServiceContractSuite("SeededReceptionQueryService — Caso B", () => ({
  service: new SeededReceptionQueryService({ scenarioCase: "B" }),
  expectedHeadGradeCuPct: "1.7625",
}));
