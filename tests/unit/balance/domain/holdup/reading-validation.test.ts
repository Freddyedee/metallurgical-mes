/** Límites físicos de lecturas y leyes. Criterio: CA-04; I-03. */
import { describe, expect, it } from "vitest";

import {
  validateBedReading,
  validateGrade,
  type BedReading,
} from "@/modules/balance/domain/holdup/reading-validation";
import type { DecimalString } from "@/shared/decimal/decimal";

import { GEOMETRY, d, reading } from "./fixtures";

function invalidFields(overrides: Partial<BedReading>): string[] {
  return validateBedReading(GEOMETRY, reading(overrides)).map((violation) => violation.field);
}

describe("CA-04 — lecturas físicamente imposibles", () => {
  it.each<[string, Partial<BedReading>, string]>([
    ["nivel negativo", { bedHeightM: d("-0.01") }, "bedHeightM"],
    ["nivel sobre el máximo", { bedHeightM: d("2.51") }, "bedHeightM"],
    ["sólidos negativos", { solidsPct: d("-1") }, "solidsPct"],
    ["sólidos sobre 100 %", { solidsPct: d("101") }, "solidsPct"],
    ["densidad igual a 1.0", { pulpDensityGPerCm3: d("1.0") }, "pulpDensityGPerCm3"],
    ["densidad ausente con cama", { pulpDensityGPerCm3: null }, "pulpDensityGPerCm3"],
    ["sólidos ausentes con cama", { solidsPct: null }, "solidsPct"],
    ["número mal formado", { bedHeightM: "1,5" as DecimalString }, "bedHeightM"],
  ])("rechaza %s e identifica el campo", (_case, overrides, field) => {
    expect(invalidFields(overrides)).toEqual([field]);
  });

  it("informa todos los campos inválidos a la vez", () => {
    expect(invalidFields({ solidsPct: d("101"), pulpDensityGPerCm3: d("0.9") })).toEqual([
      "pulpDensityGPerCm3",
      "solidsPct",
    ]);
  });

  it("indica el límite aplicado", () => {
    const [violation] = validateBedReading(GEOMETRY, reading({ bedHeightM: d("2.51") }));
    expect(violation.message).toContain("2.5");
  });

  it("no permite superar la altura física aunque el máximo configurado sea mayor", () => {
    const geometry = { ...GEOMETRY, maxBedHeightM: d("9") };
    const violations = validateBedReading(geometry, reading({ bedHeightM: d("5.01") }));
    expect(violations.map((violation) => violation.field)).toEqual(["bedHeightM"]);
  });

  it.each<[string, Partial<BedReading>]>([
    ["el nivel máximo exacto", { bedHeightM: d("2.5") }],
    ["0 % de sólidos", { solidsPct: d("0") }],
    ["100 % de sólidos", { solidsPct: d("100") }],
    ["una densidad apenas mayor que 1.0", { pulpDensityGPerCm3: d("1.0001") }],
  ])("acepta %s", (_case, overrides) => {
    expect(invalidFields(overrides)).toEqual([]);
  });

  it("I-03: con cama vacía no exige densidad ni sólidos", () => {
    expect(invalidFields({ bedHeightM: d("0"), pulpDensityGPerCm3: null, solidsPct: null })).toEqual([]);
  });

  it("con cama vacía rechaza igualmente sólidos fuera de rango si se informan", () => {
    expect(invalidFields({ bedHeightM: d("0"), solidsPct: d("101") })).toEqual(["solidsPct"]);
  });
});

describe("CA-04 — ley dentro del rango del elemento", () => {
  const range = { minGrade: d("0.5"), maxGrade: d("60") };

  it.each(["0.5", "25", "60"])("acepta %s", (grade) => {
    expect(validateGrade({ grade: d(grade), ...range })).toEqual([]);
  });

  it.each(["-1", "0.49", "60.01", "abc"])("rechaza %s", (grade) => {
    const violations = validateGrade({ grade: grade as DecimalString, ...range });
    expect(violations.map((violation) => violation.field)).toEqual(["grade"]);
  });

  it("rechaza una ley negativa aunque el rango configurado la admita", () => {
    expect(validateGrade({ grade: d("-1"), minGrade: d("-5"), maxGrade: d("5") })).toHaveLength(1);
  });
});

describe("P-2 — precisión de las entradas (igual a la que se conserva)", () => {
  it("rechaza lecturas con más de 4 decimales", () => {
    expect(
      invalidFields({
        bedHeightM: d("1.60001"),
        pulpDensityGPerCm3: d("1.66501"),
        solidsPct: d("63.01001"),
      }),
    ).toEqual(["bedHeightM", "pulpDensityGPerCm3", "solidsPct"]);
  });

  it("acepta 4 decimales y ceros finales", () => {
    expect(invalidFields({ bedHeightM: d("1.6001"), solidsPct: d("63.01000000") })).toEqual([]);
  });

  it("rechaza leyes con más de 6 decimales y acepta 6", () => {
    const range = { minGrade: d("0"), maxGrade: d("100") };
    expect(validateGrade({ grade: d("25.000001"), ...range })).toEqual([]);
    expect(validateGrade({ grade: d("25.0000001"), ...range })).toHaveLength(1);
  });
});
