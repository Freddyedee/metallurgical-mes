/**
 * Límites físicos de las lecturas de cama y de las leyes.
 *
 * Trazabilidad: RF-025.05; RN-03; I-03, I-07; especificación RF-025 §4.
 * Devuelve todas las infracciones para poder mostrarlas juntas (CU-025, paso 4).
 */
import {
  MesDecimal,
  dec,
  isDecimalString,
  sum,
  toDecimalString,
  type DecimalString,
} from "@/shared/decimal/decimal";

import type { ThickenerGeometry } from "./bed-volume";
import type { MetalGradeUnit } from "./fine-metal";

export interface BedReading {
  readonly bedHeightM: DecimalString;
  /** `null` solo se admite con la cama vacía (I-03). */
  readonly pulpDensityGPerCm3: DecimalString | null;
  /** `null` solo se admite con la cama vacía (I-03). */
  readonly solidsPct: DecimalString | null;
}

export type GradeSource = "ESTIMADA" | "ENSAYO_UNDERFLOW";

/** Ley de un metal valioso, con el rango oficial de RF-004. */
export interface VesselGrade {
  readonly elementSymbol: string;
  readonly unit: MetalGradeUnit;
  readonly grade: DecimalString;
  readonly source: GradeSource;
  readonly minGrade: DecimalString;
  readonly maxGrade: DecimalString;
}

export interface FieldViolation {
  readonly field: string;
  readonly message: string;
}

const NUMBER_REQUIRED = "Debe ser un número decimal válido";

/** P-2: la precisión admitida es la que se conserva, para poder recalcular igual (RN-15). */
const READING_DECIMALS = 4;
const GRADE_DECIMALS = 6;

function precisionViolations(field: string, value: DecimalString | null, max: number): FieldViolation[] {
  const decimal = parse(value);
  return decimal !== null && decimal.decimalPlaces() > max
    ? [violation(field, `Admite como máximo ${max} decimales`)]
    : [];
}

function parse(value: DecimalString | null): MesDecimal | null {
  return isDecimalString(value) ? dec(value) : null;
}

function violation(field: string, message: string): FieldViolation {
  return Object.freeze({ field, message });
}

function checkBedHeight(geometry: ThickenerGeometry, height: MesDecimal | null): FieldViolation[] {
  if (height === null) {
    return [violation("bedHeightM", NUMBER_REQUIRED)];
  }
  const physicalHeight = dec(geometry.coneHeightM).plus(dec(geometry.cylinderHeightM));
  const limit = MesDecimal.min(dec(geometry.maxBedHeightM), physicalHeight);
  if (height.lessThan(0) || height.greaterThan(limit)) {
    return [violation("bedHeightM", `Debe estar entre 0 y ${toDecimalString(limit)} m`)];
  }
  return [];
}

function checkDensity(value: DecimalString | null, hasBed: boolean): FieldViolation[] {
  if (!hasBed) {
    return [];
  }
  const density = parse(value);
  if (density === null) {
    return [violation("pulpDensityGPerCm3", NUMBER_REQUIRED)];
  }
  return density.lessThanOrEqualTo(1)
    ? [violation("pulpDensityGPerCm3", "Debe ser mayor que 1.0 g/cm³ cuando existe cama")]
    : [];
}

function checkSolids(value: DecimalString | null, hasBed: boolean): FieldViolation[] {
  if (value === null && !hasBed) {
    return [];
  }
  const solids = parse(value);
  if (solids === null) {
    return [violation("solidsPct", NUMBER_REQUIRED)];
  }
  return solids.lessThan(0) || solids.greaterThan(100)
    ? [violation("solidsPct", "Debe estar entre 0 y 100 %")]
    : [];
}

export function validateBedReading(
  geometry: ThickenerGeometry,
  reading: BedReading,
): ReadonlyArray<FieldViolation> {
  const height = parse(reading.bedHeightM);
  const hasBed = height === null || !height.isZero();
  const limits = [
    ...checkBedHeight(geometry, height),
    ...checkDensity(reading.pulpDensityGPerCm3, hasBed),
    ...checkSolids(reading.solidsPct, hasBed),
  ];
  const rejected = new Set(limits.map(({ field }) => field));
  const precision = (["bedHeightM", "pulpDensityGPerCm3", "solidsPct"] as const)
    .filter((field) => !rejected.has(field))
    .flatMap((field) => precisionViolations(field, reading[field], READING_DECIMALS));
  return [...limits, ...precision];
}

/** Comprueba la ley contra el rango oficial del elemento (RF-004). */
export function validateGrade(input: {
  readonly grade: DecimalString;
  readonly minGrade: DecimalString;
  readonly maxGrade: DecimalString;
}): ReadonlyArray<FieldViolation> {
  const grade = parse(input.grade);
  if (grade === null) {
    return [violation("grade", NUMBER_REQUIRED)];
  }
  const min = MesDecimal.max(0, dec(input.minGrade));
  if (grade.lessThan(min) || grade.greaterThan(dec(input.maxGrade))) {
    return [violation("grade", `Debe estar entre ${toDecimalString(min)} y ${input.maxGrade}`)];
  }
  return precisionViolations("grade", input.grade, GRADE_DECIMALS);
}

/** I-07: las leyes en g/t no entran en la suma. */
function checkPercentageTotal(grades: ReadonlyArray<VesselGrade>): FieldViolation[] {
  const total = sum(grades.filter(({ unit }) => unit === "%").map(({ grade }) => grade));
  return dec(total).greaterThan(100)
    ? [violation("grades", "Las leyes en % no pueden sumar más de 100 %")]
    : [];
}

/** Comprueba cada ley, que no se repita ningún metal y, si todo es válido, la suma. */
export function validateGrades(grades: ReadonlyArray<VesselGrade>): ReadonlyArray<FieldViolation> {
  const symbols = grades.map((grade) => grade.elementSymbol);
  const repeated = new Set(symbols.filter((symbol, index) => symbols.indexOf(symbol) !== index));
  const violations = [
    ...[...repeated].map((symbol) => ({
      field: `grades.${symbol}`,
      message: "Solo puede registrarse una ley por metal",
    })),
    ...grades.flatMap((grade) =>
      validateGrade(grade).map(({ message }) => ({ field: `grades.${grade.elementSymbol}`, message })),
    ),
  ];
  return violations.length > 0 ? violations : checkPercentageTotal(grades);
}
