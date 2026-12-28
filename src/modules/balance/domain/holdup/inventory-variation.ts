/**
 * Variación de inventario en tránsito (ΔI) entre dos cortes consecutivos.
 *
 * Trazabilidad: RF-025.11; I-04, I-05; especificación RF-025 §5 (paso 4) y propuesta técnica §3.
 * Quien invoca garantiza que la apertura es el certificado del día inmediatamente anterior.
 */
import { isZero, sub, sum, type DecimalString } from "@/shared/decimal/decimal";

import type { FineMetalUnit } from "./fine-metal";

export interface MetalInventory {
  readonly elementSymbol: string;
  readonly amount: DecimalString;
  readonly unit: FineMetalUnit;
}

export interface VesselInventory {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly dryMassTms: DecimalString;
  readonly metals: ReadonlyArray<MetalInventory>;
}

export interface MetalVariation {
  readonly elementSymbol: string;
  readonly unit: FineMetalUnit;
  /** `null` cuando falta la ley de un espesador con masa. */
  readonly delta: DecimalString | null;
}

export interface VesselVariation {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly deltaTms: DecimalString;
  readonly deltaMetals: ReadonlyArray<MetalVariation>;
}

export type InventoryVariation =
  | {
      readonly available: false;
      readonly reason: "NO_OPENING" | "VESSEL_MISMATCH";
      /** Equipos presentes en un solo corte. */
      readonly vesselCodes: ReadonlyArray<string>;
    }
  | {
      readonly available: true;
      readonly vessels: ReadonlyArray<VesselVariation>;
      readonly totalDeltaTms: DecimalString;
      readonly totalDeltaMetals: ReadonlyArray<MetalVariation>;
    };

type Cut = ReadonlyArray<VesselInventory>;

function codesMissingIn(source: Cut, other: Cut): string[] {
  const otherIds = new Set(other.map((vessel) => vessel.vesselId));
  return source.filter((vessel) => !otherIds.has(vessel.vesselId)).map((vessel) => vessel.vesselCode);
}

function collectMetalUnits(vessels: Cut): Map<string, FineMetalUnit> {
  const units = new Map<string, FineMetalUnit>();
  for (const metal of vessels.flatMap((vessel) => vessel.metals)) {
    const known = units.get(metal.elementSymbol);
    if (known !== undefined && known !== metal.unit) {
      throw new RangeError(`Unidades incompatibles para ${metal.elementSymbol}: ${known} y ${metal.unit}`);
    }
    units.set(metal.elementSymbol, metal.unit);
  }
  return units;
}

/** Un espesador vacío contiene cero metal; uno con masa y sin ley es desconocido (I-05). */
function metalAmount(vessel: VesselInventory, elementSymbol: string): DecimalString | null {
  const metal = vessel.metals.find((item) => item.elementSymbol === elementSymbol);
  if (metal !== undefined) {
    return metal.amount;
  }
  return isZero(vessel.dryMassTms) ? vessel.dryMassTms : null;
}

function compareVessel(
  closing: VesselInventory,
  opening: VesselInventory,
  units: ReadonlyMap<string, FineMetalUnit>,
): VesselVariation {
  const deltaMetals = [...units].map(([elementSymbol, unit]) => {
    const final = metalAmount(closing, elementSymbol);
    const initial = metalAmount(opening, elementSymbol);
    const delta = final === null || initial === null ? null : sub(final, initial);
    return Object.freeze({ elementSymbol, unit, delta });
  });
  return Object.freeze({
    vesselId: closing.vesselId,
    vesselCode: closing.vesselCode,
    deltaTms: sub(closing.dryMassTms, opening.dryMassTms),
    deltaMetals: Object.freeze(deltaMetals),
  });
}

function totalMetal(
  vessels: ReadonlyArray<VesselVariation>,
  elementSymbol: string,
  unit: FineMetalUnit,
): MetalVariation {
  const deltas = vessels.flatMap((vessel) =>
    vessel.deltaMetals.filter((metal) => metal.elementSymbol === elementSymbol).map((metal) => metal.delta),
  );
  const known = deltas.filter((delta) => delta !== null);
  const delta = known.length === deltas.length ? sum(known) : null;
  return Object.freeze({ elementSymbol, unit, delta });
}

export function calculateInventoryVariation(closing: Cut, opening: Cut | null): InventoryVariation {
  if (opening === null) {
    return Object.freeze({ available: false, reason: "NO_OPENING", vesselCodes: Object.freeze([]) });
  }

  const unmatched = [...codesMissingIn(closing, opening), ...codesMissingIn(opening, closing)];
  if (unmatched.length > 0) {
    return Object.freeze({
      available: false,
      reason: "VESSEL_MISMATCH",
      vesselCodes: Object.freeze(unmatched),
    });
  }

  const units = collectMetalUnits([...closing, ...opening]);
  const openingById = new Map(opening.map((vessel) => [vessel.vesselId, vessel]));
  const vessels = closing.flatMap((vessel) => {
    const initial = openingById.get(vessel.vesselId);
    return initial === undefined ? [] : [compareVessel(vessel, initial, units)];
  });

  return Object.freeze({
    available: true,
    vessels: Object.freeze(vessels),
    totalDeltaTms: sum(vessels.map((vessel) => vessel.deltaTms)),
    totalDeltaMetals: Object.freeze([...units].map(([symbol, unit]) => totalMetal(vessels, symbol, unit))),
  });
}
