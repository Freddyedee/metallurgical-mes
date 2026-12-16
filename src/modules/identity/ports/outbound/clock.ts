/**
 * Puerto de salida para obtener el instante actual confiable del servidor.
 *
 * Trazabilidad: DA-005, DA-006; IDENTITY_ACCESS_DESIGN.md v0.3 §9;
 * IDENTITY_IMPLEMENTATION_PLAN.md §8.
 */
export interface Clock {
  now(): Date;
}
