/** El dibujo conserva la escala y distingue la cama dentro y por encima del cono. */
import { describe, expect, it } from "vitest";

import { toThickenerShape } from "@/app/(authenticated)/balance/holdup/_lib/thickener-shape";
import { toDecimalString as d } from "@/shared/decimal/decimal";

// Diámetro 12 m en 240 unidades: 20 unidades por metro.
const geometry = { diameterM: d("12"), cylinderHeightM: d("3.2"), coneHeightM: d("1.8"), maxBedHeightM: d("2.5") };

describe("toThickenerShape", () => {
  it("cama dentro del cono: triángulo más estrecho que el equipo", () => {
    const shape = toThickenerShape(geometry, d("0.9"));

    expect(shape.bed).toBe("136.00,116.00 196.00,98.00 76.00,98.00");
    expect(shape.maxY).toBe("66.00");
    expect(shape.bedLabel).toBe("nivel 0,9 m");
    expect(shape.maxLabel).toBe("máx 2,5 m");
  });

  it("cama por encima del cono: ocupa todo el diámetro", () => {
    expect(toThickenerShape(geometry, d("2")).bed).toBe("136.00,116.00 256.00,80.00 256.00,76.00 16.00,76.00 16.00,80.00");
  });
});
