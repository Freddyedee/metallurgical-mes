/**
 * Suite contractual reutilizable para `OperationalConfigReader` (M 0.3 / RF-006 / D-06).
 */
import { describe, expect, it } from "vitest";
import type { OperationalConfigReader } from "@/modules/configuration/ports/inbound/operational-config-reader";
import { isDecimalString } from "@/shared/decimal/decimal";
import { isMappedApplicationError } from "@/shared/errors/mapped-application-error";

export interface OperationalConfigReaderContractHarness {
  readonly reader: OperationalConfigReader;
  readonly revision1EffectiveDate: Date;
  readonly revision2EffectiveDate: Date;
  readonly revision2Number: number;
  readonly beforeAnyRevisionDate: Date;
}

export function runOperationalConfigReaderContractSuite(
  adapterName: string,
  createHarness: () =>
    | Promise<OperationalConfigReaderContractHarness>
    | OperationalConfigReaderContractHarness,
): void {
  describe(`Contrato OperationalConfigReader (${adapterName})`, () => {
    it("resuelve la revisión vigente a la fecha `asOf` sin retroactividad (D-06)", async () => {
      const harness = await createHarness();

      const rev1 = await harness.reader.getOperationalParameters(harness.revision1EffectiveDate);
      expect(rev1.revision).toBe(1);
      expect(rev1.plantTimeZone).toBe("America/Caracas");
      expect(rev1.dailyCutTime).toBe("06:00");
      expect(rev1.bihoraryPeriodMinutes).toBe(120);
      expect(isDecimalString(rev1.unexplainedLossThresholdPct)).toBe(true);
      expect(isDecimalString(rev1.tareTolerancePct)).toBe(true);
      expect(isDecimalString(rev1.gradeDiscrepancyTolerancePct)).toBe(true);
      expect(isDecimalString(rev1.commercialMoistureLimitPct)).toBe(true);
      expect(rev1.shifts.length).toBe(2);
      expect(rev1.impurityThresholds.length).toBeGreaterThanOrEqual(2);
      expect(rev1.instrumentSigmas.length).toBeGreaterThanOrEqual(1);
      expect("plantContingencyMode" in rev1).toBe(false);

      // Una fecha anterior a la revisión 2 sigue devolviendo la revisión 1 (no retroactividad).
      const beforeRev2 = new Date(harness.revision2EffectiveDate.getTime() - 1000);
      const stillRev1 = await harness.reader.getOperationalParameters(beforeRev2);
      expect(stillRev1.revision).toBe(1);

      // En o después de effectiveFrom de la revisión 2 devuelve la revisión 2.
      const atRev2 = await harness.reader.getOperationalParameters(harness.revision2EffectiveDate);
      expect(atRev2.revision).toBe(harness.revision2Number);
      expect("plantContingencyMode" in atRev2).toBe(false);

      // Sin parámetro asOf resuelve la revisión vigente al instante actual.
      const current = await harness.reader.getOperationalParameters();
      expect(current.revision).toBeGreaterThanOrEqual(1);
      expect(current.effectiveFrom).toBeInstanceOf(Date);
    });

    it("lanza MappedApplicationError NOT_FOUND si no existe ninguna revisión vigente para `asOf`", async () => {
      const harness = await createHarness();

      await expect(
        harness.reader.getOperationalParameters(harness.beforeAnyRevisionDate),
      ).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "NOT_FOUND",
      );
    });

    it("lanza MappedApplicationError VALIDATION_ERROR si `asOf` es una fecha inválida", async () => {
      const harness = await createHarness();

      await expect(
        harness.reader.getOperationalParameters(new Date("invalid")),
      ).rejects.toSatisfy(
        (error: unknown) => isMappedApplicationError(error) && error.code === "VALIDATION_ERROR",
      );
    });
  });
}
