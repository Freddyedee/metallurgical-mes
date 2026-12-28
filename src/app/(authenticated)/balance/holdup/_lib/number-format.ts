/**
 * Formato numérico en español (D5-1): coma para decimales y punto para miles.
 * En las lecturas de cama nunca hay miles, así que un punto se rechaza.
 * Opera sobre texto: ninguna cantidad pasa por `Number()` (P3).
 */
import { toDecimalString, type DecimalString } from "@/shared/decimal/decimal";

export type ParsedNumber =
  | { readonly ok: true; readonly value: DecimalString | null }
  | { readonly ok: false; readonly message: string };

const READING_PATTERN = /^-?\d+(,\d+)?$/;
const GRADE_PATTERN = /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/;

function parse(text: string, pattern: RegExp, message: string): ParsedNumber {
  const trimmed = text.trim();
  if (trimmed === "") {
    return { ok: true, value: null };
  }
  if (!pattern.test(trimmed)) {
    return { ok: false, message };
  }
  return { ok: true, value: toDecimalString(trimmed.replaceAll(".", "").replace(",", ".")) };
}

/** Nivel de cama, densidad y sólidos. */
export function parseReading(text: string): ParsedNumber {
  const message = text.includes(".")
    ? "Use coma para decimales"
    : "Escriba un número, por ejemplo 1,6";
  return parse(text, READING_PATTERN, message);
}

export function parseGrade(text: string): ParsedNumber {
  return parse(text, GRADE_PATTERN, "Coma para decimales; el punto solo separa miles (1.500,25)");
}

export function formatDecimal(value: string): string {
  const [integer, fraction] = value.split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return fraction === undefined ? grouped : `${grouped},${fraction}`;
}
