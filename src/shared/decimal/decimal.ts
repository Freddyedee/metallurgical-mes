/**
 * Aritmética decimal exacta para el MES (D-01, P3).
 *
 * Módulo puro: sin dependencias de Prisma, Next.js, React ni módulos de negocio.
 * - Contexto aislado de `decimal.js` con precisión 40 y redondeo `ROUND_HALF_UP`.
 * - Toda cantidad física o monetaria cruza fronteras como `DecimalString`.
 */
import Decimal from "decimal.js";

export const MES_DECIMAL_PRECISION = 40;
export const MES_DECIMAL_ROUNDING = Decimal.ROUND_HALF_UP;

export const MesDecimal = Decimal.clone({
  precision: MES_DECIMAL_PRECISION,
  rounding: MES_DECIMAL_ROUNDING,
});

export type MesDecimal = InstanceType<typeof MesDecimal>;

export type DecimalString = string & { readonly __brand: "DecimalString" };

export type DecimalInput = DecimalString | MesDecimal | string | number;

const DECIMAL_STRING_PATTERN = /^-?\d+(?:\.\d+)?$/;
const NEGATIVE_ZERO_PATTERN = /^-0(?:\.0+)?$/;

function normalizeNegativeZero(raw: string): string {
  return NEGATIVE_ZERO_PATTERN.test(raw) ? raw.slice(1) : raw;
}

/**
 * Type guard estricto para cadenas decimales finitas en base 10.
 * Rechaza vacíos, espacios, `NaN`, `Infinity`, notación científica, hex y comas.
 */
export function isDecimalString(value: unknown): value is DecimalString {
  return typeof value === "string" && DECIMAL_STRING_PATTERN.test(value);
}

/**
 * Convierte una entrada válida al contexto aislado `MesDecimal`.
 * Rechaza `NaN`, `Infinity`, cadenas vacías o formatos no decimales.
 */
export function dec(value: DecimalString | string | number | MesDecimal): MesDecimal {
  if (typeof value === "string") {
    if (!DECIMAL_STRING_PATTERN.test(value)) {
      throw new RangeError(`Formato decimal inválido: "${value}"`);
    }
    return new MesDecimal(value);
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new RangeError(`Número decimal no finito: ${String(value)}`);
    }
    return new MesDecimal(value);
  }

  if (Decimal.isDecimal(value)) {
    if (!value.isFinite()) {
      throw new RangeError(`Instancia Decimal no finita: ${value.toString()}`);
    }
    return new MesDecimal(value);
  }

  throw new TypeError(`Tipo no soportado para conversión decimal: ${typeof value}`);
}

/**
 * Serializa un valor decimal finito como `DecimalString` sin notación exponencial.
 * Cuando se indica `scale`, aplica redondeo `ROUND_HALF_UP` al número de decimales indicado.
 */
export function toDecimalString(value: MesDecimal | string | number, scale?: number): DecimalString {
  const decimal = dec(value);

  if (scale !== undefined) {
    if (!Number.isInteger(scale) || scale < 0) {
      throw new RangeError(`La escala decimal debe ser un entero >= 0 (recibido: ${String(scale)})`);
    }
    return normalizeNegativeZero(decimal.toFixed(scale)) as DecimalString;
  }

  return normalizeNegativeZero(decimal.toFixed()) as DecimalString;
}

export function add(a: DecimalInput, b: DecimalInput): DecimalString {
  return toDecimalString(dec(a).plus(dec(b)));
}

export function sub(a: DecimalInput, b: DecimalInput): DecimalString {
  return toDecimalString(dec(a).minus(dec(b)));
}

export function mul(a: DecimalInput, b: DecimalInput): DecimalString {
  return toDecimalString(dec(a).times(dec(b)));
}

export function div(a: DecimalInput, b: DecimalInput): DecimalString {
  const divisor = dec(b);
  if (divisor.isZero()) {
    throw new RangeError("División por cero no permitida en aritmética decimal");
  }
  return toDecimalString(dec(a).dividedBy(divisor));
}

export function sum(values: ReadonlyArray<DecimalInput>): DecimalString {
  let acc = new MesDecimal(0);
  for (const value of values) {
    acc = acc.plus(dec(value));
  }
  return toDecimalString(acc);
}

export function compare(a: DecimalInput, b: DecimalInput): -1 | 0 | 1 {
  const result = dec(a).comparedTo(dec(b));
  if (result < 0) {
    return -1;
  }
  if (result > 0) {
    return 1;
  }
  return 0;
}

export function isZero(value: DecimalInput): boolean {
  return dec(value).isZero();
}

/** Estrictamente mayor que cero (`> 0`). */
export function isPositive(value: DecimalInput): boolean {
  return dec(value).greaterThan(0);
}

/** Estrictamente menor que cero (`< 0`). */
export function isNegative(value: DecimalInput): boolean {
  return dec(value).lessThan(0);
}

/**
 * Promedio ponderado exacto: `sum(weight_i * value_i) / sum(weight_i)`.
 * Rechaza listas vacías, pesos negativos o suma total de pesos `<= 0`.
 */
export function weightedAverage(
  items: ReadonlyArray<{ readonly weight: DecimalString; readonly value: DecimalString }>,
  scale?: number,
): DecimalString {
  if (items.length === 0) {
    throw new RangeError("No se puede calcular el promedio ponderado de una lista vacía");
  }

  let totalWeight = new MesDecimal(0);
  let weightedSum = new MesDecimal(0);

  for (const item of items) {
    const weight = dec(item.weight);
    const value = dec(item.value);

    if (weight.lessThan(0)) {
      throw new RangeError(
        `El peso en promedio ponderado no puede ser negativo: "${item.weight}"`,
      );
    }

    totalWeight = totalWeight.plus(weight);
    weightedSum = weightedSum.plus(weight.times(value));
  }

  if (totalWeight.lessThanOrEqualTo(0)) {
    throw new RangeError(
      "La suma de pesos en promedio ponderado debe ser estrictamente mayor que cero",
    );
  }

  return toDecimalString(weightedSum.dividedBy(totalWeight), scale);
}
