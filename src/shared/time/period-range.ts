/**
 * Rango temporal semiabierto `[start, end)` compartido entre módulos.
 *
 * Módulo puro: sin dependencias de infraestructura ni módulos de negocio (D-03).
 */
export interface PeriodRange {
  readonly start: Date;
  readonly end: Date;
}

function assertValidDate(value: unknown, label: string): asserts value is Date {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    throw new RangeError(`${label} debe ser una instancia Date válida`);
  }
}

/**
 * Valida que `range` tenga fechas válidas y cumpla estrictamente `start < end`.
 */
export function assertValidPeriodRange(range: PeriodRange): void {
  if (typeof range !== "object" || range === null) {
    throw new TypeError("PeriodRange debe ser un objeto válido");
  }

  assertValidDate(range.start, "PeriodRange.start");
  assertValidDate(range.end, "PeriodRange.end");

  if (range.start.getTime() >= range.end.getTime()) {
    throw new RangeError(
      "PeriodRange inválido: start debe ser estrictamente anterior a end ([start, end))",
    );
  }
}

/**
 * Evalúa pertenencia bajo convención semiabierta: `start <= instant < end`.
 */
export function isInstantInPeriodRange(instant: Date, range: PeriodRange): boolean {
  assertValidPeriodRange(range);
  assertValidDate(instant, "instant");

  const instantMs = instant.getTime();
  return instantMs >= range.start.getTime() && instantMs < range.end.getTime();
}
