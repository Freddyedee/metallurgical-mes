/**
 * Datos de referencia de RF-025 (especificación §5 y §9). No ajustar para que una prueba pase.
 */
import type { VesselMeasurement, HoldupVessel } from "@/modules/balance/domain/holdup/holdup-certificate";
import type { ThickenerGeometry } from "@/modules/balance/domain/holdup/bed-volume";
import type { BedReading } from "@/modules/balance/domain/holdup/reading-validation";
import { toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

export function d(value: string): DecimalString {
  return toDecimalString(value);
}

export const GEOMETRY: ThickenerGeometry = Object.freeze({
  diameterM: d("12.0000"),
  cylinderHeightM: d("3.2000"),
  coneHeightM: d("1.8000"),
  maxBedHeightM: d("2.5000"),
});

export function reading(overrides: Partial<BedReading> = {}): BedReading {
  return {
    bedHeightM: d("1.60"),
    pulpDensityGPerCm3: d("1.665"),
    solidsPct: d("63.01"),
    ...overrides,
  };
}

export function vessel(overrides: Partial<HoldupVessel> = {}): HoldupVessel {
  return {
    vesselId: "vessel-1",
    vesselCode: "ESP-CONC-01",
    stream: "CONCENTRADO",
    status: "ACTIVO",
    includeInDeltaI: true,
    geometry: GEOMETRY,
    ...overrides,
  };
}

export function measurement(overrides: Partial<VesselMeasurement> = {}): VesselMeasurement {
  return {
    vesselId: "vessel-1",
    reading: reading(),
    grades: [
      {
        elementSymbol: "Cu",
        unit: "%",
        grade: d("25"),
        source: "ESTIMADA",
        minGrade: d("0"),
        maxGrade: d("100"),
      },
    ],
    ...overrides,
  };
}
