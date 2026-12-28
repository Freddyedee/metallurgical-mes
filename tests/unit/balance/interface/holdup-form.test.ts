/** Formato numérico (D5-1) y lectura del formulario (D5-2). */
import { describe, expect, it } from "vitest";

import {
  formatDecimal,
  parseGrade,
  parseReading,
} from "@/app/(authenticated)/balance/holdup/_lib/number-format";
import { parseHoldupForm } from "@/app/(authenticated)/balance/holdup/_lib/parse-holdup-form";

describe("D5-1 — coma decimal y punto de miles", () => {
  it("convierte lecturas y leyes al formato interno", () => {
    expect(parseReading(" 1,6660 ")).toEqual({ ok: true, value: "1.666" });
    expect(parseReading("")).toEqual({ ok: true, value: null });
    expect(parseGrade("1.500,25")).toEqual({ ok: true, value: "1500.25" });
    expect(parseGrade("25,5")).toEqual({ ok: true, value: "25.5" });
  });

  it("rechaza el punto en una lectura con un mensaje claro", () => {
    expect(parseReading("1.665")).toEqual({ ok: false, message: "Use coma para decimales" });
  });

  it.each(["1.5", "15.00", "1,2,3", "abc", "1e3"])("rechaza la ley %s", (value) => {
    expect(parseGrade(value).ok).toBe(false);
  });

  it("muestra con el mismo formato", () => {
    expect(formatDecimal("1234567.5000")).toBe("1.234.567,5000");
    expect(formatDecimal("-10")).toBe("-10");
  });
});

function form(overrides: Record<string, string> = {}): FormData {
  const data = new FormData();
  const fields = {
    circuitId: "c-1",
    productionDate: "2026-12-20",
    vessel: "v-1",
    "code.v-1": "ESP-CONC-01",
    "bed.v-1": "1,6",
    "density.v-1": "1,665",
    "solids.v-1": "63,01",
    "grade.v-1.Cu": "25",
    "source.v-1.Cu": "ENSAYO_UNDERFLOW",
    "ref.v-1.Cu": "LAB-7",
    "grade.v-1.Au": "",
    ...overrides,
  };
  for (const [name, value] of Object.entries(fields)) {
    data.append(name, value);
  }
  data.append("element", "Cu");
  data.append("element", "Au");
  return data;
}

describe("lectura del formulario", () => {
  it("D5-2: solo registra los metales con ley", () => {
    const parsed = parseHoldupForm(form());

    expect(parsed.ok && parsed.input.vessels[0]).toEqual({
      vesselId: "v-1",
      bedHeightM: "1.6",
      pulpDensityGPerCm3: "1.665",
      solidsPct: "63.01",
      grades: [{ elementSymbol: "Cu", grade: "25", source: "ENSAYO_UNDERFLOW", assayReference: "LAB-7" }],
    });
  });

  it("identifica el equipo y el campo de cada error", () => {
    const parsed = parseHoldupForm(form({ "bed.v-1": "", "density.v-1": "1.665", "grade.v-1.Au": "1.5" }));

    expect(parsed.ok).toBe(false);
    expect(!parsed.ok && Object.keys(parsed.fieldErrors).sort()).toEqual([
      "ESP-CONC-01.bedHeightM",
      "ESP-CONC-01.grades.Au",
      "ESP-CONC-01.pulpDensityGPerCm3",
    ]);
  });
});
