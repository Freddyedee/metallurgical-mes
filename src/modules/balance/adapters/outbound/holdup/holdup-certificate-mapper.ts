/** Conversión entre filas Prisma y registros del puerto (P3: cantidades como `DecimalString`). */
import type { Prisma } from "@prisma/client";

import type {
  HoldupCertificateRecord,
  HoldupGradeRecord,
  HoldupVesselRecord,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import { toDecimalString } from "@/shared/decimal/decimal";

export const CERTIFICATE_INCLUDE = {
  vessels: {
    orderBy: { vesselCode: "asc" },
    include: { grades: { orderBy: { elementSymbol: "asc" } } },
  },
} satisfies Prisma.HoldupCertificateInclude;

type CertificateRow = Prisma.HoldupCertificateGetPayload<{ include: typeof CERTIFICATE_INCLUDE }>;
type VesselRow = CertificateRow["vessels"][number];
type GradeRow = VesselRow["grades"][number];

export function toDate(productionDate: string): Date {
  return new Date(`${productionDate}T00:00:00.000Z`);
}

function text(value: Prisma.Decimal): ReturnType<typeof toDecimalString> {
  return toDecimalString(value.toString());
}

export function toGradeData(grade: HoldupGradeRecord) {
  return {
    elementSymbol: grade.elementSymbol,
    unit: grade.unit === "%" ? ("PERCENT" as const) : ("GRAMS_PER_TON" as const),
    grade: grade.grade,
    source: grade.source,
    assayReference: grade.assayReference,
  };
}

export function toReadingData({ reading, volumeM3, dryMassTms }: HoldupVesselRecord) {
  return {
    bedHeightM: reading.bedHeightM,
    pulpDensity: reading.pulpDensityGPerCm3,
    solidsPct: reading.solidsPct,
    volumeM3: toDecimalString(volumeM3, 4),
    dryMassTms,
  };
}

export function toVesselData(vessel: HoldupVesselRecord) {
  return {
    thickenerId: vessel.vesselId,
    vesselCode: vessel.vesselCode,
    vesselStatus: vessel.status,
    includeInDeltaI: vessel.includeInDeltaI,
    diameterM: vessel.geometry.diameterM,
    cylinderHeightM: vessel.geometry.cylinderHeightM,
    coneHeightM: vessel.geometry.coneHeightM,
    maxBedHeightM: vessel.geometry.maxBedHeightM,
    ...toReadingData(vessel),
  };
}

function toGrade(row: GradeRow): HoldupGradeRecord {
  return {
    elementSymbol: row.elementSymbol,
    unit: row.unit === "PERCENT" ? "%" : "g/t",
    grade: text(row.grade),
    source: row.source,
    assayReference: row.assayReference,
  };
}

function toVessel(row: VesselRow): HoldupVesselRecord {
  return {
    vesselId: row.thickenerId,
    vesselCode: row.vesselCode,
    status: row.vesselStatus,
    includeInDeltaI: row.includeInDeltaI,
    geometry: {
      diameterM: text(row.diameterM),
      cylinderHeightM: text(row.cylinderHeightM),
      coneHeightM: text(row.coneHeightM),
      maxBedHeightM: text(row.maxBedHeightM),
    },
    reading: {
      bedHeightM: text(row.bedHeightM),
      pulpDensityGPerCm3: row.pulpDensity === null ? null : text(row.pulpDensity),
      solidsPct: row.solidsPct === null ? null : text(row.solidsPct),
    },
    volumeM3: text(row.volumeM3),
    dryMassTms: toDecimalString(row.dryMassTms.toString(), 4),
    grades: row.grades.map(toGrade),
  };
}

export function toCertificate(row: CertificateRow): HoldupCertificateRecord {
  const { vessels, productionDate, ...header } = row;
  return {
    ...header,
    productionDate: productionDate.toISOString().slice(0, 10),
    vessels: vessels.map(toVessel),
  };
}
