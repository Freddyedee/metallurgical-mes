/** Corte del día de producción según hora y zona de planta (I-01, RF-006). */
import { describe, expect, it } from "vitest";

import {
  isProductionDate,
  productionDayRange,
  shiftProductionDate,
} from "@/modules/balance/domain/holdup/production-day";

describe("día de producción", () => {
  it("va del corte del día al corte del siguiente, en hora de planta", () => {
    const range = productionDayRange("2026-12-20", "06:00", "America/Caracas");

    expect(range.start.toISOString()).toBe("2026-12-20T10:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-12-21T10:00:00.000Z");
  });

  it("respeta el cambio de horario de la zona", () => {
    const range = productionDayRange("2026-03-07", "06:00", "America/New_York");

    expect(range.start.toISOString()).toBe("2026-03-07T11:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-03-08T10:00:00.000Z");
  });

  it("suma días cruzando mes y año", () => {
    expect(shiftProductionDate("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftProductionDate("2026-03-01", -1)).toBe("2026-02-28");
  });

  it.each(["2026-02-30", "20-12-2026", "", "2026-13-01"])("rechaza la fecha %s", (value) => {
    expect(isProductionDate(value)).toBe(false);
  });
});
