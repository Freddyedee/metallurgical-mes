import { SeededCommercialQueryService } from "@/modules/commercial/adapters/outbound/seeded-commercial-query-service";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";
import { runCommercialQueryServiceContractSuite } from "./commercial-query-service.contract";

runCommercialQueryServiceContractSuite(
  "SeededCommercialQueryService — estado inicial PENDIENTE_CERTIFICACION",
  () => ({
    service: new SeededCommercialQueryService(),
    expectedAllCertified: false,
    expectedCertifiedCount: 0,
  }),
);

runCommercialQueryServiceContractSuite(
  "SeededCommercialQueryService — ambos lotes certificados",
  () => ({
    service: new SeededCommercialQueryService({
      certifiedLotCodes: MES_DEMO_SCENARIO.concentrateLots.map((l) => l.lotCode),
    }),
    expectedAllCertified: true,
    expectedCertifiedCount: 2,
  }),
);
