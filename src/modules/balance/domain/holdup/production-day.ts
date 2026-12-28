/**
 * Día de producción: intervalo entre la hora de corte de un día y la del siguiente,
 * en la zona horaria de la planta.
 *
 * Trazabilidad: RF-025.02; I-01; RF-006 (hora de corte y zona).
 */
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isProductionDate(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
    return false;
  }
  const probe = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(probe.getTime()) && probe.toISOString().startsWith(value);
}

export function shiftProductionDate(productionDate: string, days: number): string {
  const shifted = new Date(`${productionDate}T00:00:00.000Z`).getTime() + days * DAY_MS;
  return new Date(shifted).toISOString().slice(0, 10);
}

/** Diferencia, en ms, entre la hora de pared de la zona y UTC en un instante. */
function zoneOffsetMs(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant));
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  const wall = Date.UTC(read("year"), read("month") - 1, read("day"), read("hour"), read("minute"), read("second"));
  return wall - instant;
}

function zonedInstant(date: string, time: string, timeZone: string): Date {
  const wall = new Date(`${date}T${time}:00.000Z`).getTime();
  // Segunda pasada por si el desfase cambia alrededor del instante (horario de verano).
  const approximate = wall - zoneOffsetMs(wall, timeZone);
  return new Date(wall - zoneOffsetMs(approximate, timeZone));
}

/** Intervalo semiabierto `[inicio, corte)` del día de producción. */
export function productionDayRange(
  productionDate: string,
  dailyCutTime: string,
  plantTimeZone: string,
): { readonly start: Date; readonly end: Date } {
  return Object.freeze({
    start: zonedInstant(productionDate, dailyCutTime, plantTimeZone),
    end: zonedInstant(shiftProductionDate(productionDate, 1), dailyCutTime, plantTimeZone),
  });
}
