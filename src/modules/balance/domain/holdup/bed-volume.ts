/**
 * Volumen de la cama retenida en un espesador: cono parcial o cono + cilindro.
 *
 * Trazabilidad: RF-025.06; SUP-04; especificación RF-025 §5 (paso 1).
 * El resultado no se redondea (RQ-01, D-01).
 */
import { MesDecimal, dec, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

/** 50 dígitos significativos: supera la precisión de 40 de `MesDecimal`. */
const PI = new MesDecimal("3.1415926535897932384626433832795028841971693993751");

export interface ThickenerGeometry {
  readonly diameterM: DecimalString;
  readonly cylinderHeightM: DecimalString;
  readonly coneHeightM: DecimalString;
  readonly maxBedHeightM: DecimalString;
}

function requirePositive(value: DecimalString, field: keyof ThickenerGeometry): MesDecimal {
  const decimal = dec(value);
  if (decimal.lessThanOrEqualTo(0)) {
    throw new RangeError(`Geometría inválida: ${field} debe ser mayor que cero`);
  }
  return decimal;
}

function coneVolume(radius: MesDecimal, height: MesDecimal): MesDecimal {
  return PI.times(radius.pow(2)).times(height).dividedBy(3);
}

/** Precondición: `bedHeightM` ya fue aceptado por `validateBedReading`. */
export function calculateBedVolume(
  geometry: ThickenerGeometry,
  bedHeightM: DecimalString,
): DecimalString {
  const radius = requirePositive(geometry.diameterM, "diameterM").dividedBy(2);
  const coneHeight = requirePositive(geometry.coneHeightM, "coneHeightM");
  const bedHeight = dec(bedHeightM);

  if (bedHeight.lessThanOrEqualTo(coneHeight)) {
    const bedRadius = radius.times(bedHeight).dividedBy(coneHeight);
    return toDecimalString(coneVolume(bedRadius, bedHeight));
  }

  const cylinderVolume = PI.times(radius.pow(2)).times(bedHeight.minus(coneHeight));
  return toDecimalString(coneVolume(radius, coneHeight).plus(cylinderVolume));
}
