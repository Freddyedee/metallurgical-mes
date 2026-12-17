/**
 * Puerto de salida para obtener el instante actual confiable del servidor en Configuration.
 *
 * Trazabilidad: DA-005, DA-006; Issue #2 (E3.6 — D4, C-03, C-07).
 */
export interface Clock {
  now(): Date;
}
