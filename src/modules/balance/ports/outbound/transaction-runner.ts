/** Unidad atómica de trabajo: certificado y auditoría se guardan juntos (RQ-03). */
export interface TransactionRunner {
  runInTransaction<T>(work: () => Promise<T>): Promise<T>;
}
