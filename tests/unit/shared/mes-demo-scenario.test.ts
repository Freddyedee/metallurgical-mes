/**
 * Verificación matemática e invariantes del escenario único del Anexo A (WP-0.6).
 */
import { describe, expect, it } from "vitest";
import {
  add,
  compare,
  dec,
  div,
  isDecimalString,
  mul,
  sub,
  sum,
  toDecimalString,
  weightedAverage,
} from "@/shared/decimal/decimal";
import {
  MES_DEMO_SCENARIO,
  getDemoProductionPeriodRange,
} from "@/shared/demo-scenario/mes-demo-scenario";

function metalContentTonnes(tms: string, gradePct: string): string {
  return toDecimalString(div(mul(tms, gradePct), "100"), 4);
}

describe("MES_DEMO_SCENARIO — Anexo A (CIR-FLOT-01, Casos A y B)", () => {
  it("expone el escenario profundamente congelado y rango temporal válido", () => {
    expect(Object.isFrozen(MES_DEMO_SCENARIO)).toBe(true);
    expect(Object.isFrozen(MES_DEMO_SCENARIO.cases)).toBe(true);
    expect(Object.isFrozen(MES_DEMO_SCENARIO.cases.A)).toBe(true);
    expect(Object.isFrozen(MES_DEMO_SCENARIO.cases.A.stockpiles)).toBe(true);
    expect(Object.isFrozen(MES_DEMO_SCENARIO.concentrateLots)).toBe(true);

    const r1 = getDemoProductionPeriodRange();
    const r2 = getDemoProductionPeriodRange();
    expect(r1).not.toBe(r2);
    expect(r1.start.toISOString()).toBe("2026-12-20T10:00:00.000Z");
    expect(r1.end.toISOString()).toBe("2026-12-21T10:00:00.000Z");
  });

  it("tipa todas las cantidades físicas y lotes de concentrado como DecimalString (sin number)", () => {
    const lots = MES_DEMO_SCENARIO.concentrateLots;
    expect(lots).toHaveLength(2);
    expect(lots.every((lot) => lot.initialStatus === "PENDIENTE_CERTIFICACION")).toBe(true);

    for (const lot of lots) {
      expect(isDecimalString(lot.tmh)).toBe(true);
      expect(isDecimalString(lot.provisionalHumidityPct)).toBe(true);
      expect(isDecimalString(lot.tms)).toBe(true);
      expect(isDecimalString(lot.cuGradePct)).toBe(true);

      const expectedTms = toDecimalString(
        dec(lot.tmh).times(dec("1").minus(dec(lot.provisionalHumidityPct).dividedBy("100"))),
        4,
      );
      expect(lot.tms).toBe(expectedTms);
    }

    expect(toDecimalString(sum(lots.map((l) => l.tms)), 4)).toBe("50.6000");

    const espConc = MES_DEMO_SCENARIO.thickeners.find((t) => t.vesselCode === "ESP-CONC-01");
    const espRel = MES_DEMO_SCENARIO.thickeners.find((t) => t.vesselCode === "ESP-REL-01");
    expect(espConc?.includeInDeltaI).toBe(true);
    expect(espRel?.includeInDeltaI).toBe(false);
  });

  it.each(["A", "B"] as const)(
    "satisface conservación de masa, conservación de metal, promedio ponderado y jerarquía c > f > t >= 0 en Caso %s",
    (caseId) => {
      const scenario = MES_DEMO_SCENARIO.cases[caseId];

      // 1. Alimentación y ley ponderada por TMS de SP-FLOT-01 (700) y SP-FLOT-02 (300).
      const totalFeed = toDecimalString(sum(scenario.stockpiles.map((s) => s.feedTms)), 4);
      expect(totalFeed).toBe(scenario.feedTms);
      expect(scenario.feedTms).toBe("1000.0000");

      const weightedHeadGrade = weightedAverage(
        scenario.stockpiles.map((s) => ({ weight: s.feedTms, value: s.cuGradePct })),
        4,
      );
      expect(weightedHeadGrade).toBe(scenario.headGradeCuPct);

      // 2. WIP ΔI únicamente con espesadores includeInDeltaI=true (ESP-CONC-01).
      const deltaIIncluded = toDecimalString(
        sum(
          scenario.wip
            .filter((v) => v.includeInDeltaI)
            .map((v) => sub(v.closingTms, v.openingTms)),
        ),
        4,
      );
      expect(deltaIIncluded).toBe(scenario.deltaITms);

      // 3. Conservación de masa: F = C + T + ΔI.
      const massOut = toDecimalString(
        add(add(scenario.concentrateTms, scenario.tailingsTms), scenario.deltaITms),
        4,
      );
      expect(massOut).toBe(scenario.feedTms);

      // 4. Conservación de metal fino (t Cu).
      const metalF = metalContentTonnes(scenario.feedTms, scenario.headGradeCuPct);
      const metalC = metalContentTonnes(scenario.concentrateTms, scenario.concentrateGradeCuPct);
      const metalDeltaI = metalContentTonnes(scenario.deltaITms, scenario.deltaIGradeCuPct);
      const metalT = metalContentTonnes(scenario.tailingsTms, scenario.tailingsGradeCuPct);

      expect(metalF).toBe(scenario.feedMetalCuT);
      expect(metalC).toBe(scenario.concentrateMetalCuT);
      expect(metalDeltaI).toBe(scenario.deltaIMetalCuT);
      expect(metalT).toBe(scenario.tailingsMetalCuT);

      const metalOut = toDecimalString(add(add(metalC, metalDeltaI), metalT), 4);
      expect(metalOut).toBe(metalF);

      // 5. Jerarquía c > f > t >= 0.
      expect(compare(scenario.concentrateGradeCuPct, scenario.headGradeCuPct)).toBe(1);
      expect(compare(scenario.headGradeCuPct, scenario.tailingsGradeCuPct)).toBe(1);
      expect(compare(scenario.tailingsGradeCuPct, "0")).toBeGreaterThanOrEqual(0);

      // 6. C teórico = F * (f - t) / (c - t).
      const cTheoretical = toDecimalString(
        div(
          mul(scenario.feedTms, sub(scenario.headGradeCuPct, scenario.tailingsGradeCuPct)),
          sub(scenario.concentrateGradeCuPct, scenario.tailingsGradeCuPct),
        ),
        4,
      );
      expect(cTheoretical).toBe(scenario.theoreticalConcentrateTms);
    },
  );
});
