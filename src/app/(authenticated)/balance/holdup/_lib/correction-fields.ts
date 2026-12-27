/** Campos del formulario de corrección, a partir del certificado guardado. */
import type {
  HoldupDetail,
  PreparedVessel,
  ValuableElement,
} from "@/modules/balance/application/dto/holdup/holdup-dto";

export function toCorrectionFields({ certificate, elements }: HoldupDetail): {
  readonly vessels: ReadonlyArray<PreparedVessel>;
  readonly elements: ReadonlyArray<ValuableElement>;
} {
  // Un metal certificado que ya no está activo solo admite su valor guardado (I-12).
  const retired = certificate.vessels
    .flatMap((vessel) => vessel.grades)
    .filter((grade) => !elements.some((element) => element.elementSymbol === grade.elementSymbol))
    .map(({ elementSymbol, unit, grade }) => ({ elementSymbol, unit, minGrade: grade, maxGrade: grade }));
  return {
    elements: [...elements, ...retired],
    vessels: certificate.vessels.map((vessel) => ({
      vesselId: vessel.vesselId,
      vesselCode: vessel.vesselCode,
      status: vessel.status,
      geometry: vessel.geometry,
      reading: vessel.reading,
      suggestedGrades: vessel.grades,
    })),
  };
}
