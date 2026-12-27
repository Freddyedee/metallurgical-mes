/** Resultados calculados, ya formateados, para mostrar en la vista previa y en el detalle. */
import type { HoldupDetail, HoldupPreview } from "@/modules/balance/application/dto/holdup/holdup-dto";
import type { InventoryVariation } from "@/modules/balance/domain/holdup/inventory-variation";
import { toDecimalString } from "@/shared/decimal/decimal";

import { formatDecimal } from "./number-format";
import { toThickenerShape, type ThickenerShape } from "./thickener-shape";

export interface ResultView {
  readonly totalTms: string;
  readonly vessels: ReadonlyArray<{
    readonly vesselCode: string;
    readonly volume: string;
    readonly dryMass: string;
    readonly metals: ReadonlyArray<string>;
    readonly shape: ThickenerShape;
  }>;
  readonly variation: { readonly tms: string; readonly metals: ReadonlyArray<string> };
}

const fixed = (value: string) => formatDecimal(toDecimalString(value, 4));
const signed = (value: string) => (value.startsWith("-") || /^[0.]+$/.test(value) ? fixed(value) : `+${fixed(value)}`);

function toVariation(variation: InventoryVariation): ResultView["variation"] {
  if (!variation.available) {
    const reason =
      variation.reason === "NO_OPENING"
        ? "No disponible: no hay certificado del día anterior"
        : `No disponible: los espesadores no coinciden (${variation.vesselCodes.join(", ")})`;
    return { tms: reason, metals: [] };
  }
  return {
    tms: `${signed(variation.totalDeltaTms)} TMS`,
    metals: variation.totalDeltaMetals.map(({ elementSymbol, delta, unit }) =>
      delta === null ? `${elementSymbol}: no disponible` : `${elementSymbol}: ${signed(delta)} ${unit}`,
    ),
  };
}

export function toResultView(
  source: Pick<HoldupPreview, "vessels" | "metalsByVessel" | "variation"> | HoldupDetail,
  totalDryMassTms: string,
): ResultView {
  const vessels = "certificate" in source ? source.certificate.vessels : source.vessels;
  return {
    totalTms: fixed(totalDryMassTms),
    vessels: vessels.map((vessel) => ({
      vesselCode: vessel.vesselCode,
      volume: fixed(vessel.volumeM3),
      dryMass: fixed(vessel.dryMassTms),
      shape: toThickenerShape(vessel.geometry, vessel.reading.bedHeightM),
      metals: (source.metalsByVessel.find((item) => item.vesselId === vessel.vesselId)?.metals ?? []).map(
        (metal) => `${metal.elementSymbol}: ${fixed(metal.amount)} ${metal.unit}`,
      ),
    })),
    variation: toVariation(source.variation),
  };
}
