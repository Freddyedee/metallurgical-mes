import { afterEach, describe, expect, it, vi } from "vitest";
import { SeededBalanceStatusQueryService } from "@/modules/balance/adapters/outbound/seeded-balance-status-query-service";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";
import { runBalanceStatusQueryServiceContractSuite } from "./balance-status-query-service.contract";

runBalanceStatusQueryServiceContractSuite("SeededBalanceStatusQueryService — no certificado", () => ({
  service: new SeededBalanceStatusQueryService({ certified: false }),
  expectedDemoCertified: false,
}));

runBalanceStatusQueryServiceContractSuite("SeededBalanceStatusQueryService — certificado", () => ({
  service: new SeededBalanceStatusQueryService({ certified: true }),
  expectedDemoCertified: true,
}));

describe("SeededBalanceStatusQueryService — MES_SEEDED_BALANCE_CERTIFIED", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lee MES_SEEDED_BALANCE_CERTIFIED para ejercitar ambas ramas de RF-032", async () => {
    const service = new SeededBalanceStatusQueryService();

    vi.stubEnv("MES_SEEDED_BALANCE_CERTIFIED", "false");
    expect(
      await service.isPeriodBalanceCertified(
        MES_DEMO_SCENARIO.productionDate,
        MES_DEMO_SCENARIO.circuit.code,
      ),
    ).toBe(false);

    vi.stubEnv("MES_SEEDED_BALANCE_CERTIFIED", "true");
    expect(
      await service.isPeriodBalanceCertified(
        MES_DEMO_SCENARIO.productionDate,
        MES_DEMO_SCENARIO.circuit.code,
      ),
    ).toBe(true);
  });
});
