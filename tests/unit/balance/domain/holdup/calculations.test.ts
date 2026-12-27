/**
 * Cálculos de RF-025: volumen, masa seca y metal fino.
 * Criterios: CA-05, CA-07; RQ-01. Los valores esperados se obtuvieron fuera del
 * código productivo, con aritmética decimal de 60 dígitos.
 */
import { describe, expect, it } from "vitest";

import { calculateBedVolume } from "@/modules/balance/domain/holdup/bed-volume";
import { calculateDryMass, roundDryMass } from "@/modules/balance/domain/holdup/dry-mass";
import { calculateFineMetal } from "@/modules/balance/domain/holdup/fine-metal";
import { toDecimalString } from "@/shared/decimal/decimal";

import { GEOMETRY, d } from "./fixtures";

describe("CA-05 — volumen y masa seca", () => {
  it.each([
    ["0", "0.00000000000000000000", "0.0000"],
    ["1.2", "20.10619298297467672616", "21.0937"],
    ["1.6", "47.65912410779182631386", "50.0000"],
    ["1.8", "67.85840131753953395079", "71.1914"],
    ["1.8001", "67.86971105109245720645", "71.2032"],
    ["2.5", "147.02653618800232356005", "154.2480"],
  ])("con h = %s m coincide con la referencia", (height, volume, tms) => {
    const actualVolume = calculateBedVolume(GEOMETRY, d(height));
    const mass = calculateDryMass({
      volumeM3: actualVolume,
      pulpDensityGPerCm3: d("1.665"),
      solidsPct: d("63.01"),
    });

    expect(toDecimalString(actualVolume, 20)).toBe(volume);
    expect(roundDryMass(mass)).toBe(tms);
  });

  it("RQ-01: no redondea la masa antes de tiempo", () => {
    const mass = calculateDryMass({
      volumeM3: calculateBedVolume(GEOMETRY, d("1.6")),
      pulpDensityGPerCm3: d("1.665"),
      solidsPct: d("63.01"),
    });

    expect(toDecimalString(mass, 12)).toBe("49.999973477032");
  });

  it("con 0 % de sólidos la masa seca es cero", () => {
    const mass = calculateDryMass({
      volumeM3: d("10"),
      pulpDensityGPerCm3: d("1.5"),
      solidsPct: d("0"),
    });

    expect(roundDryMass(mass)).toBe("0.0000");
  });

  it("rechaza una geometría que impediría calcular", () => {
    expect(() => calculateBedVolume({ ...GEOMETRY, coneHeightM: d("0") }, d("1"))).toThrow(RangeError);
    expect(() => calculateBedVolume({ ...GEOMETRY, diameterM: d("-1") }, d("1"))).toThrow(RangeError);
  });
});

describe("CA-07 — metal fino según la unidad oficial", () => {
  it("expresa en toneladas las leyes en %", () => {
    expect(calculateFineMetal({ dryMassTms: d("50"), grade: d("25"), unit: "%" })).toEqual({
      amount: "12.5",
      unit: "t",
    });
  });

  it("expresa en kilogramos las leyes en g/t (RN-05)", () => {
    expect(calculateFineMetal({ dryMassTms: d("50"), grade: d("30"), unit: "g/t" })).toEqual({
      amount: "1.5",
      unit: "kg",
    });
  });
});
