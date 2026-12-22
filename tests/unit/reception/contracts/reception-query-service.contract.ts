/**
 * Suite contractual reutilizable para `ReceptionQueryService` (S1 / RF-008–RF-017).
 */
import { describe, expect, it } from "vitest";
import type { ReceptionQueryService } from "@/modules/reception/ports/inbound/reception-query-service";
import { isDecimalString, sum } from "@/shared/decimal/decimal";
import {
  MES_DEMO_SCENARIO,
  getDemoProductionPeriodRange,
} from "@/shared/demo-scenario/mes-demo-scenario";
import { isMappedApplicationError } from "@/shared/errors/mapped-application-error";

export interface ReceptionQueryServiceContractHarness {
  readonly service: ReceptionQueryService;
  readonly expectedHeadGradeCuPct: string;
}

export function runReceptionQueryServiceContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<ReceptionQueryServiceContractHarness>
    | ReceptionQueryServiceContractHarness,
): void {
  describe(`Contrato ReceptionQueryService (${adapterName})`, () => {
    it("retorna la orden de blending activa del circuito CIR-FLOT-01 con proporciones = 100%", async () => {
      const { service, expectedHeadGradeCuPct } = await createHarness();

      const order = await service.getActiveBlendingOrder(MES_DEMO_SCENARIO.circuit.code);
      expect(order).not.toBeNull();
      expect(order?.circuitCode).toBe("CIR-FLOT-01");
      expect(order?.allocations).toHaveLength(2);
      expect(sum(order!.allocations.map((a) => a.proportionPct))).toBe("100");
      expect(order?.projectedGrades.find((g) => g.elementSymbol === "Cu")?.grade).toBe(
        expectedHeadGradeCuPct,
      );

      expect(await service.getActiveBlendingOrder("CIR-INEXISTENTE")).toBeNull();
    });

    it("retorna resumen de alimentación y verifica lotes PENDIENTE_LAB en el período", async () => {
      const { service, expectedHeadGradeCuPct } = await createHarness();
      const range = getDemoProductionPeriodRange();

      const feed = await service.getFeedSummaryByPeriod(range, MES_DEMO_SCENARIO.circuit.code);
      expect(feed).not.toBeNull();
      expect(feed?.feedTms).toBe("1000.0000");
      expect(isDecimalString(feed?.feedTmh)).toBe(true);
      expect(feed?.headGrades.find((g) => g.elementSymbol === "Cu")?.grade).toBe(
        expectedHeadGradeCuPct,
      );
      expect(feed?.stockpileContributions).toHaveLength(2);

      const hasPending = await service.hasPendingLabLotsInFeed(range);
      expect(hasPending).toBe(false);

      const outsideRange = {
        start: new Date("2025-01-01T00:00:00.000Z"),
        end: new Date("2025-01-02T00:00:00.000Z"),
      };
      expect(await service.getFeedSummaryByPeriod(outsideRange, "CIR-FLOT-01")).toBeNull();
    });

    it("retorna saldo de stockpiles y rechaza PeriodRange inválido con VALIDATION_ERROR", async () => {
      const { service } = await createHarness();

      const sp1 = await service.getStockpileBalance("SP-FLOT-01");
      expect(sp1).not.toBeNull();
      expect(isDecimalString(sp1?.availableTms)).toBe(true);
      expect(isDecimalString(sp1?.maxCapacityTms)).toBe(true);

      expect(await service.getStockpileBalance("SP-NO-EXISTE")).toBeNull();

      const invalidRange = {
        start: new Date("2026-12-21T10:00:00.000Z"),
        end: new Date("2026-12-20T10:00:00.000Z"),
      };
      await expect(service.getFeedSummaryByPeriod(invalidRange, "CIR-FLOT-01")).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
      await expect(service.hasPendingLabLotsInFeed(invalidRange)).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
    });
  });
}
