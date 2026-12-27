/**
 * Escenario de referencia (B-05) procesado por el dominio de cubicación.
 * Criterios: CA-05 (masas), CA-08 (ΔI y ΔM). Geometría de `prisma/seed.ts` (ESP-CONC-01).
 */
import { describe, expect, it } from "vitest";

import { calculateInventoryVariation } from "@/modules/balance/domain/holdup/inventory-variation";
import { calculateHoldup } from "@/modules/balance/domain/holdup/holdup-certificate";
import { roundDryMass } from "@/modules/balance/domain/holdup/dry-mass";
import { MES_DEMO_SCENARIO } from "@/shared/demo-scenario/mes-demo-scenario";
import { toDecimalString } from "@/shared/decimal/decimal";

import { GEOMETRY, d } from "./fixtures";

const OPENING_TMS = d("40.0000");

function closingCut(caseId: "A" | "B") {
  const wip = MES_DEMO_SCENARIO.cases[caseId].wip[0];
  const calculated = calculateHoldup(
    [
      {
        vesselId: wip.vesselId,
        vesselCode: wip.vesselCode,
        stream: "CONCENTRADO",
        status: "ACTIVO",
        includeInDeltaI: wip.includeInDeltaI,
        geometry: GEOMETRY,
      },
    ],
    [
      {
        vesselId: wip.vesselId,
        reading: {
          bedHeightM: wip.bedHeightM,
          pulpDensityGPerCm3: wip.pulpDensityGPerCm3,
          solidsPct: wip.underflowSolidsPct,
        },
        grades: [
          {
            elementSymbol: "Cu",
            unit: "%",
            grade: wip.gradeCuPct,
            source: wip.gradeSource,
            minGrade: d("0"),
            maxGrade: d("100"),
          },
        ],
      },
    ],
  );
  return calculated.vessels.map((vessel) => ({
    vesselId: vessel.vesselId,
    vesselCode: vessel.vesselCode,
    dryMassTms: vessel.dryMassTms,
    metals: vessel.metals.map((metal) => ({
      elementSymbol: metal.elementSymbol,
      amount: metal.amount,
      unit: metal.unit,
    })),
  }));
}

describe("CA-05 / B-05 — escenario de referencia con el dominio", () => {
  it.each(["A", "B"] as const)("el caso %s reproduce la TMS declarada en el escenario", (caseId) => {
    const declared = MES_DEMO_SCENARIO.cases[caseId].wip[0].closingTms;
    const [vessel] = closingCut(caseId);

    expect(roundDryMass(vessel.dryMassTms)).toBe(declared);
  });

  it("CA-08: caso A sin variación y caso B con +10 TMS y +2.5 t de Cu sobre 40 TMS", () => {
    const opening = [
      {
        vesselId: "ESP-CONC-01",
        vesselCode: "ESP-CONC-01",
        dryMassTms: OPENING_TMS,
        metals: [{ elementSymbol: "Cu", amount: d("10"), unit: "t" as const }],
      },
    ];

    const caseA = calculateInventoryVariation(closingCut("A"), opening);
    const caseB = calculateInventoryVariation(closingCut("B"), opening);
    if (!caseA.available || !caseB.available) {
      throw new Error("Se esperaba ΔI disponible");
    }

    expect(caseA.totalDeltaTms).toBe("0");
    expect(toDecimalString(caseB.totalDeltaTms, 4)).toBe("10.0000");
    expect(toDecimalString(caseB.totalDeltaMetals[0].delta ?? d("NaN"), 4)).toBe("2.5000");
  });
});
