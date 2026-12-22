/**
 * Suite contractual reutilizable para `BalanceStatusQueryService` (S3 / RF-030, RF-032).
 */
import { describe, expect, it } from "vitest";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";
import { isMappedApplicationError } from "@/shared/errors/mapped-application-error";

export interface BalanceStatusQueryServiceContractHarness {
  readonly service: BalanceStatusQueryService;
  readonly expectedDemoCertified: boolean;
}

export function runBalanceStatusQueryServiceContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<BalanceStatusQueryServiceContractHarness>
    | BalanceStatusQueryServiceContractHarness,
): void {
  describe(`Contrato BalanceStatusQueryService (${adapterName})`, () => {
    it("reporta el estado de certificación del período del escenario y false para otros períodos/circuitos", async () => {
      const { service, expectedDemoCertified } = await createHarness();

      expect(
        await service.isPeriodBalanceCertified(
          MES_DEMO_SCENARIO.productionDate,
          MES_DEMO_SCENARIO.circuit.code,
        ),
      ).toBe(expectedDemoCertified);

      expect(
        await service.isPeriodBalanceCertified("2026-12-19", MES_DEMO_SCENARIO.circuit.code),
      ).toBe(false);

      expect(
        await service.isPeriodBalanceCertified(MES_DEMO_SCENARIO.productionDate, "CIR-OTRO"),
      ).toBe(false);
    });

    it("rechaza fechas de producción inválidas con VALIDATION_ERROR", async () => {
      const { service } = await createHarness();

      await expect(
        service.isPeriodBalanceCertified("20-12-2026", MES_DEMO_SCENARIO.circuit.code),
      ).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );

      await expect(
        service.isPeriodBalanceCertified("2026-02-30", MES_DEMO_SCENARIO.circuit.code),
      ).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
    });
  });
}
