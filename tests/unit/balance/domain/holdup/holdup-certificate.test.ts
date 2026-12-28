/** Contenido calculado del certificado. Criterios: CA-01, CA-04, CA-05, CA-07. */
import { describe, expect, it } from "vitest";

import {
  HoldupValidationError,
  calculateHoldup,
  selectHoldupVessels,
  type HoldupVessel,
  type VesselMeasurement,
} from "@/modules/balance/domain/holdup/holdup-certificate";

import { d, measurement, reading, vessel } from "./fixtures";

function violationsOf(vessels: HoldupVessel[], measurements: VesselMeasurement[]) {
  try {
    calculateHoldup(vessels, measurements);
  } catch (error) {
    if (error instanceof HoldupValidationError) {
      return error.violations.map((item) => [item.vesselCode, item.field]);
    }
    throw error;
  }
  throw new Error("Se esperaba HoldupValidationError");
}

describe("CA-01 — selección de espesadores", () => {
  it("I-06: incluye concentrado de ΔI activo o en mantenimiento", () => {
    const selected = selectHoldupVessels([
      vessel(),
      vessel({ vesselId: "mantenimiento", status: "EN_MANTENIMIENTO" }),
      vessel({ vesselId: "inactivo", status: "INACTIVO" }),
      vessel({ vesselId: "excluido", includeInDeltaI: false }),
      vessel({ vesselId: "relaves", stream: "RELAVES" }),
      vessel({ vesselId: "filtro", stream: "FILTRO" }),
    ]);

    expect(selected.map((item) => item.vesselId)).toEqual(["vessel-1", "mantenimiento"]);
  });

  it("I-06: no permite omitir la medición de un espesador en mantenimiento", () => {
    expect(violationsOf([vessel({ status: "EN_MANTENIMIENTO" })], [])).toEqual([["ESP-CONC-01", "reading"]]);
  });
});

describe("cálculo del certificado", () => {
  it("reproduce el ejemplo resuelto de la especificación", () => {
    const result = calculateHoldup([vessel()], [measurement()]);

    expect(result.totalDryMassTms).toBe("50.0000");
    expect(result.vessels[0].dryMassTms).toBe("50.0000");
    expect(result.vessels[0].metals).toEqual([{ elementSymbol: "Cu", amount: "12.5", unit: "t" }]);
  });

  it("suma la masa de varios espesadores", () => {
    const result = calculateHoldup(
      [vessel(), vessel({ vesselId: "vessel-2", vesselCode: "ESP-CONC-02" })],
      [measurement({ vesselId: "vessel-2" }), measurement()],
    );

    expect(result.vessels.map((item) => item.vesselCode)).toEqual(["ESP-CONC-01", "ESP-CONC-02"]);
    expect(result.totalDryMassTms).toBe("100.0000");
  });

  it("I-03: acepta un espesador vacío sin densidad, sólidos ni ley", () => {
    const empty = reading({ bedHeightM: d("0"), pulpDensityGPerCm3: null, solidsPct: null });
    const result = calculateHoldup([vessel()], [measurement({ reading: empty, grades: [] })]);

    expect(result.totalDryMassTms).toBe("0.0000");
    expect(result.vessels[0].metals).toEqual([]);
  });

  it("devuelve datos que no pueden alterarse después", () => {
    const result = calculateHoldup([vessel()], [measurement()]);

    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.vessels)).toBe(true);
    expect(Object.isFrozen(result.vessels[0].geometry)).toBe(true);
    expect(Object.isFrozen(result.vessels[0].grades[0])).toBe(true);
  });
});

describe("CA-04 — datos incompletos o inválidos", () => {
  it("identifica equipo y campo de una lectura imposible", () => {
    const invalid = measurement({ reading: reading({ bedHeightM: d("2.51") }) });
    expect(violationsOf([vessel()], [invalid])).toEqual([["ESP-CONC-01", "bedHeightM"]]);
  });

  it("identifica el metal cuya ley está fuera de rango", () => {
    const [copper] = measurement().grades;
    const invalid = measurement({ grades: [{ ...copper, grade: d("101") }] });
    expect(violationsOf([vessel()], [invalid])).toEqual([["ESP-CONC-01", "grades.Cu"]]);
  });

  it("exige al menos una ley cuando hay masa", () => {
    expect(violationsOf([vessel()], [measurement({ grades: [] })])).toEqual([["ESP-CONC-01", "grades"]]);
  });

  it("I-07: rechaza leyes en % que suman más de 100", () => {
    const [copper] = measurement().grades;
    const iron = { ...copper, elementSymbol: "Fe", grade: d("75.01") };
    expect(violationsOf([vessel()], [measurement({ grades: [copper, iron] })])).toEqual([
      ["ESP-CONC-01", "grades"],
    ]);
  });

  it("I-07: acepta una suma de 100 % exacto y no suma las leyes en g/t", () => {
    const [copper] = measurement().grades;
    const iron = { ...copper, elementSymbol: "Fe", grade: d("75") };
    const gold = { ...copper, elementSymbol: "Au", unit: "g/t" as const, grade: d("30") };
    const result = calculateHoldup([vessel()], [measurement({ grades: [copper, iron, gold] })]);
    expect(result.vessels[0].metals).toHaveLength(3);
  });

  it("rechaza dos leyes para el mismo metal", () => {
    const [copper] = measurement().grades;
    const invalid = measurement({ grades: [copper, copper] });
    expect(violationsOf([vessel()], [invalid])).toEqual([["ESP-CONC-01", "grades.Cu"]]);
  });

  it("rechaza mediciones ausentes, repetidas o de equipos ajenos", () => {
    expect(violationsOf([vessel()], [])).toEqual([["ESP-CONC-01", "reading"]]);
    expect(violationsOf([vessel()], [measurement(), measurement()])).toEqual([["ESP-CONC-01", "reading"]]);
    expect(violationsOf([vessel()], [measurement(), measurement({ vesselId: "ajeno" })])).toEqual([
      ["ajeno", "vesselId"],
    ]);
  });

  it("rechaza un circuito sin espesadores aplicables", () => {
    expect(violationsOf([vessel({ stream: "RELAVES" })], [])).toEqual([[null, "vessels"]]);
  });
});
