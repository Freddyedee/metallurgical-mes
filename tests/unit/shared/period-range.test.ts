import { describe, expect, it } from "vitest";
import {
  assertValidPeriodRange,
  isInstantInPeriodRange,
  type PeriodRange,
} from "@/shared/time/period-range";

describe("shared/time/period-range ([start, end))", () => {
  const range: PeriodRange = {
    start: new Date("2026-12-20T10:00:00.000Z"),
    end: new Date("2026-12-21T10:00:00.000Z"),
  };

  it("acepta rangos válidos con start < end", () => {
    expect(() => assertValidPeriodRange(range)).not.toThrow();
  });

  it("incluye start e instantes interiores y excluye estrictamente end", () => {
    expect(isInstantInPeriodRange(new Date("2026-12-20T10:00:00.000Z"), range)).toBe(true);
    expect(isInstantInPeriodRange(new Date("2026-12-20T22:00:00.000Z"), range)).toBe(true);
    expect(isInstantInPeriodRange(new Date("2026-12-21T09:59:59.999Z"), range)).toBe(true);

    expect(isInstantInPeriodRange(new Date("2026-12-21T10:00:00.000Z"), range)).toBe(false);
    expect(isInstantInPeriodRange(new Date("2026-12-20T09:59:59.999Z"), range)).toBe(false);
    expect(isInstantInPeriodRange(new Date("2026-12-22T10:00:00.000Z"), range)).toBe(false);
  });

  it("rechaza start === end y start > end", () => {
    const equalRange: PeriodRange = {
      start: new Date("2026-12-20T10:00:00.000Z"),
      end: new Date("2026-12-20T10:00:00.000Z"),
    };
    const invertedRange: PeriodRange = {
      start: new Date("2026-12-21T10:00:00.000Z"),
      end: new Date("2026-12-20T10:00:00.000Z"),
    };

    expect(() => assertValidPeriodRange(equalRange)).toThrow(RangeError);
    expect(() => assertValidPeriodRange(invertedRange)).toThrow(RangeError);
    expect(() =>
      isInstantInPeriodRange(new Date("2026-12-20T10:00:00.000Z"), equalRange),
    ).toThrow(RangeError);
  });

  it("rechaza Invalid Date en start, end o instant", () => {
    const invalidDate = new Date("not-a-date");

    expect(() => assertValidPeriodRange({ start: invalidDate, end: range.end })).toThrow(RangeError);
    expect(() => assertValidPeriodRange({ start: range.start, end: invalidDate })).toThrow(RangeError);
    expect(() => isInstantInPeriodRange(invalidDate, range)).toThrow(RangeError);
    expect(() => assertValidPeriodRange(null as unknown as PeriodRange)).toThrow(TypeError);
  });
});
