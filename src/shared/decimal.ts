import Decimal from "decimal.js";

// Precisión suficiente para sistemas lineales 2x2, iteraciones WLS y liquidaciones USD
// sin redondeos intermedios prematuros (RNF-05).
Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type DecimalInput = Decimal | string | number;
export type DecimalString = string;

export const ZERO = new Decimal(0);
export const ONE = new Decimal(1);
export const HUNDRED = new Decimal(100);
export const THOUSAND = new Decimal(1000);

export function toDecimal(value: DecimalInput): Decimal {
  if (value instanceof Decimal) {
    if (!value.isFinite()) {
      throw new RangeError("Decimal value must be finite.");
    }
    return value;
  }

  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new RangeError("Numeric input must be finite.");
  }

  if (typeof value === "string" && value.trim().length === 0) {
    throw new RangeError("Decimal string input cannot be empty.");
  }

  const parsed = new Decimal(value);
  if (!parsed.isFinite()) {
    throw new RangeError("Parsed decimal value must be finite.");
  }
  return parsed;
}

export function isValidDecimalString(value: unknown): value is DecimalString {
  if (typeof value !== "string" || value.trim().length === 0) {
    return false;
  }
  try {
    return new Decimal(value.trim()).isFinite();
  } catch {
    return false;
  }
}

export function formatDecimal(value: DecimalInput, decimalPlaces: number): DecimalString {
  return toDecimal(value).toDecimalPlaces(decimalPlaces, Decimal.ROUND_HALF_UP).toFixed(decimalPlaces);
}

/**
 * RN-04: Conversión obligatoria a base seca (TMS = TMH * (1 - %Humedad / 100)).
 */
export function calculateDryTonnage(
  wetTonnage: DecimalInput,
  moisturePct: DecimalInput,
  decimalPlaces = 2,
): Decimal {
  const tmh = toDecimal(wetTonnage);
  const moisture = toDecimal(moisturePct);
  if (tmh.isNegative()) {
    throw new RangeError("Wet tonnage (TMH) cannot be negative.");
  }
  if (moisture.isNegative() || moisture.gte(HUNDRED)) {
    throw new RangeError("Moisture percentage must be within [0, 100).");
  }
  return tmh
    .mul(ONE.minus(moisture.div(HUNDRED)))
    .toDecimalPlaces(decimalPlaces, Decimal.ROUND_HALF_UP);
}

/**
 * RN-05: Contenido metálico fino a partir de TMS y ley en su unidad oficial.
 * - `%`   -> toneladas métricas finas (TMS * ley / 100)
 * - `g/t` -> kilogramos finos (TMS * ley / 1000)
 * - `ppm` -> kilogramos (equivalente numérico a g/t: TMS * ley / 1000)
 */
export function calculateFineMetalContent(
  dryTonnageTms: DecimalInput,
  grade: DecimalInput,
  unit: "%" | "g/t" | "ppm",
): Decimal {
  const tms = toDecimal(dryTonnageTms);
  const g = toDecimal(grade);
  if (tms.isNegative() || g.isNegative()) {
    throw new RangeError("Dry tonnage and grade cannot be negative.");
  }
  const divisor = unit === "%" ? HUNDRED : THOUSAND;
  return tms.mul(g).div(divisor);
}

/**
 * Promedio ponderado estricto por masa seca (TMS). Nunca promedio aritmético simple.
 */
export function calculateMassWeightedAverage(
  items: ReadonlyArray<{ readonly massTms: DecimalInput; readonly value: DecimalInput }>,
): Decimal {
  let totalMass = ZERO;
  let weightedSum = ZERO;

  for (const item of items) {
    const mass = toDecimal(item.massTms);
    if (mass.isNegative()) {
      throw new RangeError("Mass in weighted average cannot be negative.");
    }
    totalMass = totalMass.plus(mass);
    weightedSum = weightedSum.plus(mass.mul(toDecimal(item.value)));
  }

  if (totalMass.isZero()) {
    return ZERO;
  }

  return weightedSum.div(totalMass);
}

export { Decimal };