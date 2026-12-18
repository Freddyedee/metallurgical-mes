/**
 * Puerto de salida para coordinación transaccional explícita (E4 D3 / C-E4-03).
 *
 * En producción es obligatorio inyectar una implementación respaldada por
 * transacciones ACID reales en PostgreSQL. Las implementaciones pass-through
 * se permiten únicamente como dobles de prueba explícitos dentro de `tests/`.
 */
export interface TransactionRunner {
  runInTransaction<T>(work: () => Promise<T>): Promise<T>;
}
