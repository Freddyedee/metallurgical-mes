/**
 * Masa seca retenida (TMS).
 *
 * Trazabilidad: RF-025.07; RN-24; especificación RF-025 §5 (paso 2).
 * 1 g/cm³ equivale a 1 t/m³, por lo que m³ · g/cm³ da toneladas sin conversión.
 */
import { dec, toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

/** Escala de `MASS_T` (`docs/guides/conventions.md` §2). */
const MASS_SCALE = 4;

export interface DryMassInput {
  readonly volumeM3: DecimalString;
  readonly pulpDensityGPerCm3: DecimalString;
  readonly solidsPct: DecimalString;
}

/** Devuelve la masa sin redondear (RQ-01). */
export function calculateDryMass(input: DryMassInput): DecimalString {
  return toDecimalString(
    dec(input.volumeM3)
      .times(dec(input.pulpDensityGPerCm3))
      .times(dec(input.solidsPct))
      .dividedBy(100),
  );
}

/** Masa oficial del certificado, a la escala con la que se conserva. */
export function roundDryMass(dryMassTms: DecimalString): DecimalString {
  return toDecimalString(dryMassTms, MASS_SCALE);
}
