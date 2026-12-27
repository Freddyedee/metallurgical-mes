/**
 * Entradas y resultados de la cubicación. El navegador no envía geometría, unidades,
 * rangos ni resultados (RQ-02).
 */
import type { ThickenerGeometry } from "@/modules/balance/domain/holdup/bed-volume";
import type { MetalGradeUnit } from "@/modules/balance/domain/holdup/fine-metal";
import type { InventoryVariation, MetalInventory } from "@/modules/balance/domain/holdup/inventory-variation";
import type { BedReading, GradeSource } from "@/modules/balance/domain/holdup/reading-validation";
import type {
  HoldupCertificateRecord,
  HoldupVesselRecord,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { DecimalString } from "@/shared/decimal/decimal";

export interface HoldupGradeInput {
  readonly elementSymbol: string;
  readonly grade: DecimalString;
  readonly source: GradeSource;
  readonly assayReference?: string | null;
}

export interface HoldupVesselInput extends BedReading {
  readonly vesselId: string;
  readonly grades: ReadonlyArray<HoldupGradeInput>;
}

export interface PrepareHoldupInput {
  readonly sessionId: string;
  readonly circuitId: string;
  readonly productionDate: string;
}

export interface CertifyHoldupInput extends PrepareHoldupInput {
  readonly vessels: ReadonlyArray<HoldupVesselInput>;
}

export interface UpdateHoldupInput {
  readonly sessionId: string;
  readonly certificateId: string;
  readonly expectedRevision: number;
  readonly reason: string;
  readonly vessels: ReadonlyArray<HoldupVesselInput>;
}

export type PreviewCorrectionInput = Omit<UpdateHoldupInput, "reason">;

export interface CorrectionPreview {
  readonly hasChanges: boolean;
  readonly before: HoldupPreview;
  readonly after: HoldupPreview;
}

export interface GetHoldupInput {
  readonly sessionId: string;
  readonly certificateId: string;
}

export interface ListHoldupsInput {
  readonly sessionId: string;
  readonly circuitId?: string;
  readonly fromDate: string;
  readonly toDate: string;
}

export interface ValuableElement {
  readonly elementSymbol: string;
  readonly unit: MetalGradeUnit;
  readonly minGrade: DecimalString;
  readonly maxGrade: DecimalString;
}

export interface PreparedVessel {
  readonly vesselId: string;
  readonly vesselCode: string;
  readonly status: "ACTIVO" | "EN_MANTENIMIENTO" | "INACTIVO";
  readonly geometry: ThickenerGeometry;
  /** `null` cuando operación no tiene lectura de cierre: captura manual. */
  readonly reading: BedReading | null;
  readonly suggestedGrades: ReadonlyArray<HoldupGradeInput>;
}

export interface PreparedHoldup {
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly productionDate: string;
  readonly cutAt: Date;
  readonly existingCertificateId: string | null;
  readonly isSealed: boolean;
  readonly allShiftsClosed: boolean;
  readonly elements: ReadonlyArray<ValuableElement>;
  readonly vessels: ReadonlyArray<PreparedVessel>;
}

export interface HoldupDetail {
  readonly certificate: HoldupCertificateRecord;
  readonly metalsByVessel: ReadonlyArray<{
    readonly vesselId: string;
    readonly metals: ReadonlyArray<MetalInventory>;
  }>;
  readonly variation: InventoryVariation;
  readonly isSealed: boolean;
  /** Metales valiosos vigentes: se muestran todos, registrados o no (D5-2). */
  readonly elements: ReadonlyArray<ValuableElement>;
}

export interface HoldupPreview {
  readonly vessels: ReadonlyArray<HoldupVesselRecord>;
  readonly totalDryMassTms: DecimalString;
  readonly metalsByVessel: HoldupDetail["metalsByVessel"];
  readonly variation: InventoryVariation;
}

export interface HoldupFormOptions {
  readonly circuits: ReadonlyArray<{
    readonly id: string;
    readonly code: string;
    readonly name: string;
    readonly isAvailable: boolean;
  }>;
  readonly elements: ReadonlyArray<ValuableElement>;
  readonly lastFinishedDate: string;
}

export interface HoldupSummary {
  readonly id: string;
  readonly code: string;
  readonly productionDate: string;
  readonly circuitId: string;
  readonly circuitCode: string;
  readonly totalDryMassTms: DecimalString;
  readonly revision: number;
}
