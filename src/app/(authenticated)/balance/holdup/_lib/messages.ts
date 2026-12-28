/** Textos de guía y formatos de presentación, en un solo lugar (diseño 5b §3). */
import type { ThickenerGeometry } from "@/modules/balance/domain/holdup/bed-volume";
import { dec, toDecimalString } from "@/shared/decimal/decimal";

import { formatDecimal } from "./number-format";

export const CORRECTION_STEPS = ["Editar", "Comparar", "Motivo y guardar"] as const;
export const NEW_STEPS = ["Elegir corte", "Lecturas", "Calcular", "Certificar"] as const;

/** `AAAA-MM-DD` → `dd/mm/aaaa`. */
export function formatDate(isoDate: string): string {
  return isoDate.split("-").reverse().join("/");
}

/** Mismo límite que valida el dominio: el menor entre el nivel máximo y la altura del equipo. */
export function maxBedLevel(geometry: ThickenerGeometry): string {
  const physical = dec(geometry.coneHeightM).plus(dec(geometry.cylinderHeightM));
  const configured = dec(geometry.maxBedHeightM);
  return formatDecimal(toDecimalString(configured.lessThan(physical) ? configured : physical));
}

export function readingHelp(geometry: ThickenerGeometry) {
  return {
    bedHeightM: `Altura del sólido asentado. De 0 a ${maxBedLevel(geometry)} m. Ejemplo: 1,6`,
    pulpDensityGPerCm3: "Mayor que 1 g/cm³. Ejemplo: 1,665",
    solidsPct: "De 0 a 100 %. Ejemplo: 63,01",
  };
}

export const GLOSSARY =
  "TMS: toneladas métricas secas. ΔI (variación de inventario): masa de hoy menos la del día anterior; " +
  "un valor positivo significa que el espesador acumuló concentrado.";

export const STATUS_LABEL = "Inventario en tránsito cubicado";
