/**
 * Recálculo de una corrección, común a la vista previa y a la edición, con la geometría
 * congelada del certificado.
 *
 * Trazabilidad: RF-025.14, .15; B-01; I-10; D5B-1, D5B-2.
 */
import type { HoldupVesselInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import type { BalanceStatusQueryService } from "@/modules/balance/ports/inbound/balance-status-query-service";
import type {
  HoldupCertificateRepository,
  HoldupVesselRecord,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { MasterDataQueryService } from "@/modules/master-data/ports/inbound/master-data-query-service";
import { compare, type DecimalString } from "@/shared/decimal/decimal";

import { calculateVesselRecords } from "./holdup-calculation";
import { assertNotSealed, loadValuableElements } from "./holdup-context";

export interface HoldupCorrectionDependencies {
  readonly masterData: MasterDataQueryService;
  readonly balanceStatus: BalanceStatusQueryService;
  readonly repository: HoldupCertificateRepository;
}

function assertNothingRemoved(
  stored: ReadonlyArray<HoldupVesselRecord>,
  inputs: ReadonlyArray<HoldupVesselInput>,
): void {
  // La entrada llega del navegador: su forma se comprueba después, al calcular.
  const submitted = Array.isArray(inputs) ? inputs : [];
  const removed = stored.flatMap((vessel) => {
    const next = submitted.find((input) => input?.vesselId === vessel.vesselId);
    if (!Array.isArray(next?.grades)) {
      return [];
    }
    return vessel.grades
      .filter(({ elementSymbol }) => !next.grades.some((grade: HoldupVesselInput["grades"][number]) => grade.elementSymbol === elementSymbol))
      .map(({ elementSymbol }) => [
        `${vessel.vesselCode}.grades.${elementSymbol}`,
        "Un metal ya certificado no puede quedar vacío",
      ]);
  });
  if (removed.length > 0) {
    throw new BalanceApplicationError(
      "VALIDATION_ERROR",
      "La corrección no puede quitar metales",
      Object.fromEntries(removed),
    );
  }
}

function sameValue(a: DecimalString | null, b: DecimalString | null): boolean {
  return a === null || b === null ? a === b : compare(a, b) === 0;
}

/** D5B-2: compara valores, no texto: `1.6` y `1.6000` son lo mismo. */
export function hasChanges(
  stored: ReadonlyArray<HoldupVesselRecord>,
  records: ReadonlyArray<HoldupVesselRecord>,
): boolean {
  return records.some((next) => {
    const previous = stored.find((vessel) => vessel.vesselId === next.vesselId);
    if (previous === undefined || previous.grades.length !== next.grades.length) {
      return true;
    }
    return (
      !sameValue(previous.reading.bedHeightM, next.reading.bedHeightM) ||
      !sameValue(previous.reading.pulpDensityGPerCm3, next.reading.pulpDensityGPerCm3) ||
      !sameValue(previous.reading.solidsPct, next.reading.solidsPct) ||
      next.grades.some((grade) => {
        const old = previous.grades.find((item) => item.elementSymbol === grade.elementSymbol);
        return (
          old === undefined ||
          !sameValue(old.grade, grade.grade) ||
          old.source !== grade.source ||
          old.assayReference !== grade.assayReference
        );
      })
    );
  });
}

export async function recalculateCorrection(
  deps: HoldupCorrectionDependencies,
  input: {
    readonly certificateId: string;
    readonly expectedRevision: number;
    readonly vessels: ReadonlyArray<HoldupVesselInput>;
  },
) {
  const current = await deps.repository.findById(input.certificateId);
  if (current === null) {
    throw new BalanceApplicationError("NOT_FOUND", "El certificado no existe");
  }
  if (current.revision !== input.expectedRevision) {
    throw new BalanceApplicationError("CONFLICT", "El certificado cambió; revise la versión actual");
  }
  await assertNotSealed(deps.balanceStatus, current.productionDate, current.circuitCode);

  // Antes de calcular, para que el aviso señale el metal y no una regla genérica.
  assertNothingRemoved(current.vessels, input.vessels);
  const records = calculateVesselRecords(
    current.vessels.map((vessel) => ({ ...vessel, stream: "CONCENTRADO" as const })),
    input.vessels,
    await loadValuableElements(deps.masterData),
    current.vessels,
  );
  return { current, records };
}
