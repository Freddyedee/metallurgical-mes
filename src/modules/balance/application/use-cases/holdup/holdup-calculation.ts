/** Une las entradas con la geometría y los rangos del servidor y aplica el dominio. */
import type {
  HoldupVesselInput,
  ValuableElement,
} from "@/modules/balance/application/dto/holdup/holdup-dto";
import { BalanceApplicationError } from "@/modules/balance/application/errors/balance-application-error";
import {
  HoldupValidationError,
  calculateHoldup,
  type HoldupVessel,
} from "@/modules/balance/domain/holdup/holdup-certificate";
import type {
  HoldupCertificateRecord,
  HoldupVesselRecord,
} from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import { compare, isDecimalString, toDecimalString } from "@/shared/decimal/decimal";
import type { JsonValue } from "@/shared/json/json-value";

const ASSAY_REFERENCE_MAX = 64;

function invalid(field: string, message: string): BalanceApplicationError {
  return new BalanceApplicationError("VALIDATION_ERROR", "La cubicación contiene datos inválidos", {
    [field]: message,
  });
}

/**
 * D4-4: unidad y rango salen del catálogo. Al editar se conserva la unidad guardada;
 * un elemento que dejó de estar activo solo admite su valor guardado.
 */
function toGrade(
  input: HoldupVesselInput["grades"][number],
  elements: ReadonlyArray<ValuableElement>,
  stored: HoldupVesselRecord | undefined,
) {
  const { elementSymbol, grade, source } = input;
  const field = `grades.${elementSymbol}`;
  if ((input.assayReference?.length ?? 0) > ASSAY_REFERENCE_MAX) {
    throw invalid(field, `La referencia del ensayo admite ${ASSAY_REFERENCE_MAX} caracteres`);
  }
  if (source !== "ESTIMADA" && source !== "ENSAYO_UNDERFLOW") {
    throw invalid(field, "Origen de ley no reconocido");
  }
  const element = elements.find((item) => item.elementSymbol === elementSymbol);
  const previous = stored?.grades.find((item) => item.elementSymbol === elementSymbol);
  if (element !== undefined) {
    return { ...element, unit: previous?.unit ?? element.unit, grade, source };
  }
  if (previous !== undefined && isDecimalString(grade) && compare(grade, previous.grade) === 0) {
    return { elementSymbol, unit: previous.unit, grade, source, minGrade: grade, maxGrade: grade };
  }
  throw invalid(field, "El elemento no es un metal valioso activo en % o g/t");
}

/** La entrada llega del navegador: se comprueba su forma antes de recorrerla. */
function hasMeasurements(inputs: unknown): boolean {
  return Array.isArray(inputs) && inputs.every((input) => Array.isArray(input?.grades));
}

export function calculateVesselRecords(
  vessels: ReadonlyArray<HoldupVessel>,
  inputs: ReadonlyArray<HoldupVesselInput>,
  elements: ReadonlyArray<ValuableElement>,
  stored: ReadonlyArray<HoldupVesselRecord> = [],
): ReadonlyArray<HoldupVesselRecord> {
  if (!hasMeasurements(inputs)) {
    throw invalid("vessels", "Faltan las mediciones de los espesadores");
  }
  const measurements = inputs.map((input) => ({
    vesselId: input.vesselId,
    reading: {
      bedHeightM: input.bedHeightM,
      pulpDensityGPerCm3: input.pulpDensityGPerCm3,
      solidsPct: input.solidsPct,
    },
    grades: input.grades.map((grade) =>
      toGrade(grade, elements, stored.find((item) => item.vesselId === input.vesselId)),
    ),
  }));

  try {
    return calculateHoldup(vessels, measurements).vessels.map((vessel) => {
      const input = inputs.find((item) => item.vesselId === vessel.vesselId);
      return {
        vesselId: vessel.vesselId,
        vesselCode: vessel.vesselCode,
        status: vessel.status === "EN_MANTENIMIENTO" ? "EN_MANTENIMIENTO" : "ACTIVO",
        includeInDeltaI: vessel.includeInDeltaI,
        geometry: vessel.geometry,
        reading: vessel.reading,
        volumeM3: toDecimalString(vessel.volumeM3, 4),
        dryMassTms: vessel.dryMassTms,
        grades: vessel.grades.map(({ elementSymbol, unit, grade, source }) => ({
          elementSymbol,
          unit,
          grade,
          source,
          assayReference:
            input?.grades.find((item) => item.elementSymbol === elementSymbol)?.assayReference || null,
        })),
      };
    });
  } catch (error) {
    if (!(error instanceof HoldupValidationError)) {
      throw error;
    }
    const fieldErrors = Object.fromEntries(
      error.violations.map((item) => [`${item.vesselCode ?? "circuito"}.${item.field}`, item.message]),
    );
    throw new BalanceApplicationError("VALIDATION_ERROR", error.message, fieldErrors);
  }
}

/** Contenido auditable, con cantidades como `DecimalString` (P3). */
export function auditSnapshot(certificate: HoldupCertificateRecord): JsonValue {
  return {
    code: certificate.code,
    productionDate: certificate.productionDate,
    circuitCode: certificate.circuitCode,
    revision: certificate.revision,
    vessels: certificate.vessels.map((vessel) => ({
      vesselCode: vessel.vesselCode,
      bedHeightM: vessel.reading.bedHeightM,
      pulpDensityGPerCm3: vessel.reading.pulpDensityGPerCm3,
      solidsPct: vessel.reading.solidsPct,
      dryMassTms: vessel.dryMassTms,
      grades: vessel.grades.map(({ elementSymbol, unit, grade, source, assayReference }) => ({
        elementSymbol,
        unit,
        grade,
        source,
        assayReference,
      })),
    })),
  };
}
