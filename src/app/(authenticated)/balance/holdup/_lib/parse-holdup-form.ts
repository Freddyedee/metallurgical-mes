/**
 * Convierte el formulario en la entrada del caso de uso. Las claves de error son
 * `CODIGO.campo`, las mismas que devuelve el dominio.
 */
import type {
  CertifyHoldupInput,
  HoldupGradeInput,
  HoldupVesselInput,
} from "@/modules/balance/application/dto/holdup/holdup-dto";
import type { DecimalString } from "@/shared/decimal/decimal";

import { parseGrade, parseReading, type ParsedNumber } from "./number-format";

export type ParsedHoldupForm =
  | { readonly ok: true; readonly input: Omit<CertifyHoldupInput, "sessionId"> }
  | { readonly ok: false; readonly fieldErrors: Readonly<Record<string, string>> };

function text(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

function strings(data: FormData, name: string): string[] {
  return data.getAll(name).filter((value) => typeof value === "string");
}

export function parseHoldupForm(data: FormData): ParsedHoldupForm {
  const errors: Record<string, string> = {};
  const read = (parsed: ParsedNumber, key: string): DecimalString | null => {
    if (!parsed.ok) {
      errors[key] = parsed.message;
      return null;
    }
    return parsed.value;
  };

  const symbols = strings(data, "element");
  const vessels: HoldupVesselInput[] = strings(data, "vessel").map((vesselId) => {
    const code = text(data, `code.${vesselId}`);
    const bed = read(parseReading(text(data, `bed.${vesselId}`)), `${code}.bedHeightM`);
    if (bed === null && errors[`${code}.bedHeightM`] === undefined) {
      errors[`${code}.bedHeightM`] = "El nivel de cama es obligatorio";
    }
    // D5-2: un metal sin ley se muestra, pero no se registra.
    const grades = symbols.flatMap((symbol): HoldupGradeInput[] => {
      const key = `${vesselId}.${symbol}`;
      const grade = read(parseGrade(text(data, `grade.${key}`)), `${code}.grades.${symbol}`);
      if (grade === null) {
        return [];
      }
      const source = text(data, `source.${key}`) === "ENSAYO_UNDERFLOW" ? "ENSAYO_UNDERFLOW" : "ESTIMADA";
      return [{ elementSymbol: symbol, grade, source, assayReference: text(data, `ref.${key}`).trim() || null }];
    });
    return {
      vesselId,
      bedHeightM: bed as DecimalString,
      pulpDensityGPerCm3: read(parseReading(text(data, `density.${vesselId}`)), `${code}.pulpDensityGPerCm3`),
      solidsPct: read(parseReading(text(data, `solids.${vesselId}`)), `${code}.solidsPct`),
      grades,
    };
  });

  if (Object.keys(errors).length > 0) {
    return { ok: false, fieldErrors: errors };
  }
  return {
    ok: true,
    input: { circuitId: text(data, "circuitId"), productionDate: text(data, "productionDate"), vessels },
  };
}
