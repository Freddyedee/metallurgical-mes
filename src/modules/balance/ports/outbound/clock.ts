/** Instante actual confiable del servidor (I-01). */
export interface Clock {
  now(): Date;
}
