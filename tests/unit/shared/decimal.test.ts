import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  MES_DECIMAL_PRECISION,
  MES_DECIMAL_ROUNDING,
  MesDecimal,
  add,
  compare,
  dec,
  div,
  isDecimalString,
  isNegative,
  isPositive,
  isZero,
  mul,
  sub,
  sum,
  toDecimalString,
  weightedAverage,
  type DecimalString,
} from "@/shared/decimal/decimal";

const d = (value: string): DecimalString => value as DecimalString;

describe("shared/decimal (D-01, P3)", () => {
  it("mantiene un contexto aislado con precisión 40 y ROUND_HALF_UP", () => {
    expect(MES_DECIMAL_PRECISION).toBe(40);
    expect(MES_DECIMAL_ROUNDING).toBe(Decimal.ROUND_HALF_UP);
    expect(MesDecimal.precision).toBe(40);
    expect(MesDecimal.rounding).toBe(Decimal.ROUND_HALF_UP);
  });

  it("evita errores de punto flotante binario (0.1 + 0.2 === 0.3)", () => {
    expect(add("0.1", "0.2")).toBe("0.3");
    expect(sub("0.3", "0.1")).toBe("0.2");
    expect(mul("0.1", "0.2")).toBe("0.02");
    expect(sum(["0.1", "0.2", "0.3"])).toBe("0.6");
    expect(sum([])).toBe("0");
  });

  it("aplica ROUND_HALF_UP al formatear con escala y evita notación exponencial", () => {
    expect(toDecimalString("2.5", 0)).toBe("3");
    expect(toDecimalString("1.5", 0)).toBe("2");
    expect(toDecimalString("1.51505", 4)).toBe("1.5151");
    expect(toDecimalString("-2.5", 0)).toBe("-3");
    expect(toDecimalString("-0")).toBe("0");
    expect(toDecimalString("-0.0001", 2)).toBe("0.00");
    expect(toDecimalString("0.00000001")).toBe("0.00000001");
    expect(isDecimalString(toDecimalString("0.00000001"))).toBe(true);
    expect(() => toDecimalString("1.23", -1)).toThrow(RangeError);
    expect(() => toDecimalString("1.23", 1.5)).toThrow(RangeError);
  });

  it("valida cadenas decimales y rechaza NaN, Infinity, vacíos y formatos inválidos", () => {
    const valid = ["0", "-0", "42", "-42.5", "0.0001", "1000.0000"];
    for (const value of valid) {
      expect(isDecimalString(value)).toBe(true);
      expect(dec(value).isFinite()).toBe(true);
    }

    const invalidStrings = [
      "",
      "   ",
      "NaN",
      "Infinity",
      "-Infinity",
      "1e5",
      "1E-4",
      "0x10",
      "1,000",
      ".5",
      "5.",
      "+5",
      "12.34 ",
      "abc",
    ];
    for (const value of invalidStrings) {
      expect(isDecimalString(value)).toBe(false);
      expect(() => dec(value)).toThrow(RangeError);
    }

    expect(() => dec(Number.NaN)).toThrow(RangeError);
    expect(() => dec(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => dec(Number.NEGATIVE_INFINITY)).toThrow(RangeError);
    expect(() => dec(new MesDecimal(Number.NaN))).toThrow(RangeError);
    expect(() => dec(new Decimal(Number.POSITIVE_INFINITY))).toThrow(RangeError);
    expect(isDecimalString(null)).toBe(false);
    expect(isDecimalString(undefined)).toBe(false);
    expect(isDecimalString(10)).toBe(false);
    expect(() => dec(null as unknown as string)).toThrow(TypeError);
    expect(() => dec(undefined as unknown as string)).toThrow(TypeError);
  });

  it("rechaza división por cero de forma explícita", () => {
    expect(() => div("10", "0")).toThrow(RangeError);
    expect(() => div("10", "0.0000")).toThrow(RangeError);
    expect(div("1", "4")).toBe("0.25");
  });

  it("evalúa compare, isZero, isPositive e isNegative correctamente", () => {
    expect(compare("1.50", "1.5")).toBe(0);
    expect(compare("1.49", "1.5")).toBe(-1);
    expect(compare("1.51", "1.5")).toBe(1);

    expect(isZero("0")).toBe(true);
    expect(isZero("0.0000")).toBe(true);
    expect(isZero("-0")).toBe(true);
    expect(isZero("0.0001")).toBe(false);

    expect(isPositive("0")).toBe(false);
    expect(isPositive("-0.0001")).toBe(false);
    expect(isPositive("0.0001")).toBe(true);

    expect(isNegative("0")).toBe(false);
    expect(isNegative("-0")).toBe(false);
    expect(isNegative("0.0001")).toBe(false);
    expect(isNegative("-0.0001")).toBe(true);
  });

  it("rechaza entradas inválidas en weightedAverage", () => {
    expect(() => weightedAverage([])).toThrow(RangeError);
    expect(() =>
      weightedAverage([
        { weight: d("-1.0000"), value: d("1.5000") },
        { weight: d("10.0000"), value: d("2.0000") },
      ]),
    ).toThrow(RangeError);
    expect(() =>
      weightedAverage([
        { weight: d("0.0000"), value: d("1.5000") },
        { weight: d("0.0000"), value: d("2.0000") },
      ]),
    ).toThrow(RangeError);
  });

  it("calcula el promedio ponderado exacto de las pilas del Anexo A", () => {
    const headGradeCaseA = weightedAverage(
      [
        { weight: d("700.0000"), value: d("1.5000") },
        { weight: d("300.0000"), value: d("1.5500") },
      ],
      4,
    );
    expect(headGradeCaseA).toBe("1.5150");

    const headGradeCaseB = weightedAverage(
      [
        { weight: d("700.0000"), value: d("1.8000") },
        { weight: d("300.0000"), value: d("1.6750") },
      ],
      4,
    );
    expect(headGradeCaseB).toBe("1.7625");
  });

  it("verifica conservación de masa y metal fino de Caso A (ΔI = 0) y Caso B (ΔI = +10) del Anexo A", () => {
    const tmsFromTmh = (tmh: string, moisturePct: string): DecimalString =>
      toDecimalString(dec(tmh).times(dec(sub("100", div(moisturePct, "1")))).dividedBy("100"), 4);
    const fineMetal = (tms: string, gradePct: string): DecimalString =>
      toDecimalString(dec(tms).times(dec(gradePct)).dividedBy("100"), 4);

    // Lotes de concentrado compartidos por Caso A y Caso B
    const lot1Tms = tmsFromTmh("25.0000", "8.0000");
    const lot2Tms = tmsFromTmh("30.0000", "8.0000");
    expect(lot1Tms).toBe("23.0000");
    expect(lot2Tms).toBe("27.6000");

    const concTms = toDecimalString(add(lot1Tms, lot2Tms), 4);
    const concGrade = "25.2500";
    const tailsGrade = "0.2500";
    const feedTms = "1000.0000";

    expect(concTms).toBe("50.6000");
    const concMetal = fineMetal(concTms, concGrade);
    expect(concMetal).toBe("12.7765");

    // Caso A: ΔI = 0
    const feedGradeA = "1.5150";
    const deltaIA = "0.0000";
    const deltaIMetalA = "0.0000";
    const feedMetalA = fineMetal(feedTms, feedGradeA);
    const tailsTmsA = toDecimalString(sub(sub(feedTms, concTms), deltaIA), 4);
    const tailsMetalA = fineMetal(tailsTmsA, tailsGrade);

    expect(feedMetalA).toBe("15.1500");
    expect(tailsTmsA).toBe("949.4000");
    expect(tailsMetalA).toBe("2.3735");
    expect(toDecimalString(sum([concTms, tailsTmsA, deltaIA]), 4)).toBe(feedTms);
    expect(toDecimalString(sum([concMetal, deltaIMetalA, tailsMetalA]), 4)).toBe(feedMetalA);

    const theoreticalConcA = toDecimalString(
      dec(feedTms).times(dec(sub(feedGradeA, tailsGrade))).dividedBy(dec(sub(concGrade, tailsGrade))),
      4,
    );
    expect(theoreticalConcA).toBe("50.6000");

    // Caso B: ΔI = +10 @ 25.0000%
    const feedGradeB = "1.7625";
    const deltaIB = "10.0000";
    const deltaIGradeB = "25.0000";
    const deltaIMetalB = fineMetal(deltaIB, deltaIGradeB);
    const feedMetalB = fineMetal(feedTms, feedGradeB);
    const tailsTmsB = toDecimalString(sub(sub(feedTms, concTms), deltaIB), 4);
    const tailsMetalB = fineMetal(tailsTmsB, tailsGrade);

    expect(deltaIMetalB).toBe("2.5000");
    expect(feedMetalB).toBe("17.6250");
    expect(tailsTmsB).toBe("939.4000");
    expect(tailsMetalB).toBe("2.3485");
    expect(toDecimalString(sum([concTms, tailsTmsB, deltaIB]), 4)).toBe(feedTms);
    expect(toDecimalString(sum([concMetal, deltaIMetalB, tailsMetalB]), 4)).toBe(feedMetalB);

    const theoreticalConcB = toDecimalString(
      dec(feedTms).times(dec(sub(feedGradeB, tailsGrade))).dividedBy(dec(sub(concGrade, tailsGrade))),
      4,
    );
    expect(theoreticalConcB).toBe("60.5000");
  });
});
