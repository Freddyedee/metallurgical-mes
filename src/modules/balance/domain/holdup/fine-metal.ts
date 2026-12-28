/**
 * Metal fino retenido según la unidad oficial del elemento.
 *
 * Trazabilidad: RF-025.10; RN-05; especificación RF-025 §5 (paso 3).
 * Leyes en % producen toneladas; leyes en g/t producen kilogramos.
 */
import { dec, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

export type MetalGradeUnit = "%" | "g/t";
export type FineMetalUnit = "t" | "kg";

export interface FineMetal {
  readonly amount: DecimalString;
  readonly unit: FineMetalUnit;
}

const CONVERSION: Readonly<Record<MetalGradeUnit, { divisor: number; unit: FineMetalUnit }>> = {
  "%": { divisor: 100, unit: "t" },
  "g/t": { divisor: 1000, unit: "kg" },
};

export function calculateFineMetal(input: {
  readonly dryMassTms: DecimalString;
  readonly grade: DecimalString;
  readonly unit: MetalGradeUnit;
}): FineMetal {
  const { divisor, unit } = CONVERSION[input.unit];
  const amount = dec(input.dryMassTms).times(dec(input.grade)).dividedBy(divisor);
  return Object.freeze({ amount: toDecimalString(amount), unit });
}
