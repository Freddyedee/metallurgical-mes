/**
 * Suite contractual reutilizable para `OperationsQueryService` (S2 / RF-018–RF-024).
 */
import { describe, expect, it } from "vitest";
import type { OperationsQueryService } from "@/modules/operations/ports/inbound/operations-query-service";
import { isDecimalString, sum, toDecimalString } from "@/shared/decimal/decimal";
import {
  MES_DEMO_SCENARIO,
  getDemoProductionPeriodRange,
} from "@/shared/demo-scenario/mes-demo-scenario";
import { isMappedApplicationError } from "@/shared/errors/mapped-application-error";

export interface OperationsQueryServiceContractHarness {
  readonly service: OperationsQueryService;
  readonly expectedConcClosingTms: string;
}

export function runOperationsQueryServiceContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<OperationsQueryServiceContractHarness>
    | OperationsQueryServiceContractHarness,
): void {
  describe(`Contrato OperationsQueryService (${adapterName})`, () => {
    it("informa turnos cerrados y resumen operativo con espesadores ESP-CONC-01 y ESP-REL-01", async () => {
      const { service, expectedConcClosingTms } = await createHarness();
      const range = getDemoProductionPeriodRange();

      expect(await service.areAllShiftsClosed(range)).toBe(true);

      const summary = await service.getPeriodOperationalSummary(
        range,
        MES_DEMO_SCENARIO.circuit.code,
      );
      expect(summary).not.toBeNull();
      expect(summary?.allShiftsClosed).toBe(true);
      expect(summary?.reagents.length).toBeGreaterThanOrEqual(1);
      expect(summary?.tailingsAssays.find((t) => t.elementSymbol === "Cu")?.weightedGrade).toBe(
        "0.2500",
      );

      const espConc = summary?.thickenerClosingReadings.find((v) => v.vesselCode === "ESP-CONC-01");
      const espRel = summary?.thickenerClosingReadings.find((v) => v.vesselCode === "ESP-REL-01");
      expect(espConc?.includeInDeltaI).toBe(true);
      expect(espConc?.closingTms).toBe(expectedConcClosingTms);
      expect(espRel?.includeInDeltaI).toBe(false);

      expect(await service.getPeriodOperationalSummary(range, "CIR-INEXISTENTE")).toBeNull();
    });

    it("lista los lotes de concentrado del período (50.6000 TMS, PENDIENTE_CERTIFICACION) y saldo de almacén", async () => {
      const { service } = await createHarness();
      const range = getDemoProductionPeriodRange();

      const lots = await service.getProductionLotsByPeriod(range);
      expect(lots).toHaveLength(2);
      expect(toDecimalString(sum(lots.map((l) => l.officialTms)), 4)).toBe("50.6000");

      const pending = await service.getPendingCertificationLots();
      expect(pending).toHaveLength(2);
      expect(pending.every((l) => l.commercialStatus === "PENDIENTE_CERTIFICACION")).toBe(true);

      const wh = await service.getWarehouseBalance(MES_DEMO_SCENARIO.warehouse.code);
      expect(wh).not.toBeNull();
      expect(wh?.balanceTms).toBe("50.6000");
      expect(isDecimalString(wh?.maxCapacityTms)).toBe(true);
      expect(await service.getWarehouseBalance("ALM-NO-EXISTE")).toBeNull();
    });

    it("rechaza PeriodRange inválido con MappedApplicationError VALIDATION_ERROR", async () => {
      const { service } = await createHarness();
      const invalidRange = {
        start: new Date("2026-12-21T10:00:00.000Z"),
        end: new Date("2026-12-21T10:00:00.000Z"),
      };

      await expect(service.areAllShiftsClosed(invalidRange)).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
      await expect(service.getProductionLotsByPeriod(invalidRange)).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
    });
  });
}
