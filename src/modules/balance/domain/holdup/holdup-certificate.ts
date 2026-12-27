/**
 * Contenido calculado de un certificado de cubicación.
 *
 * Trazabilidad: RF-025.01, .05 a .07, .10 y .13; especificación RF-025 §4 a §6.
 * Emisión, código, edición y bloqueo pertenecen a incrementos posteriores.
 */
import { isPositive, sum, type DecimalString } from "@/shared/decimal/decimal";

import { calculateBedVolume, type ThickenerGeometry } from "./bed-volume";
import { calculateDryMass, roundDryMass } from "./dry-mass";
import { calculateFineMetal } from "./fine-metal";
import type { VesselInventory } from "./inventory-variation";
import {
  validateBedReading,
  validateGrades,
  type BedReading,
  type FieldViolation,
  type VesselGrade,
} from "./reading-validation";

export interface HoldupVessel {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly stream: "CONCENTRADO" | "FILTRO" | "RELAVES";
  readonly status: "ACTIVO" | "EN_MANTENIMIENTO" | "INACTIVO";
  readonly includeInDeltaI: boolean;
  readonly geometry: ThickenerGeometry;
}

export interface VesselMeasurement {
  readonly vesselId: string;
  readonly reading: BedReading;
  readonly grades: ReadonlyArray<VesselGrade>;
}

export interface CalculatedVessel extends HoldupVessel, VesselInventory {
  readonly reading: BedReading;
  readonly grades: ReadonlyArray<VesselGrade>;
  readonly volumeM3: DecimalString;
}

export interface CalculatedHoldup {
  readonly vessels: ReadonlyArray<CalculatedVessel>;
  readonly totalDryMassTms: DecimalString;
}

export interface HoldupViolation extends FieldViolation {
  /** Código del equipo; su id si es ajeno al circuito; `null` si afecta a todo el corte. */
  readonly vesselCode: string | null;
}

export class HoldupValidationError extends Error {
  readonly violations: ReadonlyArray<HoldupViolation>;

  constructor(violations: ReadonlyArray<HoldupViolation>) {
    super("La cubicación contiene datos inválidos");
    this.name = "HoldupValidationError";
    this.violations = Object.freeze([...violations]);
  }
}

/** RF-025.01, I-06: concentrado incluido en ΔI; en mantenimiento también puede retener material. */
export function selectHoldupVessels(vessels: ReadonlyArray<HoldupVessel>): ReadonlyArray<HoldupVessel> {
  return vessels.filter(
    (vessel) =>
      vessel.stream === "CONCENTRADO" && vessel.includeInDeltaI && vessel.status !== "INACTIVO",
  );
}

function findCoverageViolations(
  vessels: ReadonlyArray<HoldupVessel>,
  measurements: ReadonlyArray<VesselMeasurement>,
): HoldupViolation[] {
  if (vessels.length === 0) {
    return [{ vesselCode: null, field: "vessels", message: "El circuito no tiene espesadores aplicables" }];
  }
  const applicableIds = new Set(vessels.map((vessel) => vessel.vesselId));
  const foreign = measurements
    .filter((item) => !applicableIds.has(item.vesselId))
    .map((item) => ({
      vesselCode: item.vesselId,
      field: "vesselId",
      message: "El equipo no corresponde a esta cubicación",
    }));
  const uncovered = vessels
    .filter((vessel) => measurements.filter((item) => item.vesselId === vessel.vesselId).length !== 1)
    .map(({ vesselCode }) => ({
      vesselCode,
      field: "reading",
      message: "Debe existir exactamente una medición por espesador",
    }));
  return [...uncovered, ...foreign];
}

function findMeasurementViolations(
  vessel: HoldupVessel,
  { reading, grades }: VesselMeasurement,
): HoldupViolation[] {
  const readingViolations = validateBedReading(vessel.geometry, reading);
  const violations = [...readingViolations, ...validateGrades(grades)];
  if (readingViolations.length === 0 && grades.length === 0 && hasSolids(reading)) {
    violations.push({ field: "grades", message: "Se requiere la ley de al menos un metal valioso" });
  }
  return violations.map((item) => ({ ...item, vesselCode: vessel.vesselCode }));
}

/** Con la cama vacía no se exigen densidad ni sólidos (I-03). */
function hasSolids({ bedHeightM, solidsPct }: BedReading): boolean {
  return isPositive(bedHeightM) && solidsPct !== null && isPositive(solidsPct);
}

/** Precondición: la medición no tiene infracciones. */
function calculateVessel(vessel: HoldupVessel, { reading, grades }: VesselMeasurement): CalculatedVessel {
  const volumeM3 = calculateBedVolume(vessel.geometry, reading.bedHeightM);
  const { pulpDensityGPerCm3, solidsPct } = reading;
  const isUnmeasured = pulpDensityGPerCm3 === null || solidsPct === null;
  const dryMassTms = roundDryMass(
    // Una lectura ausente solo es válida con la cama vacía: el volumen, y la masa, son cero.
    isUnmeasured ? volumeM3 : calculateDryMass({ volumeM3, pulpDensityGPerCm3, solidsPct }),
  );
  const metals = grades.map(({ elementSymbol, grade, unit }) =>
    Object.freeze({ elementSymbol, ...calculateFineMetal({ dryMassTms, grade, unit }) }),
  );
  return Object.freeze({
    ...vessel,
    geometry: Object.freeze({ ...vessel.geometry }),
    reading: Object.freeze({ ...reading }),
    grades: Object.freeze(grades.map((grade) => Object.freeze({ ...grade }))),
    volumeM3,
    dryMassTms,
    metals: Object.freeze(metals),
  });
}

/**
 * Valida y calcula el corte completo de un circuito. Copia y congela la geometría aplicada.
 * @throws {HoldupValidationError} con todas las infracciones encontradas.
 */
export function calculateHoldup(
  circuitVessels: ReadonlyArray<HoldupVessel>,
  measurements: ReadonlyArray<VesselMeasurement>,
): CalculatedHoldup {
  const vessels = selectHoldupVessels(circuitVessels);
  const pairs = vessels.flatMap((vessel) =>
    measurements
      .filter((item) => item.vesselId === vessel.vesselId)
      .map((measurement) => ({ vessel, measurement })),
  );
  const violations = [
    ...findCoverageViolations(vessels, measurements),
    ...pairs.flatMap(({ vessel, measurement }) => findMeasurementViolations(vessel, measurement)),
  ];
  if (violations.length > 0) {
    throw new HoldupValidationError(violations);
  }

  const calculated = pairs.map(({ vessel, measurement }) => calculateVessel(vessel, measurement));
  return Object.freeze({
    vessels: Object.freeze(calculated),
    totalDryMassTms: roundDryMass(sum(calculated.map((vessel) => vessel.dryMassTms))),
  });
}
