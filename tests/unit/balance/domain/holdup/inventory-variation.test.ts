/** Variación de inventario ΔI. Criterio: CA-08; I-04. */
import { describe, expect, it } from "vitest";

import {
  calculateInventoryVariation,
  type InventoryVariation,
  type VesselInventory,
} from "@/modules/balance/domain/holdup/inventory-variation";

import { d } from "./fixtures";

function inventory(tms: string, copperT: string | null, vesselId = "vessel-1"): VesselInventory {
  return {
    vesselId,
    vesselCode: `CODE-${vesselId}`,
    dryMassTms: d(tms),
    metals: copperT === null ? [] : [{ elementSymbol: "Cu", amount: d(copperT), unit: "t" }],
  };
}

function available(result: InventoryVariation) {
  if (!result.available) {
    throw new Error(`Se esperaba ΔI disponible: ${result.reason}`);
  }
  return result;
}

describe("CA-08 — ΔI de masa y metal", () => {
  it.each([
    ["50", "12.5", "10", "2.5"],
    ["40", "10", "0", "0"],
    ["30", "7.5", "-10", "-2.5"],
  ])("apertura 40 y cierre %s TMS", (tms, copper, deltaTms, deltaCopper) => {
    const result = available(
      calculateInventoryVariation([inventory(tms, copper)], [inventory("40", "10")]),
    );

    expect(result.totalDeltaTms).toBe(deltaTms);
    expect(result.totalDeltaMetals).toEqual([{ elementSymbol: "Cu", unit: "t", delta: deltaCopper }]);
  });

  it("I-04: sin apertura no está disponible, nunca es cero", () => {
    expect(calculateInventoryVariation([inventory("50", "12.5")], null)).toEqual({
      available: false,
      reason: "NO_OPENING",
      vesselCodes: [],
    });
  });

  it("suma varios espesadores y conserva el detalle", () => {
    const result = available(
      calculateInventoryVariation(
        [inventory("50", "12.5", "a"), inventory("15", "3", "b")],
        [inventory("20", "4", "b"), inventory("40", "10", "a")],
      ),
    );

    expect(result.vessels.map((item) => [item.vesselId, item.deltaTms])).toEqual([
      ["a", "10"],
      ["b", "-5"],
    ]);
    expect(result.totalDeltaTms).toBe("5");
    expect(result.totalDeltaMetals[0].delta).toBe("1.5");
  });

  it("identifica los equipos presentes en un solo corte", () => {
    const result = calculateInventoryVariation(
      [inventory("50", "12.5", "a"), inventory("5", "1", "nuevo")],
      [inventory("40", "10", "a"), inventory("5", "1", "retirado")],
    );

    expect(result).toEqual({
      available: false,
      reason: "VESSEL_MISMATCH",
      vesselCodes: ["CODE-nuevo", "CODE-retirado"],
    });
  });

  it("refleja la descarga total aunque el espesador vacío no tenga ley", () => {
    const result = available(calculateInventoryVariation([inventory("0", null)], [inventory("40", "10")]));

    expect(result.totalDeltaTms).toBe("-40");
    expect(result.totalDeltaMetals[0].delta).toBe("-10");
  });

  it("no inventa la variación de un metal sin ley cuando hay masa", () => {
    const result = available(calculateInventoryVariation([inventory("50", null)], [inventory("40", "10")]));

    expect(result.totalDeltaTms).toBe("10");
    expect(result.totalDeltaMetals).toEqual([{ elementSymbol: "Cu", unit: "t", delta: null }]);
  });

  it("rechaza comparar un mismo metal en unidades distintas", () => {
    const closing: VesselInventory = {
      ...inventory("50", null),
      metals: [{ elementSymbol: "Cu", amount: d("1"), unit: "kg" }],
    };

    expect(() => calculateInventoryVariation([closing], [inventory("40", "10")])).toThrow(RangeError);
  });
});
