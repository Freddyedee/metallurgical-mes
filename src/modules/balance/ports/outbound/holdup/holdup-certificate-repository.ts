/**
 * Puerto de persistencia de los certificados de cubicación.
 *
 * Trazabilidad: RF-025.02, .13, .14, .18; propuesta del incremento 3, §4; P-1 a P-4.
 * El metal fino y ΔI no forman parte del registro: se derivan de masa y ley.
 */
import type { ThickenerGeometry } from "@/modules/balance/domain/holdup/bed-volume";
import type { MetalGradeUnit } from "@/modules/balance/domain/holdup/fine-metal";
import type { BedReading, GradeSource } from "@/modules/balance/domain/holdup/reading-validation";
import type { DecimalString } from "@/shared/decimal/decimal";

export interface HoldupGradeRecord {
  readonly elementSymbol: string;
  readonly unit: MetalGradeUnit;
  readonly grade: DecimalString;
  readonly source: GradeSource;
  readonly assayReference: string | null;
}

export interface HoldupVesselRecord {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly status: "ACTIVO" | "EN_MANTENIMIENTO";
  readonly includeInDeltaI: boolean;
  readonly geometry: ThickenerGeometry;
  readonly reading: BedReading;
  readonly volumeM3: DecimalString;
  readonly dryMassTms: DecimalString;
  readonly grades: ReadonlyArray<HoldupGradeRecord>;
}

export interface NewHoldupCertificate {
  readonly code: string;
  /** Día de producción `YYYY-MM-DD`. */
  readonly productionDate: string;
  readonly sequence: number;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly cutAt: Date;
  readonly parametersRevision: number;
  readonly certifiedByUserId: string;
  readonly certifiedAt: Date;
  readonly vessels: ReadonlyArray<HoldupVesselRecord>;
}

export interface HoldupCertificateRecord extends NewHoldupCertificate {
  readonly id: string;
  readonly status: "INVENTARIO_TRANSITO_CUBICADO";
  readonly updatedByUserId: string | null;
  readonly updatedAt: Date | null;
  readonly revision: number;
}

/** P-4: la edición corrige lecturas y leyes; no cambia espesadores ni quita metales. */
export interface HoldupCertificateChanges {
  readonly id: string;
  readonly expectedRevision: number;
  readonly updatedByUserId: string;
  readonly updatedAt: Date;
  readonly vessels: ReadonlyArray<HoldupVesselRecord>;
}

export type HoldupConflictReason =
  | "CERTIFICATE_EXISTS"
  | "VESSEL_ALREADY_CERTIFIED"
  | "SEQUENCE_TAKEN"
  | "REVISION_CONFLICT"
  | "CONTENT_REMOVED";

export class HoldupPersistenceError extends Error {
  readonly code = "CONFLICT";

  constructor(
    readonly reason: HoldupConflictReason,
    message: string,
  ) {
    super(message);
    this.name = "HoldupPersistenceError";
  }
}

export interface HoldupCertificateRepository {
  findById(id: string): Promise<HoldupCertificateRecord | null>;
  findByCircuitAndDate(circuitId: string, productionDate: string): Promise<HoldupCertificateRecord | null>;
  list(filter: {
    readonly circuitId?: string;
    readonly fromDate: string;
    readonly toDate: string;
  }): Promise<ReadonlyArray<HoldupCertificateRecord>>;
  nextSequence(productionDate: string): Promise<number>;
  /** @throws {HoldupPersistenceError} si el corte, el espesador o la secuencia ya están tomados. */
  create(certificate: NewHoldupCertificate): Promise<HoldupCertificateRecord>;
  /** @throws {HoldupPersistenceError} si la revisión no coincide o se intenta quitar contenido. */
  update(changes: HoldupCertificateChanges): Promise<HoldupCertificateRecord>;
}
