/**
 * Suite contractual reutilizable para `CommercialQueryService` (S4 / RF-026 mensual, RF-032).
 */
import { describe, expect, it } from "vitest";
import type { CommercialQueryService } from "@/modules/commercial/ports/inbound/commercial-query-service";
import { isDecimalString } from "@/shared/decimal/decimal";
import { getDemoProductionPeriodRange } from "@/shared/demo-scenario/mes-demo-scenario";
import { isMappedApplicationError } from "@/shared/errors/mapped-application-error";

export interface CommercialQueryServiceContractHarness {
  readonly service: CommercialQueryService;
  readonly expectedAllCertified: boolean;
  readonly expectedCertifiedCount: number;
}

export function runCommercialQueryServiceContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<CommercialQueryServiceContractHarness>
    | CommercialQueryServiceContractHarness,
): void {
  describe(`Contrato CommercialQueryService (${adapterName})`, () => {
    it("informa estado de certificación de lotes y ensayos certificados en el período", async () => {
      const { service, expectedAllCertified, expectedCertifiedCount } = await createHarness();
      const range = getDemoProductionPeriodRange();

      expect(await service.areAllPeriodConcentrateLotsCertified(range)).toBe(expectedAllCertified);

      const assays = await service.getCertifiedConcentrateAssays(range);
      expect(assays).toHaveLength(expectedCertifiedCount);
      for (const assay of assays) {
        expect(isDecimalString(assay.officialHumidityPct)).toBe(true);
        expect(isDecimalString(assay.officialTms)).toBe(true);
        expect(isDecimalString(assay.certifiedGradePct)).toBe(true);
      }

      const emptyRange = {
        start: new Date("2025-01-01T00:00:00.000Z"),
        end: new Date("2025-01-02T00:00:00.000Z"),
      };
      expect(await service.areAllPeriodConcentrateLotsCertified(emptyRange)).toBe(true);
      expect(await service.getCertifiedConcentrateAssays(emptyRange)).toEqual([]);
    });

    it("rechaza PeriodRange inválido con VALIDATION_ERROR", async () => {
      const { service } = await createHarness();
      const invalidRange = {
        start: new Date("2026-12-22T00:00:00.000Z"),
        end: new Date("2026-12-21T00:00:00.000Z"),
      };

      await expect(service.areAllPeriodConcentrateLotsCertified(invalidRange)).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
      await expect(service.getCertifiedConcentrateAssays(invalidRange)).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
    });
  });
}
