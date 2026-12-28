/** Filas «antes y después» de una corrección, ya formateadas. */
import type { CorrectionPreview, HoldupPreview } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { compare, sub, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

import { formatDecimal } from "./number-format";

export interface ComparisonRow {
  readonly label: string;
  readonly before: string;
  readonly after: string;
  /** Vacío cuando no cambió; con la diferencia cuando es numérica. */
  readonly change: string;
}

const EMPTY = "—";

function row(label: string, before: DecimalString | null, after: DecimalString | null): ComparisonRow {
  const show = (value: DecimalString | null) => (value === null ? EMPTY : formatDecimal(value));
  let change = "";
  if (before === null || after === null) {
    change = before === after ? "" : "Cambiado";
  } else if (compare(before, after) !== 0) {
    const delta = toDecimalString(sub(after, before), 4);
    change = `Cambiado (${delta.startsWith("-") ? "" : "+"}${formatDecimal(delta)})`;
  }
  return { label, before: show(before), after: show(after), change };
}

const variationTotal = (preview: HoldupPreview) =>
  preview.variation.available ? preview.variation.totalDeltaTms : null;

export function toComparisonRows({ before, after }: CorrectionPreview): ReadonlyArray<ComparisonRow> {
  const rows = after.vessels.flatMap((next) => {
    const previous = before.vessels.find((vessel) => vessel.vesselId === next.vesselId);
    if (previous === undefined) {
      return [];
    }
    const name = (label: string) => `${next.vesselCode} · ${label}`;
    const grades = next.grades.map((grade) => {
      const old = previous.grades.find((item) => item.elementSymbol === grade.elementSymbol);
      return row(name(`Ley ${grade.elementSymbol} (${grade.unit})`), old?.grade ?? null, grade.grade);
    });
    return [
      row(name("Nivel de cama (m)"), previous.reading.bedHeightM, next.reading.bedHeightM),
      row(name("Densidad (g/cm³)"), previous.reading.pulpDensityGPerCm3, next.reading.pulpDensityGPerCm3),
      row(name("Sólidos (%)"), previous.reading.solidsPct, next.reading.solidsPct),
      ...grades,
      row(name("Masa seca (TMS)"), previous.dryMassTms, next.dryMassTms),
    ];
  });
  return [
    ...rows,
    row("Masa seca total (TMS)", before.totalDryMassTms, after.totalDryMassTms),
    row("ΔI (TMS)", variationTotal(before), variationTotal(after)),
  ];
}
